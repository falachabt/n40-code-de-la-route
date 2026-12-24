// Modèles 3D de N40 : véhicules, piétons, animaux, panneaux, feux et matériel de chantier.
// Les couleurs « nommées » (COULEURS) servent aux questions ; le trafic d'ambiance prend les teintes neutres de TEINTES.
import * as T from '../vendor/three.module.min.js';
import { Lot, mv, compacter } from './lot.js';

export const COULEURS = {
  bleu: 0x1f56c8, rouge: 0xcf1a1f, jaune: 0xf5bd0c, vert: 0x157f45, gris: 0x858c95,
  noir: 0x24272d, blanc: 0xf2f3f5, orange: 0xee7412, violet: 0x7a3fc0
};
export const TEINTES = [0xd9dce0, 0x6f767f, 0x2b3440, 0xf1f2f4, 0x3b4048, 0xa79f92, 0x24272c, 0x8f9aa6, 0x6a5a50, 0x35495c, 0xc7c2b6, 0x4f6470];
const cache = new Map();
export function mat(c, o = {}) {
  const k = c + JSON.stringify(o);
  if (!cache.has(k)) cache.set(k, new T.MeshStandardMaterial({ color: c, roughness: .62, metalness: .05, ...o }));
  return cache.get(k);
}
const lum = c => new T.MeshBasicMaterial({ color: c, toneMapped: false });
const GEO = {};
const box = (w, h, d) => GEO[`b${w}_${h}_${d}`] ??= new T.BoxGeometry(w, h, d);
const cyl = (r1, r2, h, s = 16) => GEO[`c${r1}_${r2}_${h}_${s}`] ??= new T.CylinderGeometry(r1, r2, h, s);
const sph = (r, s = 16) => GEO[`s${r}_${s}`] ??= new T.SphereGeometry(r, s, s * .75 | 0);
export function m(geo, material, x = 0, y = 0, z = 0, parent, ombre = true) {
  const o = new T.Mesh(geo, material); o.position.set(x, y, z);
  o.castShadow = ombre; o.receiveShadow = ombre; parent?.add(o); return o;
}
// Profil latéral extrudé : l'avant du véhicule regarde vers -Z. « tire » resserre le haut, « nez » arrondit l'avant et l'arrière vus de dessus.
function profil(points, largeur, biseau = .06, tire = 0, y0 = .95, nez = 0, zn = 1.45) {
  const s = new T.Shape(); points.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: largeur - biseau * 2, bevelEnabled: true, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, -(largeur - biseau * 2) / 2); g.rotateY(Math.PI / 2); // x du profil -> -z (avant)
  if (tire || nez) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = Math.abs(p.getZ(i)); let k = 1; if (tire && y > y0) k -= tire * (y - y0); if (nez && z > zn) k -= nez * (z - zn) ** 2; p.setX(i, p.getX(i) * k); } g.computeVertexNormals(); }
  return g;
}
// Bas de caisse avec passages de roues.
const arche = (x, y, r) => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return [x - Math.cos(a) * -r, y + Math.sin(a) * r]; });
const G = k => (f => GEO[k] ??= f());
function roue(p, x, z, r = .33, l = .22) {
  const s = Math.sign(x) || 1, o = m(cyl(r, r, l, 22), mat(0x17181b, { roughness: .95 }), x, r, z, p); o.rotation.z = Math.PI / 2;
  const j = m(cyl(r * .64, r * .64, .02, 18), mat(0xb9bec5, { metalness: .4, roughness: .4 }), x + s * l / 2, r, z, p, false); j.rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, k = m(box(.012, r * .2, r * .34), mat(0x30343a), x + s * (l / 2 + .012), r + Math.cos(a) * r * .4, z + Math.sin(a) * r * .4, p, false); k.rotation.x = a; }
}
const VITRE = 0x26313d, vitre = () => mat(VITRE, { roughness: .12, metalness: .35 }), plastique = () => mat(0x2a2d32, { roughness: .8 });
const blinks = o => (o.userData.blinks ??= []);
function immat(p, y, z) { const a = Math.sign(z) * .012; m(box(.5, .11, .02), mat(0xfafafa), 0, y, z, p, false); for (const s of [-1, 1]) m(box(.045, .11, .022), mat(0x1c49a8), s * .228, y, z + a * .2, p, false); for (const x of [-.15, -.1, -.03, .02, .07, .13, .175]) m(box(.026, .055, .022), mat(0x202226), x, y, z + a * .2, p, false); }
// Feux : clignotants 'G','D' ou 'W' (détresse), stop, feux allumés
function feux(p, L, H, D, o, y = .68) {
  const l = L / 2 - .02;
  for (const s of [-1, 1]) {
    m(box(.4, .15, .08), o.phares ? lum(0xfffbe8) : mat(0xe4ecf4, { roughness: .12 }), s * (l - .24), y, -D / 2 + .02, p, false); m(box(.44, .19, .06), mat(0x33383f, { roughness: .3 }), s * (l - .24), y, -D / 2 + .04, p, false);
    m(box(.32, .2, .07), o.stop ? lum(0xff2015) : mat(0xa01217, { roughness: .25 }), s * (l - .21), y + .1, D / 2 - .01, p, false); m(box(.12, .06, .075), mat(0xe9e9ea), s * (l - .3), y + .03, D / 2 - .008, p, false);
    const actif = o.cl === 'W' || (o.cl === 'G' && s < 0) || (o.cl === 'D' && s > 0);
    for (const z of [-D / 2 + .05, D / 2 - .05]) {
      const b = m(box(.13, .13, .18), actif ? lum(0xff9d00) : mat(0xd5832a, { roughness: .3 }), s * (l - .01), y + (z > 0 ? .1 : 0), z, p, false);
      if (actif) { b.scale.setScalar(1.7); blinks(p).push(b); }
    }
    if (actif) { const b = m(box(.06, .06, .16), lum(0xff9d00), s * (l + .13), 1.03, -D / 2 + 1.35, p, false); blinks(p).push(b); }
  }
}
/* Trois silhouettes courantes : c compacte, b berline, s SUV. Longueurs réelles, de 4,05 à 4,65 m. */
const FORMES = {
  c: { L: 4.06, l: 1.77, r: [-1.24, 1.3], R: .32, toit: 1.49, haut: [[-2.0, .72], [-1.95, .97], [-1.25, 1.02], [.95, .97], [1.72, .84], [1.98, .67], [2.02, .4]], cab: [[-1.9, .97], [-1.66, 1.36], [-1.36, 1.43], [.02, 1.42], [.3, 1.35], [1.1, .95]], tete: [[-1.68, 1.37], [-1.42, 1.48], [-.55, 1.51], [.02, 1.47], [.32, 1.36], [.0, 1.41], [-1.34, 1.42]] },
  b: { L: 4.65, l: 1.82, r: [-1.4, 1.42], R: .33, toit: 1.46, haut: [[-2.3, .72], [-2.27, .97], [-1.35, 1.03], [.98, .97], [1.95, .84], [2.26, .66], [2.32, .4]], cab: [[-1.75, 1.0], [-1.12, 1.36], [-.8, 1.41], [.05, 1.4], [.32, 1.33], [1.15, .95]], tete: [[-1.2, 1.33], [-.86, 1.45], [-.3, 1.48], [.06, 1.45], [.34, 1.34], [.03, 1.39], [-.8, 1.4]] },
  s: { L: 4.42, l: 1.86, r: [-1.3, 1.38], R: .36, toit: 1.66, haut: [[-2.18, .8], [-2.14, 1.08], [-1.4, 1.13], [.98, 1.09], [1.85, .97], [2.14, .78], [2.2, .46]], cab: [[-2.02, 1.07], [-1.8, 1.5], [-1.5, 1.59], [.02, 1.58], [.3, 1.5], [1.12, 1.07]], tete: [[-1.84, 1.5], [-1.56, 1.65], [-.6, 1.68], [.02, 1.64], [.32, 1.51], [0, 1.57], [-1.48, 1.58]] }
};
export function voiture(c = 'bleu', o = {}) {
  const t = o.f ?? 'c', F = FORMES[t], g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .32, metalness: .12 }), bas = t === 's' ? .34 : .27, [ar, av] = F.r, ra = F.R + .07, D = F.L / 2;
  const corps = G('car' + t)(() => profil([[-D + .06, bas + .1], ...F.haut, [D - .02, bas + .06], [av + ra, bas], ...arche(av, F.R, ra).reverse().filter(p => p[1] >= bas), [av - ra, bas], [ar + ra, bas], ...arche(ar, F.R, ra).reverse().filter(p => p[1] >= bas), [ar - ra, bas]], F.l, .06, 0, 1, .32, D - .62));
  const cab = G('cab' + t)(() => profil(F.cab, F.l - .16, .05, .24, .95)), toit = G('toi' + t)(() => profil(F.tete, F.l - .2, .03, .24, .95));
  m(corps, col, 0, 0, 0, g); m(cab, vitre(), 0, 0, 0, g); m(toit, col, 0, 0, 0, g);
  m(box(F.l - .1, .34, F.L - .5), mat(0x1b1c1f, { roughness: 1 }), 0, bas + .24, 0, g, false);
  const e = t === 's' ? .1 : 0;
  for (const s of [-1, 1]) {
    const mo = m(box(.05, .47, .085), col, s * (F.l / 2 - .125), 1.2 + e, .28, g, false); mo.rotation.z = s * .2;                          // montant central
    m(box(.02, .5, .02), mat(0x22252a), s * (F.l / 2 + .002), .72 + e, .26, g, false); m(box(.02, .5, .02), mat(0x22252a), s * (F.l / 2 + .002), .72 + e, -.92, g, false);
    for (const z of [-.02, 1.02]) m(box(.03, .035, .17), mat(0xc8ccd1, { roughness: .3 }), s * (F.l / 2 + .006), .88 + e, z, g, false);       // poignées
    m(box(.03, .09, F.L * .5), plastique(), s * (F.l / 2), bas + .06, .02, g, false);
    m(box(.22, .14, .12), col, s * (F.l / 2 + .08), 1.02 + e, -.74, g, false); m(box(.17, .1, .02), mat(0x9fb2c2, { roughness: .1 }), s * (F.l / 2 + .08), 1.02 + e, -.67, g, false);
    roue(g, s * (F.l / 2 - .12), -av, F.R); roue(g, s * (F.l / 2 - .12), -ar, F.R);
  }
  if (t === 's') for (const s of [-1, 1]) m(box(.04, .05, 1.7), mat(0xb8bec5, { roughness: .4 }), s * .62, 1.72, .65, g, false);
  m(box(1.05, .16, .06), mat(0x15171a), 0, .56 + e, -D + .01, g, false); m(box(1.5, .14, .07), plastique(), 0, .36 + e, -D + .02, g, false); m(box(1.5, .16, .07), plastique(), 0, .4 + e, D - .01, g, false);
  immat(g, .47 + e, -D - .025); immat(g, .62 + e, D + .02);
  feux(g, F.l - .04, 0, F.L, o, .7 + e);
  if (o.A) plaque(g, 'A', -.55, .8, D + .035);
  if (o.taxi) m(box(.5, .16, .2), lum(0xffffff), 0, F.toit + .08, 0, g, false);
  if (o.police) { for (const s of [-1, 1]) { m(box(.02, .16, 2.9), mat(0x1c49a8), s * (F.l / 2 + .008), .82 + e, 0, g, false); m(box(.022, .05, 2.9), mat(0xcf1a1f), s * (F.l / 2 + .009), .7 + e, 0, g, false); } m(box(1.2, .02, .5), mat(0x1c49a8), 0, 1.0 + e, -1.35, g, false); }
  if (o.gyro) gyro(g, F.toit + .1, 0, 0x1b6bff, o.eteint);
  if (o.pilote) { gyro(g, F.toit + .1, .35, 0xff9d00); convoi(g, 1.5, .4, F.toit + .36, 0); }
  if (o.coffre) { m(box(.9, .34, 1.9), mat(0x30343b, { roughness: .4 }), 0, F.toit + .3, .35, g); for (const z of [-.2, .9]) m(box(1.2, .05, .06), mat(0x9ea5ad), 0, F.toit + .1, z, g, false); }
  if (o.planche) { for (const z of [-.3, .9]) m(box(1.25, .05, .06), mat(0x9ea5ad), 0, F.toit + .08, z, g, false); for (let i = 0; i < 3; i++) m(box(.2, .06, 4.4), mat([0xc79a5e, 0xb98a4e, 0xd2a86f][i]), -.25 + i * .24, F.toit + .15, 1.55, g); m(box(.62, .28, .03), mat(0xffffff), -.02, F.toit + .1, 3.78, g, false); for (const x of [-.2, 0, .2]) m(box(.09, .28, .035), mat(0xd8161b), x - .02, F.toit + .1, 3.78, g, false).rotation.z = .6; }
  if (o.porte) { const p = new T.Group(); p.position.set(-F.l / 2, 0, -.9); p.rotation.y = -1.05; m(box(.07, .62, 1.12), col, 0, .7, .56, p); m(box(.04, .4, .85), vitre(), 0, 1.2, .6, p, false); g.add(p); }
  if (o.cable) { m(cyl(.09, .09, .05, 12), mat(0x22252a), F.l / 2, .8, 1.35, g, false).rotation.z = Math.PI / 2; }
  g.userData.L = F.L; g.userData.l = F.l; return g;
}
function plaque(p, txt, x, y, z) {
  const c = toile(64, 64, k => { k.fillStyle = '#fff'; k.beginPath(); k.arc(32, 32, 31, 0, 7); k.fill(); k.fillStyle = '#d8161b'; k.font = '900 48px Overpass,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(txt, 32, 35); });
  if (!c) return; const o = m(new T.CircleGeometry(.12, 20), new T.MeshBasicMaterial({ map: c, transparent: true }), x, y, z, p, false); return o;
}
function gyro(p, y, z, teinte = 0x1b6bff, eteint = 0) {
  m(box(1.15, .05, .26), mat(0x30343b), 0, y - .09, z, p, false);
  for (const s of [-1, 1]) { const b = m(box(.42, .15, .24), eteint ? mat(0x27457f, { roughness: .3 }) : lum(teinte), s * .34, y, z, p, false); if (eteint) continue; blinks(p).push(b); if (s > 0) b.userData.phase = 1; }
}
// Panneau jaune des convois exceptionnels, visible de l'avant et de l'arrière
function convoi(p, l, h, y, z) {
  const t = toile(512, 128, k => { k.fillStyle = '#f5c518'; k.fillRect(0, 0, 512, 128); k.fillStyle = '#14161a'; k.font = '800 66px Overpass,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('CONVOI EXCEPTIONNEL', 256, 68, 480); }), f = t ? new T.MeshBasicMaterial({ map: t }) : mat(0xf5c518);
  m(box(l, h, .05), mat(0xf5c518), 0, y, z, p); for (const s of [-1, 1]) { const q = m(new T.PlaneGeometry(l * .98, h * .94), f, 0, y, z + s * .028, p, false); if (s < 0) q.rotation.y = Math.PI; }
}
export function utilitaire(c = 'blanc', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .36 }), r = .36;
  m(G('van1')(() => profil([[-2.7, .45], [-2.72, 2.36], [-2.6, 2.5], [1.2, 2.5], [1.42, 2.42], [2.2, 1.28], [2.66, 1.1], [2.76, .8], [2.76, .42], [1.75 + .44, .38], ...arche(1.75, r, .44).reverse().filter(p => p[1] > .38), [1.31, .38], [-1.2, .38], ...arche(-1.65, r, .44).reverse().filter(p => p[1] > .38), [-2.1, .38]], 1.98, .07, .06, 1.2, .2, 2.1)), col, 0, 0, 0, g);
  m(G('van2')(() => profil([[1.3, 2.32], [2.16, 1.3], [2.22, 1.34], [1.38, 2.4]], 1.7, .02)), vitre(), 0, .02, -.03, g, false);
  m(box(1.8, .3, 4.9), mat(0x1b1c1f), 0, .5, 0, g, false);
  for (const s of [-1, 1]) { const v = m(box(.03, .6, .95), vitre(), s * .965, 1.72, -1.15, g, false); v.rotation.z = s * .06; m(box(.17, .3, .14), plastique(), s * 1.1, 1.5, -1.75, g, false); m(box(.02, 1.75, .02), mat(0x55595f), s * .99, 1.35, -.62, g, false); m(box(.02, 1.75, .02), mat(0x55595f), s * .985, 1.35, .75, g, false); m(box(.025, .07, 3.2), plastique(), s * 1.0, .92, 0, g, false); roue(g, s * .88, -1.75, r); roue(g, s * .88, 1.65, r); }
  m(box(.02, 1.8, .02), mat(0x55595f), 0, 1.45, 2.79, g, false); for (const s of [-1, 1]) m(box(.66, .55, .03), vitre(), s * .44, 1.85, 2.79, g, false);
  m(box(1.2, .2, .05), mat(0x16181b), 0, .78, -2.83, g, false); m(box(1.8, .2, .08), plastique(), 0, .5, 2.79, g, false); m(box(1.8, .2, .08), plastique(), 0, .5, -2.83, g, false); immat(g, .56, -2.89); immat(g, .85, 2.81);
  feux(g, 2, 0, 5.62, o, .85);
  if (o.croix) { for (const s of [-1, 1]) { m(box(.02, .2, 4.4), mat(0xf5c400), s * 1.0, 1.0, .3, g, false); m(box(.02, .16, .7), mat(0x1c4fd6), s * .99, 1.75, 1.6, g, false); m(box(.02, .7, .16), mat(0x1c4fd6), s * .99, 1.75, 1.6, g, false); } m(box(1.7, .16, .03), mat(0xf5c400), 0, 1.25, 2.8, g, false); }
  if (o.gyro) gyro(g, 2.66, -1.0);
  if (o.colis) { m(box(.6, .45, .5), mat(0xb98a52), .2, .24, 3.4, g); m(box(.45, .35, .4), mat(0xc79a62), .15, .64, 3.4, g); }
  g.userData.L = 5.5; g.userData.l = 2; return g;
}
function cabine(g, col, z, h = 2.95) {
  m(G('tr1')(() => profil([[-1, .72], [-1, 2.95], [.7, 2.95], [.98, 1.8], [1.05, 1.2], [1.05, .72]], 2.36, .07)), col, 0, 0, z, g);
  if (h > 3) m(G('tr2')(() => profil([[-1, 2.9], [-1, 3.75], [-.5, 3.75], [.6, 2.95]], 2.2, .06)), col, 0, 0, z, g);
  const v = m(box(2.06, .84, .05), vitre(), 0, 2.3, z - .9, g, false); v.rotation.x = -.23;
  for (const s of [-1, 1]) { m(box(.03, .66, .8), vitre(), s * 1.19, 2.3, z - .2, g, false); m(box(.13, .6, .2), plastique(), s * 1.4, 2.25, z - .85, g, false); m(box(.3, .04, .06), plastique(), s * 1.27, 2.5, z - .85, g, false); m(box(.05, .9, .02), mat(0x55595f), s * 1.19, 1.5, z + .28, g, false); m(box(.35, .1, .5), plastique(), s * 1.05, .62, z + .2, g, false); }
  m(box(1.7, .55, .05), mat(0x16181b), 0, 1.45, z - 1.1, g, false); m(box(2.3, .36, .12), plastique(), 0, .72, z - 1.06, g, false); immat(g, .72, z - 1.13);
}
export function camion(c = 'vert', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .36 }), L = o.L ?? 6.2;
  cabine(g, col, -L / 2 - .05);
  if (o.benne) { // camion de collecte : benne grise, trémie et marchepied à l'arrière
    m(box(2.36, 2.3, L - 1.2), col, 0, 2.05, .35, g); m(G('ben')(() => profil([[-1, .9], [-1, 2.6], [-.3, 3.2], [.6, 3.2], [.6, .9]], 2.3, .05)), mat(0xe8ebee), 0, 0, .95 + L / 2 - .3, g); m(box(1.8, 1.1, .1), mat(0x1c1e21), 0, 1.6, .95 + L / 2 + .72, g, false); m(box(2.2, .08, .4), mat(0xf5bd0c), 0, .5, .95 + L / 2 + .9, g, false);
  } else if (o.convoi) { // plateau surbaissé, pièce plus large que le camion
    m(box(2.5, .22, L), mat(0x3a3f46), 0, 1.0, .95, g); const t = m(cyl(1.42, 1.42, L - .7, 28), mat(0xdfe3e8, { roughness: .45 }), 0, 2.55, 1.0, g); t.rotation.x = Math.PI / 2; for (const z of [-1.6, 1.8]) { m(box(3.5, .34, .4), mat(0x8a6a3e), 0, 1.28, 1 + z, g); const c = m(new T.TorusGeometry(1.46, .05, 6, 28), mat(0xd8161b), 0, 2.55, 1 + z, g, false); }
    convoi(g, 2.3, .42, 3.2, -L / 2 - .3); for (const s of [-1, 1]) { const b = m(cyl(.09, .1, .2, 12), lum(0xff9d00), s * 1.0, 3.52, -L / 2 - .3, g, false); blinks(g).push(b); if (s > 0) b.userData.phase = 1; }
  } else if (o.sel) { // engin de déneigement : trémie à sel, disque d'épandage, lame à l'avant
    m(G('tremie')(() => profil([[-1, 1.05], [-1.2, 2.7], [1.2, 2.7], [1, 1.05]], 2.2, .05)), col, 0, 0, .95, g).scale.z = L / 2.6; m(box(2.3, .1, L - .3), mat(0x33383f), 0, 2.72, .95, g); m(box(2.3, .5, .05), mat(0xffffff), 0, 1.25, .95 + L / 2 + .05, g, false); for (let i = 0; i < 6; i++) { const b = m(box(.19, .5, .055), mat(0xd8161b), -.96 + i * .385, 1.25, .95 + L / 2 + .05, g, false); b.rotation.z = 0; }
    m(cyl(.34, .34, .06, 18), mat(0x9ea5ad), 0, .48, .95 + L / 2 + .35, g); m(box(.3, .7, .3), mat(0x4a4f56), 0, .85, .95 + L / 2 + .3, g); const l = m(box(3.3, 1.05, .12), mat(0xf07a13), 0, .55, -L / 2 - 1.75, g); l.rotation.y = .3; for (const s of [-1, 1]) { const b = m(cyl(.11, .12, .24, 12), lum(0xff9d00), s * .95, 2.9, .95 + L / 2 - .25, g, false); blinks(g).push(b); if (s > 0) b.userData.phase = 1; }
  } else {
    m(box(2.46, 2.7, L), o.caisse ? mat(o.caisse, { roughness: .5 }) : col, 0, 2.28, .95, g); m(box(2.5, .1, L + .02), mat(0xd5d9de), 0, .96, .95, g, false); m(box(2.5, .1, L + .02), mat(0xd5d9de), 0, 3.6, .95, g, false);
    m(box(.03, 2.5, .03), mat(0x4a4f56), 0, 2.28, .95 + L / 2 + .01, g, false); for (const s of [-1, 1]) { m(box(.05, 2.4, .04), mat(0xaeb4bb), s * .55, 2.28, .95 + L / 2 + .02, g, false); for (let i = 0; i < 3; i++) m(box(.12, .05, .02), mat(0xd8161b), s * 1.12, 1.2 + i * .95, .95 + L / 2 + .015, g, false); }
  }
  m(box(2.1, .24, L + 1.6), mat(0x24272c), 0, .78, .2, g); m(box(2.2, .14, .12), mat(0x24272c), 0, .5, .95 + L / 2 - .1, g, false);
  for (const s of [-1, 1]) { roue(g, s * 1, -L / 2 + .1, .48, .3); roue(g, s * 1, L / 2 - .5, .48, .34); roue(g, s * 1, L / 2 - 1.45, .48, .34); m(box(.05, .5, L * .4), mat(0x9ea5ad), s * 1.15, .78, -.4, g, false); }
  if (o.disque !== 0) for (const [n, x] of [[0, -.85], [1, -.5]]) { m(cyl(.13, .13, .02, 20), mat(0xffffff), x, 1.18, .95 + L / 2 + .03, g, false).rotation.x = Math.PI / 2; m(cyl(.09, .09, .022, 6), mat(0x202226), x, 1.18, .95 + L / 2 + .032, g, false).rotation.x = Math.PI / 2; }
  const f = new T.Group(); g.add(f); feux(f, 2.4, 0, L + 2.05, o, 1.0); f.position.z = -.1; f.children.forEach(k => { if (k.position.z > 0) { k.position.z = (o.benne ? 1.7 : .95) + L / 2 + .12; if (k.position.y > 1.02) k.position.y -= .22; } });
  if (o.recul) for (const s of [-1, 1]) m(box(.2, .15, .07), lum(0xffffff), s * .55, .8, .95 + L / 2 + .1, g, false);
  immat(g, .68, .95 + L / 2 + .02);
  g.userData.blinks = f.userData.blinks; g.userData.L = L + 2.2; g.userData.l = 2.5; return g;
}
// Ensemble routier de 16,5 m, pour les autoroutes. Le milieu de l'ensemble est à l'origine.
export function semi(c = 0x35506e, o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .36 }), B = mat(o.bache ?? 0xeceef0, { roughness: .6 });
  cabine(g, col, -7.1, 4); m(box(2.5, 2.75, 13.2), B, 0, 2.55, 1.6, g); m(box(2.54, .12, 13.24), mat(0x9ea5ad), 0, 1.16, 1.6, g, false); m(box(1, .2, 14.6), mat(0x24272c), 0, .95, .4, g);
  for (let i = 0; i < 11; i++) for (const s of [-1, 1]) m(box(.02, 2.5, .05), mat(0xc4c9cf), s * 1.256, 2.55, -4.4 + i * 1.2, g, false);
  for (const s of [-1, 1]) { for (const z of [-6.9, -3.6, 4.6, 5.9, 7.2]) roue(g, s * 1.02, z, .5, .34); m(box(.04, .45, 5.2), mat(0x9ea5ad), s * 1.2, .8, .7, g, false); m(box(.05, 2.6, .05), mat(0x8c939b), s * .5, 2.55, 8.23, g, false); }
  m(box(2.4, .16, .1), mat(0xd8161b), 0, .55, 8.15, g, false); const f = new T.Group(); f.position.z = -.05; g.add(f); feux(f, 2.4, 0, 16.5, o, .95); immat(g, .75, 8.24); g.userData.blinks = f.userData.blinks;
  g.userData.L = 16.5; g.userData.l = 2.55; return g;
}
export function bus(c = 'blanc', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .36 }), L = 11.2, bande = mat(0x1c74b8, { roughness: .4 });
  m(G('bus')(() => profil([[-5.6, .42], [-5.6, 2.95], [-5.45, 3.1], [5.35, 3.1], [5.55, 2.9], [5.6, 1.2], [5.6, .42]], 2.52, .07, 0, 1, .02, 5)), col, 0, 0, 0, g);
  for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) m(box(.03, .98, 1.36), vitre(), s * 1.262, 2.18, 4.35 - i * 1.44, g, false); m(box(.028, .3, L - .3), bande, s * 1.262, 1.32, 0, g, false); m(box(.2, .5, .16), plastique(), s * 1.42, 2.3, -5.45, g, false); }
  for (const z of [-4.55, -.1, 3.5]) { m(box(.04, 2.05, 1.12), mat(0x3b434d), 1.27, 1.55, z, g, false); for (const q of [-.27, .27]) m(box(.045, 1.75, .44), vitre(), 1.275, 1.62, z + q, g, false); }
  m(box(2.25, 1.35, .05), vitre(), 0, 1.98, -5.69, g, false); m(box(1.9, .3, .05), mat(0x15171a), 0, 2.84, -5.68, g, false); for (let i = 0; i < 9; i++) m(box(.09, .13, .055), lum(0xffa21a), -.62 + i * .155, 2.84, -5.69, g, false);
  m(box(2.0, .85, .05), vitre(), 0, 2.3, 5.69, g, false); m(box(2.3, .3, .05), bande, 0, 1.32, 5.69, g, false); for (let i = 0; i < 2; i++) m(box(.09, .13, .055), lum(0xffa21a), -.08 + i * .155, 2.9, 5.7, g, false);
  m(box(2.4, .3, L - .3), mat(0x24272c), 0, .42, 0, g, false); m(box(1.1, .3, .05), mat(0x15171a), 0, 2.9, 5.68, g, false); immat(g, .55, -5.72); immat(g, .75, 5.72); m(box(1.6, .2, 3), mat(0xd5d9de), 0, 3.2, 1, g);
  for (const s of [-1, 1]) { roue(g, s * 1.12, -2.9, .48, .3); roue(g, s * 1.12, 2.75, .48, .3); }
  feux(g, 2.5, 0, L + .28, o, .85); g.userData.L = L; g.userData.l = 2.55; return g;
}
export function tram(c = 'vert') {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .35 }), bl = mat(0xeef0f2, { roughness: .35 }), L = 24;
  for (const z of [-8, 0, 8]) { m(box(2.4, 2.75, 7.6), bl, 0, 1.75, z, g); m(box(2.43, .75, 7.62), col, 0, .82, z, g, false); m(box(2.43, .3, 7.62), col, 0, 2.95, z, g, false); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) m(box(.04, 1.15, 1.25), vitre(), s * 1.21, 2.05, z - 2.8 + i * 1.4, g, false); }
  for (const z of [-4, 4]) m(box(2.1, 2.5, .5), mat(0x2b2f35), 0, 1.75, z, g, false);
  for (const s of [-1, 1]) { m(box(2.1, 1.5, .08), vitre(), 0, 2.15, s * 11.82, g, false); m(box(2.2, .5, .1), col, 0, .75, s * 11.83, g, false); m(box(1.2, .2, .1), mat(0x15171a), 0, 2.98, s * 11.83, g, false); for (const x of [-1, 1]) m(sph(.13), s < 0 ? lum(0xfffbe8) : lum(0xd8150f), x * .85, .95, s * 11.86, g, false); }
  m(box(2.0, .3, L - .6), mat(0x24272c), 0, .28, 0, g); m(box(1.4, .25, 4), mat(0xc4c9cf), 0, 3.25, 0, g); for (const s of [-1, 1]) { const b = m(box(.05, 1.3, .05), mat(0x33383f), 0, 3.95, s * .45, g, false); b.rotation.x = s * .75; } m(box(1.6, .05, .1), mat(0x33383f), 0, 4.45, 0, g, false);
  g.userData.L = L; g.userData.l = 2.5; return g;
}
export function tracteur(c = 'vert', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .4 }), J = mat(0xf0c01c);
  m(G('trac')(() => profil([[.1, .85], [.1, 1.62], [1.5, 1.52], [1.85, 1.35], [1.9, .9]], .88, .06)), col, 0, 0, 0, g); m(box(.8, .5, 2.4), mat(0x24272c), 0, .78, -.4, g); m(box(.7, .45, .05), mat(0x16181b), 0, 1.22, -1.93, g, false);
  m(box(1.3, 1.2, 1.3), vitre(), 0, 2.05, .62, g); m(box(1.42, .12, 1.46), col, 0, 2.72, .6, g); for (const x of [-1, 1]) for (const z of [-.05, 1.28]) m(box(.08, 1.25, .08), mat(0x2b2f35), x * .64, 2.05, z, g, false);
  for (const s of [-1, 1]) { roue(g, s * .98, .85, .82, .46); m(cyl(.46, .46, .03, 18), J, s * 1.22, .82, .85, g, false).rotation.z = Math.PI / 2; roue(g, s * .8, -1.45, .5, .32); m(cyl(.28, .28, .03, 16), J, s * .97, .5, -1.45, g, false).rotation.z = Math.PI / 2; m(box(.5, .1, 1.3), col, s * .98, 1.72, .85, g); m(box(.16, .12, .05), mat(0xe4ecf4), s * .28, 1.42, -1.92, g, false); m(box(.2, .12, .05), mat(0xa01217), s * .95, 1.6, 1.52, g, false); }
  m(cyl(.05, .05, 1.1), mat(0x2b2f35), .35, 2.05, -.9, g); m(box(.5, .4, .3), mat(0x24272c), 0, .75, 1.75, g); immat(g, 1.0, 1.92);
  const b = m(cyl(.09, .09, .16), lum(0xff9d00), -.45, 2.88, .6, g, false); blinks(g).push(b); m(cyl(.1, .1, .05), mat(0x2b2f35), -.45, 2.78, .6, g, false);
  g.userData.L = 4; g.userData.l = 2.4; return g;
}
/* ---- Personnes. Chaque membre est articulé : le piéton d'ambiance marche vraiment. ---- */
const PEAUX = [0xf0c3a0, 0xe0a982, 0xb77a52, 0x7d4e33, 0xf3cdb0], CHEVEUX = [0x2a1e18, 0x5a3b23, 0x8d6236, 0x1a1615, 0xb8b2aa, 0xc79a55], BAS = [0x33415c, 0x2c2f36, 0x5a5348, 0x44546a, 0x6b6459, 0x23262c];
const membre = (g, x, y, z, f) => { const p = new T.Group(); p.position.set(x, y, z); const l = new Lot(); f(l); p.add(l.maille(mv.mat)); g.add(p); return p; };
export function pieton(c = 'orange', o = {}) {
  const g = new T.Group(), k = o.n ?? 0, col = COULEURS[c] ?? c, peau = o.peau ?? PEAUX[k % 5], chev = CHEVEUX[(k * 3 + (o.age ? 4 : 0)) % 6], bas = o.bas ?? BAS[(k * 5 + 1) % 6], robe = o.robe ?? (k % 4 === 2), long = o.long ?? (k % 2 === 1), noir = 0x22201f;
  const tronc = new Lot();
  tronc.mis(G('buste')(() => new T.CylinderGeometry(.205, .165, .56, 14)), col, 0, 1.19, 0, 1.05, 1, .72); tronc.s(col, 0, 1.44, 0, .215, .1, .145, 14); tronc.t(peau, 0, 1.52, 0, .055, .12, 8); tronc.s(peau, 0, 1.655, -.005, .098, .125, .11, 14); tronc.b(peau, 0, 1.645, -.115, .025, .035, .03);
  for (const s of [-1, 1]) { tronc.s(0x1c1a19, s * .037, 1.67, -.1, .012, .012, .012, 6); tronc.s(peau, s * .097, 1.65, .005, .016, .03, .02, 6); }
  tronc.s(chev, 0, 1.71, .022, .107, .088, .112, 14); if (long) { tronc.s(chev, 0, 1.6, .07, .1, .14, .055, 10); } if (o.age) tronc.b(0x8d8f93, 0, 1.0, 0, .01, .01, .01);
  if (o.casquette) { tronc.s(0x1c2f57, 0, 1.745, 0, .115, .07, .12, 12); tronc.b(0x15171a, 0, 1.735, -.13, .17, .015, .11); }
  if (o.casqueCh) { tronc.s(0xf5f5f2, 0, 1.73, 0, .13, .1, .14, 12); tronc.b(0xf5f5f2, 0, 1.71, -.14, .2, .015, .08); }
  tronc.mis(G('bassin')(() => new T.CylinderGeometry(.165, .18, .2, 14)), robe ? col : bas, 0, .93, 0, 1, 1, .78); if (robe) tronc.mis(G('jupe')(() => new T.CylinderGeometry(.17, .25, .42, 14)), col, 0, .74, 0, 1, 1, .85);
  if (o.gilet) { tronc.mis(G('gil')(() => new T.CylinderGeometry(.222, .19, .52, 14)), o.gilet, 0, 1.2, 0, 1.05, 1, .76); tronc.mis(G('gil2')(() => new T.CylinderGeometry(.223, .22, .05, 14)), 0xe9edf0, 0, 1.1, 0, 1.03, 1, .77); tronc.mis(G('gil2')(() => new T.CylinderGeometry(.223, .22, .05, 14)), 0xe9edf0, 0, 1.24, 0, 1.04, 1, .78); }
  if (o.sac ?? (k % 3 === 0 && !o.gilet)) { tronc.b([0x6b3f28, 0x2f4a6b, 0x7a2f3a][k % 3], 0, 1.2, .2, .28, .4, .14); }
  g.add(tronc.maille(mv.mat));
  const J = [], B = [], a = o.arret ? .04 : .5;
  for (const s of [-1, 1]) {
    const h = membre(g, s * .088, .9, 0, l => { l.mis(G('cuisse')(() => new T.CylinderGeometry(.086, .066, .43, 10)), robe ? peau : bas, 0, -.215, 0); }), t = membre(h, 0, -.43, 0, l => { l.mis(G('mollet')(() => new T.CylinderGeometry(.064, .046, .42, 10)), robe ? peau : bas, 0, -.2, 0); l.b(noir, 0, -.435, -.045, .085, .07, .25); });
    h.rotation.x = s * a; t.rotation.x = o.arret ? 0 : s > 0 ? -.12 : -.5; if (!o.arret) h.rotation.x = s > 0 ? .5 : -.12; if (o.vite) { h.rotation.x = s > 0 ? 1.05 : -.55; t.rotation.x = s > 0 ? -.75 : -.95; } J.push([h, t]);
    const e = membre(g, s * .235, 1.42, 0, l => { l.mis(G('bras')(() => new T.CylinderGeometry(.055, .045, .3, 10)), col, 0, -.14, 0); }), v = membre(e, 0, -.28, 0, l => { l.mis(G('av')(() => new T.CylinderGeometry(.044, .036, .26, 10)), o.court ? peau : col, 0, -.12, 0); l.s(o.gants ? 0xffffff : peau, 0, -.28, 0, o.gants ? .055 : .042, o.gants ? .07 : .055, .042, 8); });
    e.rotation.x = -s * a * .7; e.rotation.z = s * .09; v.rotation.x = .3; if (o.vite) { e.rotation.x = -s * .95; v.rotation.x = 1.35; } B.push([e, v]);
  }
  const outil = new Lot();
  if (o.tel) { B[1][0].rotation.x = .75; B[1][1].rotation.x = 1.55; outil.b(0x111317, .19, 1.36, -.36, .075, .15, .015, 0, -.5); }
  if (o.canne) { B[1][0].rotation.x = .45; B[1][1].rotation.x = .6; outil.mis(G('can')(() => new T.CylinderGeometry(.013, .013, 1.15, 8)), 0xffffff, .26, .56, -.62, 1, 1, 1, 0, .72); outil.b(0x1c1a19, 0, 1.675, -.108, .15, .045, .02); }
  if (o.baton) { B[1][0].rotation.x = .3; outil.mis(G('can')(() => new T.CylinderGeometry(.013, .013, 1.15, 8)), 0x6b4a2c, .3, .45, -.3, 1.4, .8, 1.4); }
  if (o.valise) { outil.b(0x7b2f2f, .42, .42, .1, .22, .55, .38); }
  if (o.poussette) { for (const [e, v] of B) { e.rotation.x = .75; v.rotation.x = .45; } outil.b(0x3a4c7a, 0, .72, -.95, .42, .34, .62); outil.mis(G('capo')(() => new T.SphereGeometry(.26, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)), 0x2c3a60, 0, .88, -.8, .85, 1.1, 1.1); outil.b(0x33383f, 0, 1.02, -.5, .44, .03, .03); for (const s of [-1, 1]) { outil.b(0x33383f, s * .2, .8, -.62, .025, .5, .025, 0, -.6); for (const z of [-1.18, -.68]) outil.t(0x191b1f, s * .22, .13, z, .13, .05, 14, 1, 0, Math.PI / 2); } }
  if (o.ballon) outil.s(0xd8161b, .1, .13, -.5, .13);
  if (!outil.vide()) g.add(outil.maille(mv.mat));
  // Agent qui règle la circulation : A arrête (bras à l'horizontale), P fait signe de passer.
  if (o.agent === 'A') for (const [i, s] of [[0, -1], [1, 1]]) { B[i][0].rotation.set(0, 0, s * 1.52); B[i][1].rotation.set(0, 0, 0); }
  if (o.agent === 'P') { B[0][0].rotation.set(.1, 0, -.12); B[1][0].rotation.set(1.15, 0, .5); B[1][1].rotation.set(1.35, 0, 0); }
  if (o.bras === 'G') { B[0][0].rotation.set(0, 0, -1.5); B[0][1].rotation.set(0, 0, 0); }
  if (o.main) { B[1][0].rotation.set(2.6, 0, .1); B[1][1].rotation.set(.2, 0, 0); }
  if (o.enfant) g.scale.setScalar(o.enfant === 2 ? .74 : .66);
  if (!o.arret && !o.tel && !o.canne && !o.poussette) g.userData.marche = { J, B }; else if (!o.arret) g.userData.marche = { J, B: [] };
  g.userData.L = .6; g.userData.l = .6; return g;
}
// Fait avancer les membres d'un piéton, t en radians.
export function marcher(g, t) { const u = g.userData.marche; if (!u) return; const s = Math.sin(t); u.J.forEach(([h, k], i) => { const q = i ? s : -s, d = i ? Math.cos(t) : -Math.cos(t); h.rotation.x = q * .48 + .06; k.rotation.x = -Math.max(0, d) * .75 - .08; }); u.B.forEach(([e], i) => { e.rotation.x = (i ? -s : s) * .4; }); }

