// Décor de N40 : immeubles, commerces, arbres, mobilier urbain, campagne, montagne, ciel.
// Tout est versé dans un « Lot » (un seul maillage), sauf le ciel et les enseignes écrites.
import { T, m, box, toile, mat } from './modeles.js';
import { cube, tube, toitGeo, bille } from './lot.js';

const FACADES = [0xe8d9bd, 0xdcc6a2, 0xeadfcb, 0xd6b592, 0xcdbfa9, 0xf0e6d2, 0xb9775c, 0xe2c3a6, 0xc9cdc9, 0xddb9a0], VOLETS = [0x5b7f99, 0x6d8f73, 0xa8b2ba, 0x8a5a3e, 0xe9e7e1, 0x7d4b45], TOITS = [0x59626d, 0x6a727c, 0xa9573a, 0xb5684a, 0x4f5863];
const STORES = [0xb5322d, 0x2f6b4f, 0x24508a, 0xc98a1b, 0x6b2f4a, 0x3b3f46], VERRE = 0x3c4a59, VERRE2 = 0x5d7386, CADRE = 0xf3f0e8;
const NOMS = ['BOULANGERIE', 'CAFÉ DU PONT', 'LIBRAIRIE', 'FLEURS', 'PRIMEUR', 'COIFFEUR', 'ÉPICERIE', 'BRASSERIE', 'FROMAGERIE', 'OPTIQUE'];
const vert = (al, f = 0) => [0x4f8a3c, 0x5f9a45, 0x477a35, 0x6aa24c, 0x3f7038][Math.floor(al() * 5)] + f;

/* Repère local : x le long de la façade, z vers la rue, y vers le haut. */
export function repere(x, y, z, rot) { const o = new T.Object3D(); o.position.set(x, y, z); o.rotation.y = rot; o.updateMatrix(); return o.matrix.clone(); }
const dans = (lot, M, f) => { const b = lot.base; lot.base = new T.Matrix4().multiplyMatrices(b, M); f(lot); lot.base = b; };

