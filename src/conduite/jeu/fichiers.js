// Lecture des fichiers compacts (N40J : ville, sols, arbres ; N40M : véhicules et passants).
import * as T from '../../moteur/vendor/three.module.min.js';
export { T };
let base = './', suivi = () => {}; const vu = { fait: 0, total: 0 };
export const situer = (u, f) => { base = u; if (f) suivi = f; };
export const adresse = u => base + u;
/* à changer avec les fichiers de m/ et monde/ : le téléphone ne garde pas les anciens avec un jeu neuf */
const LOT = '20261225b';
async function lire(u) { vu.total++; const r = await fetch(base + u + '?l=' + LOT); if (!r.ok) throw new Error('Fichier introuvable : ' + u); const b = await r.arrayBuffer(); vu.fait++; suivi(vu.fait / Math.max(vu.total, 40)); return b; }
export const json = async u => JSON.parse(new TextDecoder().decode(await lire(u)));
async function dezip(u) { const b = await lire(u); if (new Uint8Array(b, 0, 1)[0] !== 31) return b; return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const TY = { i1: Int8Array, u1: Uint8Array, i2: Int16Array, u2: Uint16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
export async function ouvrir(u) { const b = await dezip(u), n = new Uint32Array(b, 4, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), o = 8 + n; const vue = ([d, l, t]) => new TY[t](b, o + d, l); return { h, vue, L: k => vue(h.t[k]) }; }
export const cumul = a => { for (let i = 1; i < a.length; i++) a[i] += a[i - 1]; return a; };
export function indices(z) { const n = z.length / 3, I = new Uint32Array(n); let v = 0; for (let i = 0; i < n; i++) { const q = z[i] | z[i + n] << 8 | z[i + 2 * n] << 16; v += (q >>> 1) ^ -(q & 1); I[i] = v; } return I; }
export async function image(u) { return createImageBitmap(new Blob([await lire(u)]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }
export async function texture(u, { rep = false, mip = true, aniso = 4 } = {}) { const t = new T.Texture(await image(u)); t.flipY = false; t.colorSpace = T.NoColorSpace; t.wrapS = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; return t; }
export async function detail(u) { const im = await image(u), n = 512, k = im.height / n, c = new OffscreenCanvas(n, im.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, n, im.height).data, t = new T.DataArrayTexture(new Uint8Array(d.buffer), n, n, k); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
const cacheM = {};
export const modeles = u => cacheM[u] ??= ouvrir(u).then(({ h, vue }) => { const r = {}; for (const n in h) { const m = h[n], p = vue(m.p), k = p.length / 3, P = new Float32Array(k * 3), N = vue(m.n), Q = new Int8Array(k * 3); for (let i = 0; i < k * 3; i += 3) { P[i] = p[i] / 1000; P[i + 1] = p[i + 2] / 1000; P[i + 2] = -p[i + 1] / 1000; Q[i] = N[i]; Q[i + 1] = N[i + 2]; Q[i + 2] = -N[i + 1]; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3, true)); g.setAttribute('coul', new T.BufferAttribute(vue(m.c).slice(), 4, true)); g.setAttribute('rug', new T.BufferAttribute(vue(m.r).slice(), 2, true)); if (m.os) { const o = new T.BufferAttribute(vue(m.os).slice(), 4); o.gpuType = T.IntType; g.setAttribute('os', o); g.setAttribute('po', new T.BufferAttribute(vue(m.po).slice(), 4, true)); } g.setIndex(new T.BufferAttribute(vue(m.i).slice(), 1)); g.computeBoundingSphere(); r[n] = { g, meta: m.meta }; } return r; });
let gestes; export const ouvrirGestes = u => gestes ??= dezip(u).then(b => { const n = new Uint32Array(b, 4, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), o = 8 + n; for (const k in h.gestes) { const g = h.gestes[k], v = ([d, l, t]) => new TY[t](b, o + d, l), q = v(g.q); g.q = Float32Array.from(q, x => x / 32767); g.x = v(g.x); } return h; });