function cavalier(g, c, y, z, casque, pench = .25, moto = 0) {
  const col = mat(COULEURS[c] ?? c, { roughness: .8 }), pant = mat(moto ? 0x23262c : 0x2c3340, { roughness: .9 });
  const t = m(G('cav')(() => new T.CylinderGeometry(.2, .165, .6, 12)), col, 0, y + .33, z - .02, g); t.rotation.x = -pench; t.scale.z = .75; m(sph(.21), col, 0, y + .6, z - .14, g).scale.set(1.02, .5, .75);
  m(sph(.105), mat(PEAUX[1]), 0, y + .84, z - .22, g).scale.set(.95, 1.15, 1); if (casque) { const h = m(sph(moto ? .15 : .135), mat(casque, { roughness: .25 }), 0, y + (moto ? .86 : .92), z - .2, g); h.scale.set(1, moto ? 1.05 : .78, 1.18); if (moto) m(box(.2, .1, .05), vitre(), 0, y + .87, z - .36, g, false); }
  else m(sph(.112), mat(0x2a1e18), 0, y + .89, z - .19, g);
  for (const s of [-1, 1]) { const b = m(cyl(.05, .042, .6, 10), col, s * .24, y + .4, z - .38, g); b.rotation.x = 1.0; b.rotation.z = s * .08; m(sph(.045), mat(moto ? 0x23262c : PEAUX[1]), s * .26, y + .23, z - .62, g, false); const u = s > 0 ? .1 : -.06, j = m(cyl(.08, .06, .48, 10), pant, s * .12, y - .05 - u * .3, z - .2, g); j.rotation.x = 1.0; const k = m(cyl(.058, .045, .46, 10), pant, s * .13, y - .38 - u, z - .33, g); k.rotation.x = -.15; m(box(.09, .07, .24), mat(0x1c1a19), s * .13, y - .62 - u, z - .33, g, false); }
}
function deuxRoues(g, r, emp, l) { for (const z of [-emp / 2, emp / 2]) { const o = m(G(`t${r}_${l}`)(() => new T.TorusGeometry(r, l, 8, 28)), mat(0x191b1f, { roughness: .9 }), 0, r + l, z, g); o.rotation.y = Math.PI / 2; if (l > .05) { const j = m(cyl(r * .72, r * .72, .05, 18), mat(0x9ea5ad, { roughness: .4 }), 0, r + l, z, g, false); j.rotation.z = Math.PI / 2; } else for (let i = 0; i < 4; i++) { const b = m(box(.008, r * 2, .01), mat(0xc4c9cf), 0, r + l, z, g, false); b.rotation.x = i * Math.PI / 4; } } }
export function moto(c = 'noir', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .25 });
  deuxRoues(g, .25, 1.42, .075); m(G('mo')(() => profil([[-.05, .72], [-.08, .92], [.25, 1.02], [.58, .94], [.68, .78], [.4, .66]], .34, .05)), col, 0, 0, 0, g); m(box(.26, .1, .72), mat(0x1c1e21), 0, .84, .42, g); m(G('mo2')(() => profil([[-1.0, .86], [-.95, .98], [-.4, .9], [-.35, .76]], .22, .03)), col, 0, 0, 0, g);
  m(box(.32, .36, .52), mat(0x4a4f56, { roughness: .4 }), 0, .47, -.02, g); m(cyl(.05, .06, .8, 10), mat(0xb9bec5, { roughness: .3 }), .2, .42, .55, g).rotation.x = 1.45; for (const s of [-1, 1]) { const f = m(cyl(.028, .028, .72, 8), mat(0xb9bec5, { roughness: .3 }), s * .1, .66, -.62, g); f.rotation.x = .38; m(box(.12, .08, .03), mat(0x23262c), s * .34, 1.2, -.44, g, false); }
  m(box(.7, .04, .04), mat(0x23262c), 0, 1.06, -.46, g); m(sph(.11), o.phares === false ? mat(0xe9edf2) : lum(0xfffbe8), 0, .9, -.7, g, false); m(box(.3, .24, .06), vitre(), 0, 1.13, -.62, g, false).rotation.x = .5;
  m(box(.2, .08, .05), o.stop ? lum(0xff2015) : mat(0xa01217), 0, .9, .98, g, false); m(box(.2, .15, .02), mat(0xffffff), 0, .7, 1.02, g, false);
  if (o.cl) { const s = o.cl === 'G' ? -1 : 1; for (const z of [-.62, .85]) { const b = m(sph(.08), lum(0xff9d00), s * .26, .92, z, g, false); blinks(g).push(b); } }
  cavalier(g, o.tenue ?? 'noir', .94, .25, o.casque ?? 0xd8161b, .3, 1);
  g.userData.L = 2.1; g.userData.l = .8; return g;
}
export function velo(c = 'vert', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .35 });
  deuxRoues(g, .32, 1.06, .02);
  const t = (x1, y1, x2, y2, r = .02) => { const L = Math.hypot(x2 - x1, y2 - y1), k = m(cyl(r, r, 1, 8), col, 0, (y1 + y2) / 2, (x1 + x2) / 2, g); k.scale.y = L; k.rotation.x = Math.atan2(x2 - x1, y2 - y1); };
  t(.53, .34, .22, .86); t(.22, .84, -.36, .84, .024); t(.05, .32, .24, .92); t(.05, .32, -.36, .8, .026); t(.53, .34, .05, .32); t(-.53, .34, -.36, .98);
  m(box(.52, .028, .028), mat(0x23262c), 0, 1.02, -.42, g); m(box(.15, .05, .26), mat(0x23262c), 0, .95, .24, g); m(cyl(.09, .09, .02, 16), mat(0x4a4f56), .05, .32, .05, g, false).rotation.z = Math.PI / 2;
  m(box(.05, .05, .04), mat(0xd8161b), 0, .82, .38, g, false); m(box(.05, .05, .04), mat(0xffffff), 0, .95, -.5, g, false);
  cavalier(g, o.tenue ?? c, .97, .2, o.casque ?? 0xf2f3f5, .42);
  if (o.gilet) { const k = m(cyl(.21, .18, .5, 12), mat(0xd9f03a), 0, 1.32, .17, g); k.rotation.x = -.42; k.scale.z = .8; }
  if (o.bras) { const s = o.bras === 'G' ? -1 : 1, b = m(cyl(.05, .045, .62, 10), mat(COULEURS[o.tenue ?? c] ?? c), s * .5, 1.55, .04, g); b.rotation.z = Math.PI / 2; m(sph(.055), mat(PEAUX[1]), s * .85, 1.55, .04, g); }
  if (o.remorque) { // remorque d'enfant : toile, arceaux, fanion, deux roues
    const r = new T.Group(); r.position.set(0, 0, 1.75); g.add(r); m(G('rev')(() => profil([[-.42, .28], [-.3, .92], [.2, 1.0], [.45, .62], [.45, .28]], .72, .05)), mat(0xf0a81c, { roughness: .75 }), 0, 0, 0, r); m(box(.6, .34, .03), mat(0x23262c, { roughness: .4 }), 0, .68, .42, r, false).rotation.x = -.45; m(box(.74, .05, .9), mat(0x23262c), 0, .28, 0, r, false);
    for (const s of [-1, 1]) { const o2 = m(G('trev')(() => new T.TorusGeometry(.24, .022, 8, 26)), mat(0x191b1f), s * .44, .26, .06, r); o2.rotation.y = Math.PI / 2; m(box(.03, .07, .1), mat(0xd8161b), s * .3, .42, .47, r, false); }
    m(cyl(.018, .018, 1.0, 6), mat(0x9ea5ad), .16, .42, -.75, r).rotation.x = Math.PI / 2 - .1; m(cyl(.01, .01, 1.0, 6), mat(0xf2f3f5), -.34, 1.15, .36, r); m(box(.02, .2, .28), mat(0xff5a1a), -.34, 1.55, .5, r, false);
  }
  g.userData.L = 1.8; g.userData.l = .7; return g;
}
// Personne en fauteuil roulant, assise, regard vers -z
export function fauteuil(c = 'orange', o = {}) {
  const g = new T.Group(), N = mat(0x23262c), A = mat(0x9ea5ad, { roughness: .35 }), h = pieton(c, { arret: 1, sac: false, robe: false, long: false, n: 3, ...o }); h.position.set(0, -.36, .02); const [J, B] = [h.children.slice(1).filter((_, i) => i % 2 === 0), h.children.slice(1).filter((_, i) => i % 2)];
  J.forEach(q => { q.rotation.x = 1.5; if (q.children[1]) q.children[1].rotation.x = -1.35; }); B.forEach((q, i) => { q.rotation.set(-.15, 0, (i ? 1 : -1) * .28); if (q.children[1]) q.children[1].rotation.x = .55; }); g.add(h);
  m(box(.46, .06, .46), N, 0, .5, 0, g); m(box(.46, .5, .05), N, 0, .82, .25, g); for (const s of [-1, 1]) { const r = m(G('tfa')(() => new T.TorusGeometry(.3, .02, 8, 30)), mat(0x191b1f), s * .3, .32, .1, g); r.rotation.y = Math.PI / 2; const k = m(G('tfb')(() => new T.TorusGeometry(.26, .009, 6, 30)), A, s * .33, .32, .1, g, false); k.rotation.y = Math.PI / 2; for (let i = 0; i < 6; i++) m(box(.006, .56, .008), A, s * .3, .32, .1, g, false).rotation.x = i * Math.PI / 6; m(cyl(.075, .075, .04, 14), mat(0x191b1f), s * .22, .08, -.38, g).rotation.z = Math.PI / 2; m(box(.03, .03, .42), A, s * .24, .72, 0, g); m(box(.03, .03, .16), N, s * .22, 1.05, .32, g); m(box(.03, .42, .03), A, s * .23, .3, -.24, g); m(box(.13, .02, .18), N, s * .1, .14, -.46, g); }
  g.userData.L = 1.1; g.userData.l = .7; return g;
}
export function trottinette(c = 'violet', o = {}) {
  const g = new T.Group(); m(box(.17, .06, .9), mat(0x23262c), 0, .16, 0, g);
  for (const z of [-.5, .48]) { const r = m(cyl(.11, .11, .05, 16), mat(0x191b1f), 0, .11, z, g); r.rotation.z = Math.PI / 2; }
  const p = m(cyl(.022, .022, 1.05, 8), mat(0x555b64), 0, .66, -.48, g); p.rotation.x = .08; m(box(.48, .035, .035), mat(0x23262c), 0, 1.17, -.44, g); m(sph(.04), lum(0xfffbe8), 0, 1.08, -.48, g, false);
  const h = pieton(c, { arret: true, sac: false, robe: false, n: 3 }); h.position.set(0, .18, .05); for (const [e, v] of [[h.children[2]], [h.children[4]]]) if (e) { e.rotation.x = .62; } g.add(h); if (o.casque !== false) { const k = m(sph(.13), mat(0xf2f3f5, { roughness: .3 }), 0, 1.93, .06, g); k.scale.set(1, .75, 1.1); }
  g.userData.L = 1.2; g.userData.l = .6; return g;
}
export function remorque(kind = 'caravane', c = 'blanc') {
  const g = new T.Group();
  if (kind === 'caravane') { m(G('crv')(() => profil([[-2.1, .55], [-2.15, 2.2], [-1.9, 2.5], [1.7, 2.5], [2.05, 1.9], [2.0, .55]], 2.1, .08)), mat(0xf2f2ef, { roughness: .4 }), 0, 0, 0, g); m(box(1.3, .65, .04), vitre(), 0, 1.75, 2.17, g, false); m(box(2.13, .16, 4.05), mat(0x2f6fb0), 0, 1.0, 0, g, false); for (const s of [-1, 1]) m(box(.03, .55, 1.0), vitre(), s * 1.06, 1.75, -.6, g, false); m(box(.03, 1.65, .65), mat(0xdcdedf), 1.065, 1.45, .9, g, false); }
  else { m(box(1.5, .5, 2.2), mat(0x9aa1aa, { roughness: .45 }), 0, .85, 0, g); m(box(1.36, .06, 2.06), mat(0x4d7a3a), 0, 1.12, 0, g, false); m(box(1.0, .35, 1.2), mat(0x8a6a3e), 0, 1.25, .2, g); }
  const zd = kind === 'caravane' ? 2.19 : 1.12; for (const s of [-1, 1]) { roue(g, s * .92, .2, .32); m(box(.3, .15, .05), mat(0xa01217), s * .7, .72, zd, g, false); m(box(.13, .13, .05), mat(0xd8161b), s * .42, .72, zd, g, false); }
  immat(g, .72, zd + .01); m(box(.08, .08, 1.2), mat(0x2b2f35), 0, .5, kind === 'caravane' ? -2.6 : -1.6, g); return g;
}
export function animal(k = 'chevreuil', o = {}) {
  const g = new T.Group(), gros = k !== 'chevreuil', c = mat(k === 'vache' ? 0xf0ece4 : k === 'cheval' ? 0x6b3f24 : 0xa0683a, { roughness: .95 }), f = mat(k === 'cheval' ? 0x1f1613 : k === 'vache' ? 0x7a4327 : 0x5f3b20, { roughness: 1 }), e = gros ? 1.12 : .72, fin = k === 'chevreuil' ? .72 : 1;
  const b = m(G('ani')(() => { const q = new T.SphereGeometry(1, 16, 12); return q; }), c, 0, 1.12, 0, g); b.scale.set(.3 * fin, .34 * fin, .82); m(sph(.31 * fin), c, 0, 1.16, -.52, g).scale.set(.95, 1.05, 1); m(sph(.33 * fin), c, 0, 1.18, .48, g).scale.set(.95, 1, 1);
  [[-1, -.5], [1, -.5], [-1, .55], [1, .55]].forEach(([s, z], i) => { const j = m(cyl(.09 * fin, .055 * fin, .5, 8), c, s * .16, .76, z, g), p = m(cyl(.05 * fin, .04 * fin, .5, 8), k === 'vache' ? c : f, s * .16, .28, z + (i % 3 ? .05 : -.08), g); j.rotation.x = i % 3 ? -.1 : .15; p.rotation.x = i % 3 ? 0 : -.1; m(box(.09, .07, .12), mat(0x1c1a19), s * .16, .035, z - .02, g, false); });
  const n = m(cyl(.13 * fin, .21 * fin, k === 'vache' ? .5 : .78, 10), c, 0, k === 'vache' ? 1.42 : 1.6, -.84, g); n.rotation.x = -.62; const ty = k === 'vache' ? 1.6 : 1.95, tz = k === 'vache' ? -1.18 : -1.16;
  const te = m(sph(.15), c, 0, ty, tz, g); te.scale.set(.85 * fin, .95, 1.75); te.rotation.x = .5; m(sph(.085), k === 'vache' ? mat(0xd9a596) : f, 0, ty - .15, tz - .2, g, false); for (const s of [-1, 1]) { const q = m(sph(.07), c, s * .15 * fin, ty + .12, tz + .1, g, false); q.scale.set(k === 'chevreuil' ? .6 : 1, k === 'vache' ? .5 : 1.4, .4); m(sph(.022, 8), mat(0x111111), s * .11 * fin, ty + .03, tz - .08, g, false); }
  if (k === 'chevreuil') { for (const s of [-1, 1]) { m(cyl(.012, .018, .26, 6), f, s * .06, ty + .27, tz + .06, g); const q = m(cyl(.01, .012, .1, 6), f, s * .06, ty + .3, tz, g); q.rotation.x = -.9; } m(sph(.1), mat(0xf5efe4), 0, 1.22, .84, g, false); }
  if (k === 'vache') { for (const [x, y, z, r] of [[.36, 1.24, .15, .36], [-.36, 1.2, .3, .36], [-.32, 1.24, -.45, .28], [.32, 1.2, -.5, .26], [.3, 1.2, .72, .24], [0, 1.42, .1, .3]]) m(sph(r), f, x * .55, y, z, g, false).scale.set(.75, .85, 1.1); for (const s of [-1, 1]) m(cyl(.012, .025, .16, 6), mat(0xd8cdb8), s * .1, ty + .2, tz + .08, g).rotation.z = -s * .8; m(sph(.13), mat(0xe0a89a), 0, .82, .45, g); m(cyl(.018, .018, .7, 6), c, 0, .95, .9, g).rotation.x = -.12; }
  if (k === 'cheval') { for (let i = 0; i < 6; i++) m(box(.05, .2, .16), f, 0, 1.45 + i * .11, -.58 - i * .1, g); const q = m(cyl(.05, .1, .75, 8), f, 0, .98, .92, g); q.rotation.x = -.22; m(box(.42, .08, .5), mat(0x3a2418), 0, 1.47, .02, g); cavalier(g, 'rouge', 1.42, .1, 0x23262c, .02); }
  g.scale.setScalar(e); g.userData.L = 1.8; return g;
}
// ---- Toiles (canvas) : absentes hors navigateur
export function toile(w, h, dessine) {
  if (typeof document === 'undefined' || !document.createElement) return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); if (!k) return null; dessine(k);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
