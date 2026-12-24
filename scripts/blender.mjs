// Reprend le travail Blender : images des scènes (public/blender/images, src/lib/blender.json) et moteur des carrefours (public/blender/moteur, src/blender).
// Usage : node scripts/blender.mjs /chemin/vers/n40-blender/site [images|moteur]     (à relancer à chaque lot ; sans choix : les deux)
// Une scène absente garde la 3D dessinée dans le navigateur.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import SCENES from '../src/moteur/data/scenes.js';

import { ECRITES } from '../src/moteur/js/banque.js'; import { LECONS } from '../src/moteur/data/cours.js'; import { SCHEMAS } from '../src/moteur/js/figures.js';
const ICI = join(dirname(fileURLToPath(import.meta.url)), '..'), [, , SRC, QUOI] = process.argv, PUB = join(ICI, 'public/blender'), LISTE = join(ICI, 'src/lib/blender.json');
if (!SRC || !existsSync(SRC)) { console.error('Indique le dossier livré : node scripts/blender.mjs /chemin/vers/n40-blender/site'); process.exit(1); }
const sortie = JSON.parse(readFileSync(LISTE, 'utf8')), poids = L => (L.reduce((n, f) => n + statSync(f).size, 0) / 1e6).toFixed(1) + ' Mo';

// Images refusées après relecture : la scène garde sa 3D tant que l'image n'a pas changé d'empreinte.
const REFUSEES = {};

// Vues d'en haut refusées : ce que la question demande n'y est pas. « Voir d'en haut » passe alors par la 3D.
const SANS_HAUT = {};
// Dessins refusés : le schéma reste.
const DESSINS_REFUSES = {};
// Questions dont le dessin montre la réponse : le schéma d'abord, le dessin une fois la réponse donnée.
const DESSINS_APRES = { 'f:siege': ['Je tiens le volant :'] };
// Cartes de cours mieux servies par un autre dessin que celui de leur schéma. « -avant » : la première image d'un dessin qui en a deux.
const CARTES = {
  'C1|L’éthylotest qui bloque la voiture': 'f:antidem', 'C1|Et l’assurance ?': 'f:accrochage', 'C1|L’accompagnateur aussi': 'f:accomp',
  'C2|Le contrôle': 'f:controle', 'C2|Le gaz des ballons': 'f:stup-ballon', 'C4|Lunettes de soleil': 'f:vue-soleil',
  'D1|Départ à 6 points': 'f:probatoire', 'D1|Bon à savoir': 'f:ordi', 'D2|L’assurance reste obligatoire': 'f:accrochage', 'D4|Le PTAC': 'f:places',
  'A2|Me répond-elle ?': 'f:pls-avant', 'A2|Le garrot est posé': 'f:hemo-avant', 'A2|Le défibrillateur': 'f:dae',
  'M2|Lire l’usure': 'f:pneu-bords', 'S2|L’appel d’urgence': 'f:accident', 'S2|Alerte de vitesse, conduite automatisée': 'f:regul-alerte'
};

// Même empreinte : l'image déjà posée reste, même si les métadonnées du fichier reçu ont bougé.
const avant = existsSync(LISTE) ? JSON.parse(readFileSync(LISTE, 'utf8')) : {}, poser = (de, vers, pareil) => { if (!pareil || !existsSync(vers)) copyFileSync(de, vers); };
if (QUOI !== 'moteur') { images(); dessins(); } if (QUOI !== 'images') moteur();
writeFileSync(LISTE, JSON.stringify(sortie) + '\n');

