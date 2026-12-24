// Reprend le contenu et le moteur de N40 depuis leur dossier d'origine : questions, cours, panneaux, scènes 3D.
// Usage : npm run contenu -- /chemin/vers/n40     (à relancer à chaque livraison de contenu)
// Rien dans src/moteur ni dans public/panneaux* ne se modifie à la main.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'acorn';

const ICI = join(dirname(fileURLToPath(import.meta.url)), '..'), SRC = process.argv[2] ?? process.env.N40_SOURCE;
if (!SRC || !existsSync(join(SRC, 'data/cours.js'))) { console.error('Indique le dossier du contenu : npm run contenu -- /chemin/vers/n40'); process.exit(1); }
const DEST = join(ICI, 'src/moteur'), PUB = join(ICI, 'public/panneaux');
const ECRANS = ['app.js', 'serie.js', 'outils.js', 'etat.js'];      // refaits en React : src/app, src/composants, src/lib
const court = s => createHash('sha256').update(s).digest('hex').slice(0, 10), lire = f => readFileSync(join(SRC, f), 'utf8');

const ancien = existsSync(join(DEST, 'version.json')) ? JSON.parse(readFileSync(join(DEST, 'version.json'))) : {};
for (const d of [DEST, PUB]) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
for (const d of ['js', 'data', 'vendor']) mkdirSync(join(DEST, d));

/* Sort de scene.js les seuls calculs de géométrie, avec leurs dépendances : la banque de questions n'embarque pas la 3D. */
function extraire(code, noms) {
  const arbre = parse(code, { ecmaVersion: 'latest', sourceType: 'module' }), decl = new Map(), importes = new Set();
  const cibles = p => p.type === 'Identifier' ? [p.name] : p.type === 'ObjectPattern' ? p.properties.flatMap(x => cibles(x.value ?? x.argument)) : p.type === 'ArrayPattern' ? p.elements.filter(Boolean).flatMap(cibles) : p.type === 'AssignmentPattern' ? cibles(p.left) : [];
  for (const n of arbre.body) {
    if (n.type === 'ImportDeclaration') { n.specifiers.forEach(s => importes.add(s.local.name)); continue; }
    const d = n.type === 'ExportNamedDeclaration' && n.declaration ? n.declaration : n;
    if (d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') decl.set(d.id.name, { debut: d.start, texte: code.slice(d.start, d.end), n: d });
    if (d.type === 'VariableDeclaration') for (const v of d.declarations) for (const nom of cibles(v.id)) decl.set(nom, { debut: v.start, texte: `${d.kind} ${code.slice(v.start, v.end)};`, n: v });
  }
  const noms2 = new Set(), voir = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(voir); if (n.type === 'Identifier') noms2.add(n.name); for (const k in n) if (k !== 'type') voir(n[k]); };
  const pris = new Map(), file = [...noms];
  while (file.length) {
    const nom = file.pop(); if (pris.has(nom)) continue; const d = decl.get(nom); if (!d) throw new Error(`scene.js : « ${nom} » introuvable`);
    pris.set(nom, d); noms2.clear(); voir(d.n);
    for (const x of noms2) { if (decl.has(x)) file.push(x); }
    if (noms.includes(nom)) for (const x of noms2) if (importes.has(x) && ['T', 'M', 'D', 'mat', 'm'].includes(x) && new RegExp(`\\b${x}\\s*[.(]`).test(d.texte)) throw new Error(`scene.js : « ${nom} » dépend de la 3D (${x})`);
  }
  const morceaux = [...new Map([...pris.values()].sort((a, b) => a.debut - b.debut).map(d => [d.debut, d.texte])).values()];
  return `// Fichier produit par scripts/contenu.mjs à partir de scene.js.\n${morceaux.join('\n')}\nexport { ${noms.join(', ')} };\n`;
}

const pur = new Set(), scene = lire('js/scene.js');
for (const f of readdirSync(join(SRC, 'js')).filter(f => f.endsWith('.js') && !ECRANS.includes(f))) {
  let c = lire('js/' + f);
  if (f === 'banque.js' || f === 'priorite.js') c = c.replace(/import\s*\{([^}]+)\}\s*from\s*'\.\/scene\.js'/g, (_, n) => { n.split(',').forEach(x => pur.add(x.trim().split(' ')[0])); return `import {${n}} from './geometrie.js'`; });
  // Un tri au hasard ne donne pas le même ordre d'un navigateur à l'autre : deux amis n'auraient pas les mêmes carrefours.
  if (f !== 'scene.js') c = c.replaceAll('.sort(() => al() - .5)', '.map(x => [al(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])');
  writeFileSync(join(DEST, 'js', f), c);
}
writeFileSync(join(DEST, 'js/geometrie.js'), extraire(scene, [...pur]));
for (const f of readdirSync(join(SRC, 'data')).filter(f => f.endsWith('.js'))) writeFileSync(join(DEST, 'data', f), lire('data/' + f));
for (const f of readdirSync(join(SRC, 'vendor'))) copyFileSync(join(SRC, 'vendor', f), join(DEST, 'vendor', f));

