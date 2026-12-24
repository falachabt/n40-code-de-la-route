// Reprend le travail Blender : images des scènes (public/blender/images, src/lib/blender.json) et moteur des carrefours (public/blender/moteur, src/blender).
// Usage : node scripts/blender.mjs /chemin/vers/n40-blender/site [images|moteur]     (à relancer à chaque lot ; sans choix : les deux)
// Une scène absente garde la 3D dessinée dans le navigateur.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import SCENES from '../src/moteur/data/scenes.js';

const ICI = join(dirname(fileURLToPath(import.meta.url)), '..'), [, , SRC, QUOI] = process.argv, PUB = join(ICI, 'public/blender'), LISTE = join(ICI, 'src/lib/blender.json');
if (!SRC || !existsSync(SRC)) { console.error('Indique le dossier livré : node scripts/blender.mjs /chemin/vers/n40-blender/site'); process.exit(1); }
const sortie = JSON.parse(readFileSync(LISTE, 'utf8')), poids = L => (L.reduce((n, f) => n + statSync(f).size, 0) / 1e6).toFixed(1) + ' Mo';

// Images refusées après relecture : la scène garde sa 3D tant que l'image n'a pas changé d'empreinte.
const REFUSEES = {
  auto: ['3ae8f35a', 'le compteur à 130 donne la réponse'],
  rue: ['291de827', 'le compteur à 50 donne la réponse'],
  autoMotoFile: ['3b312749', 'la moto entre les files doit se voir dans le rétroviseur'],
  pnRouge: ['e28caf3e', 'le poteau passe devant le feu rouge et le cache'],
  camp: ['1c92a279', 'le compteur à 80 donne la réponse'],
  campNuit: ['8afe8aa5', 'les feux de route doivent éclairer loin'],
  rueBus: ['57328e84', 'le clignotant gauche du bus doit se voir allumé, lui seul'],
  rueBusDesc: ['cf67966d', 'les passagers qui descendent sont cachés'],
  rueVoieBus: ['aa00b8e9', 'l’inscription BUS manque sur la voie'],
  agentPasse: ['1a89e877', 'l’agent doit faire signe de passer'],
  campCote: ['d39895fe', 'la ligne continue manque dans la côte'],
  campNuitPieton: ['cc901869', 'le piéton en sombre porte un jean clair'],
  campBrouil: ['05c55b72', 'feux arrière de la voiture éteints dans le brouillard'],
  campFlaque: ['8911a7a5', 'feux arrière de la voiture éteints sous la pluie'],
  autoBAU: ['82739556', 'feux de détresse invisibles'],
  recharge: ['ae44bdcc', 'le câble manque entre la borne et la voiture'],
  statCote: ['00078e23', 'voitures de gauche mal inclinées']
};

// Vues d'en haut refusées : ce que la question demande n'y est pas. « Voir d'en haut » passe alors par la 3D.
const SANS_HAUT = { autoMotoFile: ['a00cd53e', 'la moto entre les files n’y est pas'], campRetroColle: ['a2cbed62', 'la voiture qui colle est coupée'] };
// Dessins refusés : le schéma reste.
const DESSINS_REFUSES = {
  'f:bebe': ['c7c1c9dd', 'le bébé a la tête plus basse que les pieds'],
  'f:ceinture': ['6ab0f38f', 'la sangle basse passe sur le ventre, elle doit être sur le bassin'],
  'f:siege': ['00c6f6bf', 'bras presque tendus, pieds loin des pédales, ceinture qui traverse le pull'],
  'f:pneu': ['85a80a4d', 'les témoins d’usure ne se voient pas']
};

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
    for (const f of [x.i, h && x.h].filter(Boolean).map(f => basename(f))) { copyFileSync(join(SRC, 'images', f), join(DEST, f)); gardes.add(f); }
  }
  for (const f of readdirSync(DEST)) if (!gardes.has(f)) rmSync(join(DEST, f));
  console.log(`${Object.keys(sortie.images).length} scènes sur ${Object.keys(SCENES).length} en images Blender, ${gardes.size} fichiers, ${poids([...gardes].map(f => join(DEST, f)))}.` + (refus.length ? ` Laissées en 3D : ${refus.join(', ')}.` : ''));
}

// Les objets montrés seuls (clés « f: ») : une image, et parfois une seconde à montrer après la réponse.
function dessins() {
  const D = join(SRC, 'dessins.json'); if (!existsSync(D)) return; const DEST = join(PUB, 'dessins'), gardes = new Set(), refus = []; sortie.dessins = {}; mkdirSync(DEST, { recursive: true });
  const bon = f => /^dessins\/[\w-]+\.webp$/.test(f ?? '') && existsSync(join(SRC, f)) && readFileSync(join(SRC, f)).toString('latin1', 8, 12) === 'WEBP';
  for (const [k, x] of Object.entries(JSON.parse(readFileSync(D, 'utf8')))) {
    if (!utiles().has(k)) continue; if (DESSINS_REFUSES[k]?.[0] === x.v || !bon(x.i) || !/^[\w-]{4,64}$/.test(x.v ?? '')) { refus.push(k); continue; }
    sortie.dessins[k.slice(2)] = { i: basename(x.i), ...(bon(x.apres) ? { apres: basename(x.apres) } : {}), alt: String(x.alt).replace(/[<>]/g, ''), v: x.v.slice(0, 10) };
    for (const f of [x.i, bon(x.apres) && x.apres].filter(Boolean)) { copyFileSync(join(SRC, f), join(DEST, basename(f))); gardes.add(basename(f)); }
  }
  for (const f of readdirSync(DEST)) if (!gardes.has(f)) rmSync(join(DEST, f));
  console.log(`${Object.keys(sortie.dessins).length} dessins en images Blender.` + (refus.length ? ` Laissés en schéma : ${refus.join(', ')}.` : ''));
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