function images() {
  if (!existsSync(join(SRC, 'images.json'))) return console.log('Images : pas encore de images.json.');
  const liste = JSON.parse(readFileSync(join(SRC, 'images.json'), 'utf8')), gardes = new Set(), refus = [], DEST = join(PUB, 'images'); sortie.images = {};
  // Un vrai WebP au rapport 1,6 (1280 x 800 ou 1152 x 720), avec un nom simple : sinon la scène garde sa 3D.
  const bonne = (f, mini = 1100) => { const n = basename(f), d = join(SRC, 'images', n); if (!/^[\w-]+\.webp$/.test(n) || !existsSync(d)) return false; const b = readFileSync(d); if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return false; const t = b.toString('latin1', 12, 16), [l, h] = t === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : t === 'VP8 ' ? [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383] : [1 + (b.readUInt32LE(21) & 16383), 1 + (b.readUInt32LE(21) >>> 14 & 16383)]; return l >= mini && l <= 1920 && l * 5 === h * 8; };
  mkdirSync(DEST, { recursive: true });
  for (const [nom, x] of Object.entries(liste).sort(([a], [b]) => a < b ? -1 : 1)) {
    if (REFUSEES[nom]?.[0] === x.v || !SCENES[nom] || !bonne(x.i) || !/^[\w-]{4,64}$/.test(x.v ?? '')) { refus.push(nom); continue; }
    const h = x.h && SANS_HAUT[nom]?.[0] !== x.v && bonne(x.h, 900); sortie.images[nom] = { i: basename(x.i), ...(h ? { h: basename(x.h) } : {}), v: x.v.slice(0, 10) };
    for (const f of [x.i, h && x.h].filter(Boolean).map(f => basename(f))) { poser(join(SRC, 'images', f), join(DEST, f), avant.images?.[nom]?.v === sortie.images[nom].v); gardes.add(f); }
  }
  for (const f of readdirSync(DEST)) if (!gardes.has(f)) rmSync(join(DEST, f));
  console.log(`${Object.keys(sortie.images).length} scènes sur ${Object.keys(SCENES).length} en images Blender, ${gardes.size} fichiers, ${poids([...gardes].map(f => join(DEST, f)))}.` + (refus.length ? ` Laissées en 3D : ${refus.join(', ')}.` : ''));
}

// Les objets montrés seuls (clés « f: ») : une image, et parfois une seconde à montrer après la réponse.
function dessins() {
  const D = join(SRC, 'dessins.json'); if (!existsSync(D)) return; const DEST = join(PUB, 'dessins'), gardes = new Set(), refus = []; sortie.dessins = {}; const { par, choix } = attribuer(); mkdirSync(DEST, { recursive: true });
  const bon = f => /^dessins\/[\w-]+\.webp$/.test(f ?? '') && existsSync(join(SRC, f)) && readFileSync(join(SRC, f)).toString('latin1', 8, 12) === 'WEBP';
  for (const [k, x] of Object.entries(JSON.parse(readFileSync(D, 'utf8')))) {
    if (!utiles().has(k) && !choix.has(k)) continue; if (DESSINS_REFUSES[k]?.[0] === x.v || !bon(x.i) || !/^[\w-]{4,64}$/.test(x.v ?? '')) { refus.push(k); continue; }
    sortie.dessins[k.slice(2)] = { i: basename(x.i), ...(bon(x.apres) ? { apres: basename(x.apres), ...(x.altApres ? { altApres: propre(x.altApres) } : {}) } : {}), alt: propre(x.alt), ...(DESSINS_APRES[k] ? { attend: DESSINS_APRES[k] } : {}), v: x.v.slice(0, 10) };
    for (const f of [x.i, bon(x.apres) && x.apres].filter(Boolean)) { poser(join(SRC, f), join(DEST, basename(f)), avant.dessins?.[k.slice(2)]?.v === x.v.slice(0, 10)); gardes.add(basename(f)); }
  }
  // La première image seule, quand la seconde donnerait une fausse idée ; et le schéma à montrer si une image ne charge pas.
  const existe = v => v.startsWith('s:') ? !!sortie.images[v.slice(2)] : !!sortie.dessins[v.slice(2)];
  for (const v of choix) if (v.endsWith('-avant')) { const x = sortie.dessins[v.slice(2, -6)]; if (x) sortie.dessins[v.slice(2)] = { i: x.i, alt: x.alt, v: x.v }; }
  sortie.cartes = {}; const Q = {};
  for (const [quoi, cle, v, avant] of par) {
    if (!existe(v)) { refus.push(`${v} (${cle})`); continue; } const d = sortie.dessins[v.slice(2)], a = typeof avant === 'string' && avant.startsWith('f:') ? avant.slice(2) : '';
    if (v.startsWith('f:') && !SCHEMAS[v.slice(2)] && SCHEMAS[a]) d.s ??= a; if (quoi === 'q') { if (v !== avant) Q[cle] = v; } else sortie.cartes[cle] = v;
  }
  writeFileSync(join(ICI, 'src/lib/visuels.js'), '// Fichier produit par scripts/blender.mjs : l’image de certaines questions, à la place de celle de la banque.\nexport default ' + JSON.stringify(Q) + ';\n');
  for (const f of readdirSync(DEST)) if (!gardes.has(f)) rmSync(join(DEST, f));
  console.log(`${Object.keys(sortie.dessins).length} dessins en images Blender.` + (refus.length ? ` Laissés en schéma : ${refus.join(', ')}.` : ''));
}
function propre(t) { return String(t).replace(/[<>]/g, ''); }
/* Qui montre quoi : les questions (questions.json, rendu avec les images) et les cartes de cours (CARTES). */
function attribuer() {
  const par = [], F = join(SRC, 'questions.json'), D = JSON.parse(readFileSync(join(SRC, 'dessins.json'), 'utf8')), ORIGINE = new Map(ECRITES.map(q => [q.id, q.v0 ?? q.v]));
  if (existsSync(F)) for (const [id, x] of Object.entries(JSON.parse(readFileSync(F, 'utf8')))) {
    if (!ORIGINE.has(id) || !/^[fs]:[\w-]+$/.test(x.v ?? '')) { console.log('Question laissée comme elle est :', id); continue; }
    par.push(['q', id, D[x.v]?.apres && !x.apres ? x.v + '-avant' : x.v, ORIGINE.get(id)]);
  }
  for (const l of LECONS) for (const [t, , v] of l.cartes) if (CARTES[l.id + '|' + t]) par.push(['c', l.id + '|' + t, CARTES[l.id + '|' + t], v]);
  for (const k in CARTES) if (!par.some(p => p[1] === k)) console.log('Carte introuvable :', k);
  return { par, choix: new Set(par.flatMap(p => [p[2], p[2].replace(/-avant$/, '')])) };
}
function utiles() { return utiles.vus ??= new Set(readdirSync(join(ICI, 'src/moteur/data')).flatMap(f => readFileSync(join(ICI, 'src/moteur/data', f), 'utf8').match(/f:[a-z-]+/g) ?? [])); }

