// Reprend les images Blender des scènes : public/blender/images et leur liste, src/lib/blender.json.
// Usage : node scripts/blender.mjs /chemin/vers/n40-blender/site     (à relancer à chaque lot)
// Une scène absente de la liste garde la 3D dessinée dans le navigateur.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import SCENES from '../src/moteur/data/scenes.js';

const ICI = join(dirname(fileURLToPath(import.meta.url)), '..'), SRC = process.argv[2], DEST = join(ICI, 'public/blender/images');
if (!SRC || !existsSync(join(SRC, 'images.json'))) { console.error('Pas de images.json dans ce dossier : rien à reprendre.'); process.exit(1); }
const liste = JSON.parse(readFileSync(join(SRC, 'images.json'), 'utf8')), sortie = {}, gardes = new Set(), refus = [];
// Un vrai WebP de 1280 x 800, avec un nom simple : sinon la scène garde sa 3D.
const bonne = f => { if (!/^[\w-]+\.webp$/.test(basename(f)) || !existsSync(join(SRC, 'images', basename(f)))) return false; const b = readFileSync(join(SRC, 'images', basename(f))); if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return false; const t = b.toString('latin1', 12, 16), [l, h] = t === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : t === 'VP8 ' ? [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383] : [1 + (b.readUInt32LE(21) & 16383), 1 + (b.readUInt32LE(21) >>> 14 & 16383)]; return l === 1280 && h === 800; };
mkdirSync(DEST, { recursive: true });
for (const [nom, x] of Object.entries(liste).sort(([a], [b]) => a < b ? -1 : 1)) {
  if (!SCENES[nom] || !bonne(x.i) || !/^[\w-]{4,64}$/.test(x.v ?? '')) { refus.push(nom); continue; }
  const h = x.h && bonne(x.h); sortie[nom] = { i: basename(x.i), ...(h ? { h: basename(x.h) } : {}), v: x.v.slice(0, 10) };
  for (const f of [x.i, h && x.h].filter(Boolean).map(f => basename(f))) { copyFileSync(join(SRC, 'images', f), join(DEST, f)); gardes.add(f); }
}
for (const f of readdirSync(DEST)) if (!gardes.has(f)) rmSync(join(DEST, f));
writeFileSync(join(ICI, 'src/lib/blender.json'), JSON.stringify(sortie) + '\n');
const utiles = Object.values(SCENES).length, poids = [...gardes].reduce((n, f) => n + statSync(join(DEST, f)).size, 0);
console.log(`${Object.keys(sortie).length} scènes sur ${utiles} en images Blender, ${gardes.size} fichiers, ${(poids / 1e6).toFixed(1)} Mo.` + (refus.length ? ` Laissées en 3D : ${refus.join(', ')}.` : ''));