// ---- Panneaux
let chargeur = async () => null;               // (code) => {tex, ratio}
export const definirChargeur = f => { chargeur = f; };
const texs = new Map();
export async function panneau(code, o = {}) {
  const g = new T.Group(), codes = Array.isArray(code) ? code : [code], E = o.e ?? 1; let y = o.y ?? 2.35;
  const L = [];
  for (const c of codes) { if (!texs.has(c)) texs.set(c, chargeur(c)); L.push(await texs.get(c)); }
  let tot = 0, large = 0;
  L.forEach((t, i) => {
    if (!t) return; const pan = i > 0; let h = (pan ? .34 : .95) * E, w = h * t.ratio; if (o.l && !pan) { w = o.l; h = w / t.ratio; } else if (pan) { w = Math.min(.95 * E, w * 1.4); h = w / t.ratio; if (h > .55 * E) { h = .55 * E; w = h * t.ratio; } } else if (t.ratio > 1.6) { w = 1.7 * E; h = w / t.ratio; }
    const mt = new T.MeshBasicMaterial({ map: t.tex, transparent: true, alphaTest: .35, side: T.FrontSide, toneMapped: false });
    if (!pan) { m(new T.PlaneGeometry(w, h), mt, 0, y, .06, g, false); tot = y - h / 2 - .04; large = w; }
    else { m(new T.PlaneGeometry(w, h), mt, 0, tot - h / 2, .06, g, false); tot -= h + .03; }
    if (i === 0) { const dos = m(new T.PlaneGeometry(w * .94, h * .94), new T.MeshStandardMaterial({ map: t.tex, color: 0x6d747c, alphaTest: .4, side: T.BackSide }), 0, y, .045, g, false); dos.receiveShadow = true; }
  });
  const pieds = o.pieds ?? (large > 1.6 * E ? 2 : 1); for (let i = 0; i < pieds; i++) m(cyl(.042, .042, y + .1, 10), mat(0x9aa1aa, { metalness: .3, roughness: .45 }), pieds > 1 ? (i - .5) * large * .62 : 0, (y + .1) / 2, -.02, g);
  if (o.trepied) for (const [x, z] of [[-.45, .25], [.45, .25], [0, -.5]]) { const k = m(box(.05, .05, .7), mat(0x55595f), x * .5, .06, z * .5, g); k.rotation.y = Math.atan2(x, z); }
  return g;
}
export function feuTricolore(etat = 'rouge', o = {}) {
  const g = new T.Group(), H = o.h ?? 2.9, N = mat(0x1b1d20, { roughness: .6 }), P = mat(o.pot ?? 0x3a4048); m(cyl(.055, .07, H, 12), P, 0, H / 2, 0, g); m(cyl(.12, .14, .3, 12), P, 0, .15, 0, g);
  const e = 1.25; m(box(.36 * e, .98 * e, .26), N, 0, H + .2, 0, g); if (o.fond !== 0) m(box(.36 * e + .16, .98 * e + .16, .02), mat(0x101214), 0, H + .2, -.02, g);
  const cs = { rouge: 0xff1d12, orange: 0xffa800, vert: 0x18e06a };
  ['rouge', 'orange', 'vert'].forEach((c, i) => {
    const on = etat === c || etat === c + 'C' || (etat === 'rougefleche' && c === 'rouge');
    const l = m(new T.CircleGeometry(.125 * e, 24), on ? lum(cs[c]) : mat({ rouge: 0x4a1f1f, orange: 0x4a3a1b, vert: 0x1c3f2b }[c]), 0, H + .2 + (.31 - i * .31) * e, .135, g, false);
    if (etat === c + 'C') blinks(g).push(l);
    m(G('vis')(() => new T.CylinderGeometry(.15 * e, .15 * e, .16, 16, 1, true, Math.PI / 2, Math.PI)), mat(0x17191c, { side: T.DoubleSide }), 0, H + .2 + (.31 - i * .31) * e, .2, g, false).rotation.set(Math.PI / 2, 0, 0);
  });
  if (o.repete) { m(box(.2, .5, .16), N, 0, 1.5, .08, g); ['rouge', 'orange', 'vert'].forEach((c, i) => { const on = etat === c || etat === c + 'C', l = m(new T.CircleGeometry(.055, 16), on ? lum(cs[c]) : mat(0x2c3035), 0, 1.65 - i * .15, .165, g, false); if (etat === c + 'C') blinks(g).push(l); }); }
  if (o.fleche) { // flèche jaune clignotante de tourne-à-droite
    m(box(.36 * e, .36 * e, .26), N, .46, H - .19 * e, 0, g);
    const s = new T.Shape(); [[-.12, -.03], [.02, -.03], [.02, -.1], [.14, 0], [.02, .1], [.02, .03], [-.12, .03]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p));
    const f = m(new T.ShapeGeometry(s), lum(0xffa800), .46, H - .19 * e, .14, g, false); f.scale.setScalar(1.15); blinks(g).push(f);
  }
  return g;
}
export function feuPieton(vert) {
  const g = new T.Group(); m(cyl(.05, .05, 2.3, 10), mat(0x3a4048), 0, 1.15, 0, g); m(box(.3, .6, .2), mat(0x1b1d20), 0, 2.2, 0, g);
  const bonhomme = (y, c, marche) => { for (const [x, dy, w, h] of marche ? [[0, .075, .05, .05], [0, .02, .06, .08], [-.028, -.055, .028, .08], [.034, -.055, .028, .08]] : [[0, .075, .05, .05], [0, .01, .085, .09], [-.018, -.065, .028, .07], [.018, -.065, .028, .07]]) m(box(w, h, .01), c, x, y + dy, .106, g, false); };
  bonhomme(2.35, vert ? mat(0x4a2020) : lum(0xff1d12)); bonhomme(2.05, vert ? lum(0x18e06a) : mat(0x1f3d2a), 1); return g;
}
export function triangle() { const g = new T.Group(); const s = new T.Shape(); s.moveTo(-.45, 0); s.lineTo(.45, 0); s.lineTo(0, .78); s.closePath(); const h = new T.Path(); h.moveTo(-.27, .1); h.lineTo(0, .56); h.lineTo(.27, .1); h.closePath(); s.holes.push(h); m(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: 0xe8180f, side: T.DoubleSide }), 0, .05, 0, g, false); m(box(.8, .03, .04), mat(0x3a3f47), 0, .03, .08, g); return g; }
export function cone() { const g = new T.Group(); m(cyl(.03, .17, .7, 16), mat(0xe8451c), 0, .38, 0, g); m(cyl(.075, .105, .15, 16), mat(0xffffff), 0, .5, 0, g, false); m(cyl(.125, .15, .13, 16), mat(0xffffff), 0, .25, 0, g, false); m(box(.44, .04, .44), mat(0x2a2c30), 0, .02, 0, g); return g; }
// Matériel de chantier et équipements : K2 barrage, K5c balise d'alignement, K8 déviation, feu d'alternat, borne…
export function equipement(k, o = {}) {
  const g = new T.Group(), R = mat(0xd8161b), W = mat(0xfafafa), pied = mat(0x55595f);
  const raies = (l, h, y, n, inc = 0) => { m(box(l, h, .04), W, 0, y, 0, g); for (let i = 0; i < n; i++) { const b = m(box(l / n / 2, h * (inc ? .98 : 1), .044), R, -l / 2 + (i + .5) * l / n, y, 0, g, false); if (inc) b.rotation.z = 0; } };
  if (k === 'K2') { raies(1.8, .24, .95, 5); for (const x of [-.7, .7]) { m(box(.05, .95, .05), pied, x, .47, 0, g); m(box(.05, .05, .6), pied, x, .03, 0, g); } }
  if (k === 'K5c') { m(box(.26, .95, .05), W, 0, .68, 0, g); for (let i = 0; i < 4; i++) { const b = m(box(.26, .11, .054), R, 0, .33 + i * .235, 0, g, false); b.rotation.z = 0; } m(box(.5, .1, .35), mat(0x2a2c30), 0, .05, 0, g); }
  if (k === 'K8') { m(box(2.2, .62, .05), W, 0, 1.05, 0, g); const s = new T.Shape(); [[0, 0], [.2, 0], [.42, .31], [.2, .62], [0, .62], [.22, .31]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); for (let i = 0; i < 4; i++) { const c = m(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: 0xd8161b, side: 2 }), (o.g ? 1 : -1) * (1.0 - i * .5), .74, .03, g, false); if (o.g) c.scale.x = -1; } for (const x of [-.85, .85]) { m(box(.06, 1.1, .06), pied, x, .55, -.05, g); m(box(.06, .06, .8), pied, x, .03, -.05, g); } }
  if (k === 'pelle') { const J = mat(0xf0a80c, { roughness: .5 }); for (const s of [-1, 1]) { m(box(.5, .7, 3.2), mat(0x26282c), s * .95, .36, 0, g); } m(box(2.3, .9, 2.4), J, 0, 1.3, .3, g); m(box(1.0, 1.3, 1.2), vitre(), -.6, 2.2, -.2, g); m(box(1.1, .1, 1.3), J, -.6, 2.88, -.2, g); m(box(1.8, .6, .7), mat(0x33363b), 0, 1.4, 1.75, g); const b = m(box(.35, .45, 3.2), J, .45, 2.7, -2.0, g); b.rotation.x = .5; const c = m(box(.28, .35, 2.3), J, .45, 2.35, -4.0, g); c.rotation.x = -1.0; m(box(.8, .6, .6), mat(0x4a4e55), .45, 1.1, -4.4, g); }
  if (k === 'terre') { const l = new Lot(); l.f(0x7a5b3c, 0, .1, 0, 1.6, .8, 1.3); l.f(0x86664a, 1.1, 0, .4, 1.0, .5, .9); g.add(l.maille(mv.plat)); }
  if (k === 'borne') { m(box(.42, 1.45, .3), mat(0xf4f5f6, { roughness: .4 }), 0, .72, 0, g); m(box(.3, .3, .02), mat(0x1c74b8), 0, 1.15, .155, g, false); m(box(.36, .1, .02), lum(0x2fd08a), 0, 1.36, .155, g, false); m(cyl(.06, .06, .1, 12), mat(0x22252a), 0, .8, .18, g, false).rotation.x = Math.PI / 2; if (o.cable) { const [x, y, z] = o.cable, P = new T.CatmullRomCurve3([new T.Vector3(0, .8, .2), new T.Vector3(x * .3, .25, z * .35), new T.Vector3(x * .75, .15, z * .7), new T.Vector3(x, y, z)]); m(new T.TubeGeometry(P, 24, .022, 6), mat(0x1fae6a), 0, 0, 0, g); } }
  if (k === 'incendie') { const F = [0xff5a1a, 0xffa01f, 0xffd95a]; for (let i = 0; i < 9; i++) { const c = m(cyl(0, .35, 1.1 + (i % 3) * .5, 7), lum(F[i % 3]), (i % 5 - 2) * .42, .6 + (i % 2) * .3, (i % 3 - 1) * .35, g, false); c.rotation.z = (i % 3 - 1) * .15; if (i % 2) blinks(g).push(c); } const f = new T.MeshBasicMaterial({ color: 0x3a3a3c, transparent: true, opacity: .55, depthWrite: false }); for (let i = 0; i < 9; i++) m(sph(.8 + i * .13, 10), f, Math.sin(i * 2.1) * .9, 2 + i * .42, i * .8, g, false); m(box(1.8, .9, 4), mat(0x1c1c1e), 0, .75, .4, g); }
  if (k === 'secours') { m(box(.5, 1.7, .4), mat(0xee7412), 0, .85, 0, g); m(box(.34, .34, .02), mat(0xffffff), 0, 1.35, .205, g, false); m(box(.3, .3, .025), mat(0x1c1e21), 0, .95, .205, g, false); m(box(.06, .9, .06), mat(0xee7412), 0, 2.1, 0, g); }
  if (k === 'J1') { m(cyl(.09, .1, 1.0, 14), mat(0xf5f5f5), 0, .5, 0, g); m(cyl(.093, .093, .14, 14), mat(0xb9bec5, { roughness: .2, metalness: .4 }), 0, .82, 0, g, false); }
  if (k === 'portique') { // portique du flux libre : poteaux, poutre, caméras
    const l = o.l ?? 16, B = mat(0x8d949c, { roughness: .4 }); for (const s of [-1, 1]) m(box(.35, 7, .35), B, s * l / 2, 3.5, 0, g); for (const y of [6.3, 7]) m(box(l, .16, .16), B, 0, y, 0, g); for (let i = 0; i < l; i++) { const q = m(box(.08, .95, .08), B, -l / 2 + i + .5, 6.65, 0, g, false); q.rotation.z = i % 2 ? .9 : -.9; } for (let i = 0; i < 4; i++) { m(box(.35, .3, .6), mat(0x2a2d32), -l / 2 + 2 + i * (l - 4) / 3, 6.05, .3, g); m(cyl(.09, .09, .05, 12), mat(0x5b86a8, { roughness: .1 }), -l / 2 + 2 + i * (l - 4) / 3, 6.0, .62, g, false).rotation.x = Math.PI / 2; }
    for (const [x, q] of o.signaux ?? []) { m(box(1.15, 1.15, .22), mat(0x0f1114), x, 5.55, .12, g); if (q === 'X') for (const a of [-1, 1]) m(box(.13, 1.15, .03), lum(0xff2a1c), x, 5.55, .25, g, false).rotation.z = a * Math.PI / 4; else { m(box(.13, .8, .03), lum(0x25d366), x, 5.62, .25, g, false); for (const a of [-1, 1]) m(box(.13, .52, .03), lum(0x25d366), x + a * .17, 5.32, .25, g, false).rotation.z = a * -Math.PI / 4; } } }
  return g;
}
export { T, box, cyl, sph, lum, G, compacter };
