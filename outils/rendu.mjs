// Rendu de contrôle hors navigateur (WebGL logiciel) : node rendu.mjs sortie.png spec1.json ...
import createGL from 'gl'; import sharp from 'sharp'; import fs from 'fs';
import * as T from '/home/user/n40/vendor/three.module.min.js';
import { construire, camera } from '/home/user/n40/js/scene.js'; import { definirChargeur } from '/home/user/n40/js/modeles.js';
const svgs = fs.existsSync('/home/user/n40/data/panneaux.json') ? JSON.parse(fs.readFileSync('/home/user/n40/data/panneaux.json')) : {};
definirChargeur(async code => { const s = svgs[code]; if (!s) { console.log('panneau absent', code); return null; } const i = sharp(Buffer.from(s), { density: 200 }).resize({ height: 192, width: 512, fit: 'inside' }).flip().ensureAlpha(); const { data, info } = await i.raw().toBuffer({ resolveWithObject: true });
  // texture puissance de deux pour WebGL1
  const W = 256, H = 256; const d2 = await sharp(data, { raw: info }).resize(W, H, { fit: 'fill' }).raw().toBuffer(); const t = new T.DataTexture(new Uint8Array(d2), W, H); t.colorSpace = T.NoColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearFilter; t.needsUpdate = true; return { tex: t, ratio: info.width / info.height }; });
const W = 640, H = 400, gl = createGL(W, H, { preserveDrawingBuffer: true, antialias: true });
const canvas = { width: W, height: H, style: {}, addEventListener() { }, removeEventListener() { }, getContext: () => gl };
const r = new T.WebGLRenderer({ canvas, context: gl, antialias: true }); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
export async function image(sp, vue) { const R = await construire(sp); r.render(R.scene, camera(R, vue ?? sp.cam ?? 'pov', W / H)); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return sharp(Buffer.from(b), { raw: { width: W, height: H, channels: 4 } }).flip().removeAlpha().png().toBuffer(); }
export async function planche(L, out, C = 3) { const comps = []; let i = 0; for (const [nom, sp, vue] of L) { try { comps.push({ input: await image(sp, vue), left: i % C * W, top: (i / C | 0) * H }); } catch (e) { console.log(nom, e.stack.slice(0, 300)); } comps.push({ input: Buffer.from(`<svg width="620" height="26"><rect width="620" height="26" fill="#fff" opacity=".7"/><text x="4" y="18" font-size="16">${nom}</text></svg>`), left: i % C * W, top: (i / C | 0) * H }); i++; } await sharp({ create: { width: C * W, height: Math.ceil(L.length / C) * H, channels: 3, background: '#fff' } }).composite(comps).jpeg({ quality: 80 }).toFile(out); }