function moteur() {
  const M = join(SRC, 'moteur'); if (!existsSync(join(M, 'js/carrefour.js'))) return console.log('Moteur des carrefours : pas encore livré.');
  // Le code passe dans le paquet du site : même three.js, et l'adresse des décors vient toujours de situer().
  const js = { 'moteur.js': readFileSync(join(M, 'js/moteur.js'), 'utf8').replace("'./vendor/three.module.min.js'", "'../moteur/vendor/three.module.min.js'"), 'carrefour.js': readFileSync(join(M, 'js/carrefour.js'), 'utf8').replace("new URL('../', import.meta.url).href", "''") };
  if (!js['moteur.js'].includes("'../moteur/vendor/three.module.min.js'") || /import\.meta|\.\/vendor/.test(js['moteur.js'] + js['carrefour.js'])) throw new Error('Moteur : import inattendu, à regarder avant de le poser');
  mkdirSync(join(ICI, 'src/blender'), { recursive: true }); for (const [n, s] of Object.entries(js)) writeFileSync(join(ICI, 'src/blender', n), s);
  // Les fichiers vont dans un dossier au nom de leur empreinte : le navigateur les garde un an sans jamais en montrer d'anciens.
  const D = readdirSync(M).filter(d => d === 'm' || /^decor-\w+$/.test(d)), F = D.flatMap(d => readdirSync(join(M, d)).filter(f => /^[\w-]+\.(webp|png|bin)$/.test(f)).map(f => [d, f])).sort(), h = createHash('sha256');
  for (const [d, f] of F) h.update(`${d}/${f}`).update(readFileSync(join(M, d, f))); sortie.moteur = h.digest('hex').slice(0, 10);
  const R = join(PUB, 'moteur'); rmSync(R, { recursive: true, force: true }); for (const d of D) mkdirSync(join(R, sortie.moteur, d), { recursive: true }); for (const [d, f] of F) copyFileSync(join(M, d, f), join(R, sortie.moteur, d, f));
  console.log(`Moteur des carrefours : ${F.length} fichiers, ${poids(F.map(([d, f]) => join(M, d, f)))}, version ${sortie.moteur}.`);
}