// Les fenêtres sont des plaques très fines : cent façades restent légères. La nuit, certaines sont éclairées.
function fenetre(l, x, y, z, w, h, v, ry = 0, volet = null, garde = 0, al) {
  const dx = Math.cos(ry), dz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry), p = (a, n) => [x + dx * a + nx * n, z + dz * a + nz * n], pose = (c, a, dy, n, q, r) => { const [i, j] = p(a, n); l.q(c, i, y + dy, j, q, r, ry); };
  pose(CADRE, 0, 0, .03, w + .2, h + .2); if (l.lum && al && al() > .55) { l.lum.base = l.base; const [i, j] = p(0, .06); l.lum.q([0xffd58a, 0xffe3ab, 0xf7c46c][Math.floor(al() * 3)], i, y, j, w, h, ry); } else pose(v, 0, 0, .06, w, h);
  pose(CADRE, 0, 0, .09, .06, h); pose(CADRE, 0, h * .18, .09, w, .05); pose(0xcfc7b8, 0, -h / 2 - .14, .12, w + .4, .1);
  if (volet != null) for (const s of [-1, 1]) pose(volet, s * (w / 2 + .32), 0, .1, .46, h + .1);
  if (garde) { pose(0x2c3036, 0, -h / 2 + .45, .26, w + .3, .05); pose(0x2c3036, 0, -h / 2 + .05, .26, w + .3, .05); for (let i = 0; i <= 6; i++) pose(0x2c3036, -w / 2 - .1 + i * (w + .2) / 6, -h / 2 + .25, .26, .03, .42); }
}
/* Immeuble de ville : façade colorée, volets, balcons, commerce ou porte, toit d'ardoise ou de tuile. w le long de la rue, d en profondeur. */
export function immeuble(lot, enseignes, M, w, etages, d, al, o = {}) {
  const f = FACADES[Math.floor(al() * FACADES.length)], v = al() > .35 ? VOLETS[Math.floor(al() * VOLETS.length)] : null, toit = TOITS[Math.floor(al() * TOITS.length)], commerce = o.commerce ?? al() > .45, h0 = 3.6, h = h0 + etages * 2.95, store = STORES[Math.floor(al() * STORES.length)], garde = al() > .5, coins = o.coins ?? '';
  dans(lot, M, l => {
    l.b(f, 0, h / 2, -d / 2, w, h, d); l.b(0xd9d2c4, 0, .3, -d / 2, w + .06, .6, d + .06); l.b(0xe9e3d6, 0, h0, -d / 2, w + .14, .2, d + .14); l.b(0xe9e3d6, 0, h - .1, -d / 2, w + .4, .28, d + .4);
    const n = Math.max(2, Math.round(w / 2.6)), pas = w / n;
    for (let e = 0; e < etages; e++) { const y = h0 + e * 2.95 + 1.45; for (let i = 0; i < n; i++) fenetre(l, -w / 2 + pas * (i + .5), y, 0, .95, 1.6, al() > .8 ? VERRE2 : VERRE, 0, v, garde && e > 0, al); }
    for (const [c, s] of [['d', 1], ['g', -1]]) if (coins.includes(c)) { const nd = Math.max(2, Math.round(d / 2.8)); for (let e = 0; e < etages; e++) for (let i = 0; i < nd; i++) fenetre(l, s * w / 2, h0 + e * 2.95 + 1.45, -d + d / nd * (i + .5), .95, 1.6, VERRE, s * Math.PI / 2, v, 0, al); for (let i = 0; i < nd; i++) fenetre(l, s * w / 2, 1.9, -d + d / nd * (i + .5), 1.5, 2, VERRE2, s * Math.PI / 2, null, 0, al); }
    // rez-de-chaussée
    if (commerce) {
      l.b(store, 0, 3.05, .08, w - .5, .62, .2); const nv = Math.max(2, Math.floor((w - 1) / 2.4)), pv = (w - .9) / nv, porte = Math.floor(al() * nv);
      for (let i = 0; i < nv; i++) { const x = -w / 2 + .45 + pv * (i + .5); l.b(0x2b2f35, x, 1.4, .03, pv - .08, 2.62, .1); if (i === porte) { l.b(0x57707f, x, 1.45, .07, .95, 2.3, .06); l.b(0xc9ced4, x + .36, 1.2, .13, .04, .5, .04); } else { l.b(0x6b8797, x, 1.6, .07, pv - .3, 1.9, .06); l.b(0xf1d9a2, x, 1.2, .06, pv - .5, .5, .07); } }
      if (al() > .3) { l.b(store, 0, 2.62, .75, w - .9, .05, 1.3, 0, .34); for (let i = 0; i < Math.floor((w - .9) / .6); i += 2) l.b(0xf6f2ea, -w / 2 + .75 + i * .6, 2.632, .752, .6, .052, 1.3, 0, .34); }
      const nom = o.nom ?? NOMS[Math.floor(al() * NOMS.length)]; if (enseignes.length < (o.max ?? 5)) enseignes.push([nom, M, w]);
      if (o.croix) for (const [a, b] of [[.7, .22], [.22, .7]]) l.b(0x12a05c, w / 2 - .2, 3.9, .75, .1, a, b);
    } else { const k = Math.floor(n / 2); for (let i = 0; i < n; i++) { const x = -w / 2 + pas * (i + .5); if (i === k) { l.b(0xe9e3d6, x, 1.45, .04, 1.5, 2.9, .12); l.b([0x2f5b4a, 0x6b3a2a, 0x2c4a6e, 0x7a2f2f][Math.floor(al() * 4)], x, 1.3, .09, 1.1, 2.5, .08); l.b(VERRE2, x, 2.35, .13, .8, .35, .04); } else fenetre(l, x, 1.85, 0, .95, 1.6, VERRE, 0, v, 0, al); } }
    // toit
    const ht = Math.min(d * .32, 3.2); l.mis(toitGeo(), toit, 0, h, -d / 2, w + .1, ht, d + .5);
    if (etages > 2) for (let i = 0; i < n; i += 2) { const x = -w / 2 + pas * (i + .5); l.b(0xe9e3d6, x, h + ht * .42, -d * .2, 1.1, 1.2, 1.3); l.b(VERRE, x, h + ht * .42, -d * .2 + .66, .75, .85, .04); }
    for (const x of [-w * .32, w * .3]) { l.b(0xb0674b, x, h + ht * .95, -d / 2 - .4, .7, 1.5, .55); l.b(0x8a4c38, x - .15, h + ht * .95 + .85, -d / 2 - .4, .16, .3, .16); l.b(0x8a4c38, x + .15, h + ht * .95 + .85, -d / 2 - .4, .16, .3, .16); }
  });
  return h;
}
export function poserEnseignes(L, S) {
  for (const [nom, M, w] of L) { const t = toile(512, 64, k => { k.fillStyle = '#fff'; k.font = '700 44px Overpass,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(nom, 256, 36, 500); }); if (!t) continue; const o = m(new T.PlaneGeometry(Math.min(w - 1, 5.2), .65), new T.MeshBasicMaterial({ map: t, transparent: true }), 0, 3.05, .2, null, false), g = new T.Group(); g.add(o); g.applyMatrix4(M); S.add(g); }
}
/* Maison de village ou ferme */
export function maison(lot, M, al, o = {}) {
  const w = o.w ?? 9 + al() * 3, d = 7.5, h = 3 + (al() > .5 ? 2.6 : 0), f = [0xefe5d3, 0xe6d3b4, 0xf4efe6, 0xdcc7a6][Math.floor(al() * 4)], v = VOLETS[Math.floor(al() * VOLETS.length)];
  dans(lot, M, l => { l.b(f, 0, h / 2, -d / 2, w, h, d); l.mis(toitGeo(), [0xa9573a, 0xb5684a, 0x9c4f36][Math.floor(al() * 3)], 0, h, -d / 2, w + .5, 2.8, d + .9); l.b(0x6b4a35, 0, 1.15, .03, 1, 2.3, .1); for (const s of [-1, 1]) { fenetre(l, s * w * .3, 1.6, 0, 1.1, 1.3, VERRE, 0, v); if (h > 4) fenetre(l, s * w * .3, 4.3, 0, 1, 1.2, VERRE, 0, v); fenetre(l, s * w / 2, 1.6, -d / 2, 1.1, 1.3, VERRE, s * Math.PI / 2, v); } l.b(0xb0674b, w * .28, h + 2.4, -d / 2, .6, 1.4, .6); });
}
export function eglise(lot, M) { dans(lot, M, l => { l.b(0xe2d5bd, 0, 4, 0, 8, 8, 18); l.mis(toitGeo(), 0x5a636e, 0, 8, 0, 18.4, 4, 8.8, Math.PI / 2); l.b(0xe2d5bd, 0, 8, 11, 5, 16, 5); l.mis(tube(4, 0), 0x515a65, 0, 21, 11, 3.8, 10, 3.8, Math.PI / 4); l.b(0x3c4a59, 0, 13, 13.55, 1.4, 2.4, .1); }); }
/* Végétation */
export function arbre(lot, x, y, z, e, al, k) {
  if (k === 'sapin') { const c = [0x2f5e3a, 0x376b41, 0x2a5435][Math.floor(al() * 3)]; lot.t(0x5a4230, x, y + .6 * e, z, .16 * e, 1.3 * e, 7); for (let i = 0; i < 4; i++) lot.mis(tube(9, 0), c, x, y + (1.7 + i * 1.15) * e, z, (1.75 - i * .38) * e, 1.9 * e, (1.75 - i * .38) * e, al() * 3, 0, 0, .08); return; }
  const c = vert(al), h = k === 'ville' ? 2.6 : 1.9; lot.mis(tube(8, .7), 0x6d5644, x, y + h * e / 2, z, .16 * e, h * e, .16 * e);
  const H = y + (h + .9) * e; lot.f(c, x, H, z, 1.45 * e, 1.3 * e, 1.45 * e, al() * 6); lot.f(vert(al), x + .75 * e, H + .7 * e, z + .3 * e, 1.0 * e, .95 * e, 1.0 * e, al() * 6); lot.f(vert(al), x - .7 * e, H + .5 * e, z - .35 * e, 1.05 * e, .9 * e, 1.05 * e, al() * 6); lot.f(c, x + .1 * e, H + 1.25 * e, z - .1 * e, .85 * e, .8 * e, .85 * e, al() * 6);
}
export const buisson = (lot, x, y, z, e, al) => lot.f(vert(al), x, y + .35 * e, z, .75 * e, .6 * e, .7 * e, al() * 6, .1);
export function haie(lot, P, lat, a, b, al) { for (let s = a; s < b; s += 1.5) { const [x, y, z] = P(lat + (al() - .5) * .3, s); lot.f([0x4c7c38, 0x56873f, 0x447032][Math.floor(al() * 3)], x, y + .55, z, 1.05, .85, 1.0, al() * 6, .1); } }
export function herbes(lot, P, lat, a, b, al) { for (let s = a; s < b; s += 1.1 + al() * 2.4) { const [x, y, z] = P(lat + (al() - .5) * 1.6, s), h = .22 + al() * .3; for (let i = 0; i < 3; i++) lot.mis(tube(4, 0), [0x6f9a3f, 0x86ab4c, 0x5e8936, 0xb3b05a][Math.floor(al() * 4)], x + (al() - .5) * .3, y + h / 2, z + (al() - .5) * .3, .035, h, .035, 0, (al() - .5) * .5, (al() - .5) * .5); if (al() > .86) lot.s([0xf5e04a, 0xffffff, 0xe0574e][Math.floor(al() * 3)], x, y + h, z, .05, .04, .05, 6); } }
/* Mobilier */
export function lampadaire(lot, x, y, z, rot, o = {}) { const h = o.h ?? 6.2, c = o.c ?? 0x3b424b, b = o.b ?? 1.5; dans(lot, repere(x, y, z, rot), l => { l.t(c, 0, .35, 0, .11, .7, 8); l.mis(tube(8, .6), c, 0, h / 2, 0, .075, h, .075); l.b(c, 0, h, b / 2, .07, .07, b); l.b(0x2c3138, 0, h - .03, b, .26, .1, .55); l.b(0xfdf3cf, 0, h - .09, b, .2, .03, .42); }); }
export function banc(lot, x, y, z, rot) { dans(lot, repere(x, y, z, rot), l => { for (const q of [-.12, .04, .2]) l.b(0x8a5a35, 0, .45, q, 1.6, .05, .13); for (const q of [.62, .8]) l.b(0x8a5a35, 0, q, -.24, 1.6, .13, .05); for (const s of [-.65, .65]) { l.b(0x2f343a, s, .22, .04, .06, .45, .4); l.b(0x2f343a, s, .6, -.2, .06, .5, .06); } }); }
export function poubelle(lot, x, y, z) { lot.t(0x3f5f4c, x, y + .45, z, .22, .8, 10); lot.t(0x2f343a, x, y + .88, z, .25, .07, 10); }
export function potelet(lot, x, y, z) { lot.t(0x3b424b, x, y + .45, z, .05, .9, 8); lot.s(0xe9edf0, x, y + .9, z, .065, .065, .065, 8); }
export function jardiniere(lot, x, y, z, al) { lot.b(0x7c8087, x, y + .25, z, 1.2, .5, .5); for (let i = 0; i < 4; i++) lot.f(vert(al), x - .42 + i * .28, y + .6, z, .2, .2, .2, al() * 6); for (let i = 0; i < 5; i++) lot.s([0xd9435c, 0xf0b52a, 0xe67fb0][i % 3], x - .45 + i * .22, y + .76, z + (al() - .5) * .25, .055, .055, .055, 6); }
export function terrasse(lot, x, y, z, rot, al) { dans(lot, repere(x, y, z, rot), l => { for (const q of [-1.1, 1.1]) { l.t(0xf2efe8, q, .72, 0, .32, .04, 14); l.t(0x55595f, q, .36, 0, .03, .7, 6); for (const s of [-1, 1]) { l.b(0xb5322d, q + s * .62, .45, 0, .38, .04, .38); l.b(0xb5322d, q + s * .8, .72, 0, .04, .45, .36); l.b(0x55595f, q + s * .62, .22, 0, .3, .44, .03); } } }); }
export function abribus(lot, x, y, z, rot) { dans(lot, repere(x, y, z, rot), l => { for (const a of [-1.7, 0, 1.7]) l.b(0x4a5058, a, 1.2, -.6, .07, 2.4, .07); l.b(0x4a5058, 0, 2.45, 0, 3.8, .1, 1.5); for (const a of [-.85, .85]) l.b(0xa9c0cc, a, 1.3, -.6, 1.6, 1.7, .03); l.b(0x8a5a35, .2, .5, -.35, 1.9, .06, .35); l.b(0x4a5058, 1.72, 1.2, .1, .1, 2.1, 1.1); l.b(0xf3c04a, 1.78, 1.25, .1, .02, 1.6, .85); }); }
export function boite(lot, x, y, z, rot) { dans(lot, repere(x, y, z, rot), l => { l.b(0xf5bd0c, 0, .95, 0, .5, .8, .35); l.b(0x1c49a8, 0, 1.12, .18, .3, .08, .02); l.b(0x55595f, 0, .28, 0, .1, .56, .1); }); }
export function cloture(lot, P, lat, a, b) { let q; for (let s = a; s < b; s += 3) { const p = P(lat, s); lot.t(0x8a7355, p[0], p[1] + .55, p[2], .06, 1.1, 6); if (q) for (const h of [.45, .9]) { const L = Math.hypot(p[0] - q[0], p[2] - q[2]); lot.b(0xb9b3a6, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + h, (p[2] + q[2]) / 2, .025, .025, L, Math.atan2(p[0] - q[0], p[2] - q[2])); } q = p; } }
export function pylone(lot, x, z) { lot.b(0x9aa3ac, x, 13, z, .5, 26, .5); for (const [y, l] of [[20, 9], [24, 6]]) lot.b(0x9aa3ac, x, y, z, l, .3, .3); }
export function eolienne(lot, x, z, a) { lot.mis(tube(8, .5), 0xf2f4f6, x, 22, z, 1, 44, 1); lot.s(0xf2f4f6, x, 44, z + .5, 1, 1, 1.6, 8); for (let i = 0; i < 3; i++) { const t = a + i * Math.PI * 2 / 3; lot.b(0xf2f4f6, x + Math.sin(t) * 9, 44 + Math.cos(t) * 9, z + 1.6, .7, 18, .2, 0, 0, -t); } }
export const balles = (lot, x, y, z) => { lot.t(0xd9b863, x, y + .7, z, .75, 1.3, 14, 1, 0, Math.PI / 2); };
/* Horizon : collines boisées ou sommets enneigés */
export function horizon(lot, k, al, cx = 0, neige = 0) {
  if (k === 'mont') for (let i = 0; i < 13; i++) { const x = cx - 250 + i * 42 + al() * 20, h = 60 + al() * 65, r = 45 + al() * 35, z = -235 - al() * 60; lot.mis(tube(6, 0), neige ? 0xc3ced9 : 0x76858f, x, h / 2 - 6, z, r, h, r, al() * 3, 0, 0, .05); lot.mis(tube(6, 0), 0xf6f9fc, x, h * .81 - 6, z, r * .385, h * .385, r * .385, 0, 0, 0, .02); }
  for (let i = 0; i < 16; i++) { const a = -Math.PI * (.02 + i / 15 * .96), R = 225 + al() * 50, h = 13 + al() * (k === 'ville' ? 8 : 18); lot.mis(bille(1), neige ? 0xdfe7ee : [0x7fa07a, 0x8aa97c, 0x6f9470, 0x93ad86][Math.floor(al() * 4)], cx + Math.cos(a) * R, -5, Math.sin(a) * R, 55 + al() * 30, h, 40, al() * 3, 0, 0, .05); }
}
/* Ciel en dégradé, nuages, étoiles */
export function ciel(S, o) {
  const g = new T.SphereGeometry(480, 24, 14), p = g.attributes.position, c = new Float32Array(p.count * 3), H = new T.Color(o.haut), B = new T.Color(o.bas), k = new T.Color(); for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, p.getY(i) / 480 * 1.9)); k.copy(B).lerp(H, Math.sqrt(t)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); const d = m(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false }), 0, 0, 0, S, false); d.renderOrder = -2;
  if (o.nuages) { const im = [], al = o.al, mn = new T.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: .82, depthWrite: false }); const pts = []; for (let i = 0; i < 9; i++) { const a = -Math.PI * (.08 + .84 * al()), R = 380, y = 75 + al() * 110; for (let j = 0; j < 6; j++) pts.push([Math.cos(a) * R + (j - 2.5) * 17 * Math.sin(-a), y + (al() - .3) * 7 - Math.abs(j - 2.5) * 2.4, Math.sin(a) * R, 15 + al() * 9]); }
    const M = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), mn, pts.length), q = new T.Object3D(); pts.forEach(([x, y, z, r], i) => { q.position.set(x, y, z); q.scale.set(r, r * .42, r * .5); q.updateMatrix(); M.setMatrixAt(i, q.matrix); }); M.renderOrder = -1; M.frustumCulled = false; S.add(M); }
  if (o.etoiles) { const al = o.al, q = []; for (let i = 0; i < 260; i++) { const a = al() * Math.PI * 2, e = .12 + al() * 1.2; q.push(Math.cos(a) * Math.cos(e) * 440, Math.sin(e) * 440, Math.sin(a) * Math.cos(e) * 440); } const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(q, 3)); S.add(new T.Points(s, new T.PointsMaterial({ color: 0xdfe8ff, size: 1.6, fog: false, sizeAttenuation: false }))); }
}
