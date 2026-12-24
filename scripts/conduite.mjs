// Pose le jeu de conduite dans le site : son code (src/conduite/jeu), ses fichiers (public/conduite/<empreinte>) et le programme (src/conduite/programme.json).
// Usage : node scripts/conduite.mjs /chemin/vers/n40-jeu/depot [/chemin/vers/n40-conduite/programme.json]
// Le dossier public porte l'empreinte de son contenu : le navigateur le garde un an, et une nouvelle version change d'adresse.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LECONS } from '../src/moteur/data/cours.js';
const ICI = join(dirname(fileURLToPath(import.meta.url)), '..'), [, , JEU, PROG] = process.argv, SRC = join(ICI, 'src/conduite'), PUB = join(ICI, 'public/conduite'), COMMUN = 'src/moteur/vendor/three.module.min.js';
const stop = m => { console.error(m); process.exit(1); }, tous = d => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? tous(join(d, f.name)) : [join(d, f.name)]);
if (!JEU || !existsSync(join(JEU, 'src/jeu.js'))) stop('Indique le dossier du jeu : node scripts/conduite.mjs /chemin/vers/n40-jeu/depot');

// Le programme : on refuse ce qui casserait une page, on ne corrige rien en silence.
{
  const P = JSON.parse(readFileSync(PROG ?? join(SRC, 'programme.json'), 'utf8')), L = new Set(LECONS.map(l => l.id)), vus = new Set(), non = [], ID = /^[a-z0-9][a-z0-9.-]{0,39}$/;
  for (const m of P.modules) {
    if (!ID.test(m.id) || !m.titre || !m.resume || !m.situations?.length) non.push(`module ${m.id} : id, titre, resume ou situations`);
    for (const s of m.situations ?? []) {
      if (!ID.test(s.id) || vus.has(s.id)) non.push(`${s.id} : identifiant mal formé ou en double`); vus.add(s.id);
      if (!s.titre || !s.but || !(s.minutes > 0)) non.push(`${s.id} : titre, but ou minutes`);
      if (!s.facons?.length || s.facons.some(f => !['code', 'geste', 'mixte'].includes(f))) non.push(`${s.id} : facons`);
      for (const l of s.lecons ?? []) if (!L.has(l)) non.push(`${s.id} : leçon inconnue ${l}`);
    }
  }
  if (non.length) stop('Programme refusé :\n' + non.join('\n')); writeFileSync(join(SRC, 'programme.json'), JSON.stringify(P, null, 1) + '\n');
  // Les pages n'ont besoin que de quelques champs ; le reste, pour le jeu, n'est chargé qu'au volant.
  writeFileSync(join(SRC, 'index.json'), JSON.stringify(P.modules.map(m => ({ id: m.id, titre: m.titre, resume: m.resume, situations: m.situations.map(({ id, titre, but, minutes, facons, lecons = [], pret }) => ({ id, titre, but, minutes, facons, lecons, pret: !!pret })) })), null, 1) + '\n');
  console.log(`Programme : ${P.modules.length} modules, ${vus.size} situations.`);
}

// Le code : tel quel, sauf three.js, que le site a déjà.
const A = join(JEU, 'src'), B = join(SRC, 'jeu'), SANS = new Set(['page.js', 'essai.js', 'three.module.min.js']); rmSync(B, { recursive: true, force: true }); mkdirSync(B, { recursive: true });
if (!readFileSync(join(A, 'three.module.min.js')).equals(readFileSync(join(ICI, COMMUN)))) stop('Le jeu et le site n’ont plus la même version de three.js : à accorder avant de poser le jeu.');
for (const f of tous(A)) { const n = relative(A, f); if (SANS.has(n)) continue; const vers = join(B, n); mkdirSync(dirname(vers), { recursive: true }); const t = readFileSync(f, 'utf8'); if (/^(?!\s*\/\/).*https?:\/\/(?!www\.w3\.org)/m.test(t)) console.log('À relire, une adresse extérieure dans ' + n); writeFileSync(vers, t.replace(/(['"])\.\/three\.module\.min\.js\1/g, `'${relative(dirname(vers), join(ICI, COMMUN))}'`)); }

// Les fichiers.
const D = ['m', 'monde'].flatMap(d => tous(join(JEU, 'public', d))).concat(tous(join(JEU, 'public')).filter(f => f.endsWith('.woff2'))).sort(), e = createHash('sha256'); for (const f of D) e.update(relative(JEU, f)).update(readFileSync(f)); const v = e.digest('hex').slice(0, 10);
rmSync(PUB, { recursive: true, force: true }); for (const f of D) { const vers = join(PUB, v, relative(join(JEU, 'public'), f)); mkdirSync(dirname(vers), { recursive: true }); cpSync(f, vers); }
writeFileSync(join(SRC, 'version.json'), JSON.stringify({ base: `/conduite/${v}/` }) + '\n');
console.log(`Jeu posé : ${D.length} fichiers, ${(D.reduce((n, f) => n + statSync(f).size, 0) / 1e6).toFixed(1)} Mo, /conduite/${v}/`);