/* Panneaux : un fichier SVG par code pour les écrans, un seul fichier groupé pour les textures 3D. */
const brut = lire('data/panneaux.json'), P = JSON.parse(brut), ratios = {};
for (const [code, svg] of Object.entries(P)) {
  if (!/^[\w-]+$/.test(code)) throw new Error('code de panneau inattendu : ' + code);
  const [, , l, h] = /viewBox="([^"]+)"/.exec(svg)?.[1].trim().split(/[\s,]+/).map(Number) ?? [0, 0, 1, 1], k = 300 / Math.max(l, h);
  ratios[code] = Math.round(100 * l / h) / 100; const tete = /<svg\b[^>]*>/.exec(svg)[0];
  writeFileSync(join(PUB, code + '.svg'), svg.replace(tete, tete.replace(/\s(width|height)="[^"]*"/g, '').replace('<svg', `<svg width="${Math.round(l * k)}" height="${Math.round(h * k)}"`)));
}
writeFileSync(join(DEST, 'package.json'), '{ "type": "module" }\n');
writeFileSync(join(ICI, 'public/panneaux.json'), JSON.stringify(P));
const ecrans = Object.fromEntries(ECRANS.map(f => [f, court(lire('js/' + f))])); ecrans['app.css'] = court(lire('css/app.css'));
writeFileSync(join(DEST, 'version.json'), JSON.stringify({ panneaux: court(brut), ecrans }, null, 1) + '\n');
if (existsSync(join(SRC, 'LISEZMOI.md'))) { mkdirSync(join(ICI, 'docs'), { recursive: true }); copyFileSync(join(SRC, 'LISEZMOI.md'), join(ICI, 'docs/CONTENU.md')); }

/* Chiffres lus dans la banque, pour les écrans qui ne la chargent pas. */
const B = await import(join(DEST, 'js/banque.js')), NB = B.NB_EXAMENS ?? 12;
// Sans faute d'une ville : le nombre de questions du thème est écrit dans defis.js, il suit la banque.
const DEFIS = join(DEST, 'data/defis.js'), defis = readFileSync(DEFIS, 'utf8').replace(/(FAUTES = )(\[\[.*?\]\])/, (_, d, L) => d + '[' + [...L.matchAll(/'(\w)', (\d+)/g)].map(([, t]) => `['${t}', ${B.ECRITES.filter(q => q.t === t).length}]`).join(', ') + ']'); writeFileSync(DEFIS, defis);
for (let n = 1; n <= NB; n++) { const L = B.examen(n); if (L.length !== 40 || new Set(L).size !== 40 || L.some(id => !B.question(id))) throw new Error(`examen ${n} : ${L.length} questions, ${new Set(L).size} différentes`); }
writeFileSync(join(ICI, 'src/lib/chiffres.json'), JSON.stringify({ examens: NB }) + '\n');

/* Voix : une question dont l'énoncé ou une réponse a changé perd son enregistrement, la voix de l'appareil la lit en entier.
   scripts/voix-textes.json garde l'empreinte de ce qui a été enregistré ; à compléter avec chaque nouvel enregistrement. */
const VOIX = join(ICI, 'src/lib/voix.json'), voix = JSON.parse(readFileSync(VOIX)), DITS = join(ICI, 'scripts/voix-textes.json'), dit = q => court(JSON.stringify([q.q, q.a]));
const dits = existsSync(DITS) ? JSON.parse(readFileSync(DITS)) : Object.fromEntries(voix.ids.map(id => [id, dit(B.question(id))])); if (!existsSync(DITS)) writeFileSync(DITS, JSON.stringify(dits, null, 0) + '\n');
voix.ids = Object.keys(dits).filter(id => B.question(id) && dit(B.question(id)) === dits[id]); writeFileSync(VOIX, JSON.stringify(voix) + '\n');
console.log(`${B.TOUTES.length} questions, ${NB} examens, ${voix.ids.length} lues par la voix enregistrée sur ${Object.keys(dits).length}.`);

const change = Object.keys(ecrans).filter(f => ancien.ecrans && ancien.ecrans[f] !== ecrans[f]);
console.log(`${Object.keys(P).length} panneaux, géométrie : ${[...pur].join(', ')}.`);
if (change.length) console.warn(`À REPORTER dans les écrans React, modifiés à la source : ${change.join(', ')}`);
