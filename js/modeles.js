// Modèles 3D de N40 : véhicules, piétons, panneaux, feux, décor.
// Style « maquette » : décor blanc, seuls les éléments utiles à la question sont en couleur.
import * as T from '../vendor/three.module.min.js';

export const COULEURS = {
  bleu: 0x1c4fd6, rouge: 0xd8161b, jaune: 0xffc400, vert: 0x14914a, gris: 0x8a9099,
  noir: 0x23262c, blanc: 0xf4f5f7, orange: 0xf47a12, violet: 0x7a3fc0
};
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
// Profil latéral extrudé : l'avant du véhicule regarde vers -Z.
function profil(points, largeur, biseau = .06) {
  const s = new T.Shape(); points.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: largeur - biseau * 2, bevelEnabled: true, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, -(largeur - biseau * 2) / 2); g.rotateY(Math.PI / 2); // x du profil -> -z (avant)
  return g;
}
const G = k => (f => GEO[k] ??= f());
function roue(p, x, z, r = .33, l = .24) {
  const o = m(cyl(r, r, l, 20), mat(0x191b1f, { roughness: .9 }), x, r, z, p); o.rotation.z = Math.PI / 2;
  const j = m(cyl(r * .55, r * .55, l + .02, 12), mat(0xc9cdd3, { metalness: .4, roughness: .4 }), x, r, z, p, false); j.rotation.z = Math.PI / 2;
}
const vitre = () => mat(0x20262f, { roughness: .15, metalness: .3 });
const blinks = o => (o.userData.blinks ??= []);
// Feux : clignotants 'G','D' ou 'W' (détresse), stop, feux allumés
function feux(p, L, H, D, o, y = .68) {
  const l = L / 2 - .02;
  for (const s of [-1, 1]) {
    m(box(.34, .15, .06), o.phares ? lum(0xfffbe8) : mat(0xe9edf2, { roughness: .2 }), s * (l - .28), y, -D / 2 + .005, p, false);
    m(box(.3, .17, .06), o.stop ? lum(0xff2015) : mat(0x9c1014, { roughness: .35 }), s * (l - .26), y + .08, D / 2 - .005, p, false);
    const actif = o.cl === 'W' || (o.cl === 'G' && s < 0) || (o.cl === 'D' && s > 0);
    for (const z of [-D / 2 + .03, D / 2 - .03]) {
      const b = m(box(.18, .16, .2), actif ? lum(0xff9d00) : mat(0xe08a1c), s * (l + .02), y, z, p, false);
      if (actif) { b.scale.setScalar(1.35); blinks(p).push(b); }
    }
  }
}
export function voiture(c = 'bleu', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .35, metalness: .15 });
  const corps = G('car1')(() => profil([[-2.05, .32], [-2.08, .78], [-1.98, .95], [-1.2, 1.0], [1.0, .96], [1.85, .82], [2.1, .62], [2.1, .32]], 1.76, .08));
  const cab = G('car2')(() => profil([[-1.78, .96], [-1.35, 1.42], [-.35, 1.47], [.25, 1.42], [1.05, .94]], 1.52, .07));
  const toit = G('car3')(() => profil([[-1.4, 1.41], [-1.2, 1.5], [-.35, 1.53], [.2, 1.47], [.26, 1.4]], 1.46, .05));
  m(corps, col, 0, 0, 0, g); m(cab, vitre(), 0, 0, 0, g); m(toit, col, 0, 0, 0, g);
  for (const s of [-1, 1]) { m(box(.07, .44, .09), col, s * .76, 1.2, .42, g, false); m(box(.2, .13, .14), col, s * .98, 1.02, -.62, g, false); }
  for (const x of [-.8, .8]) { roue(g, x, -1.3); roue(g, x, 1.28); }
  m(box(.52, .12, .03), mat(0xffffff), 0, .5, 2.1, g, false); m(box(.52, .12, .03), mat(0xffffff), 0, .45, -2.13, g, false);
  m(box(1.1, .12, .05), mat(0x15171a), 0, .62, -2.12, g, false);
  feux(g, 1.78, 0, 4.2, o);
  if (o.A) plaque(g, 'A', .5, .8, 2.13);
  if (o.taxi) m(box(.5, .18, .22), lum(0xffffff), 0, 1.62, 0, g, false);
  if (o.gyro) gyro(g, 1.6, 0);
  if (o.coffre) m(box(1.3, .35, 1.9), mat(0x3a3f47), 0, 1.75, .3, g);
  g.userData.L = 4.2; g.userData.l = 1.8; return g;
}
function plaque(p, txt, x, y, z) {
  const c = toile(64, 64, k => { k.fillStyle = '#fff'; k.beginPath(); k.arc(32, 32, 31, 0, 7); k.fill(); k.fillStyle = '#d8161b'; k.font = '900 48px Overpass,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(txt, 32, 35); });
  if (!c) return; const o = m(new T.CircleGeometry(.12, 20), new T.MeshBasicMaterial({ map: c, transparent: true }), x, y, z, p, false); return o;
}
function gyro(p, y, z) {
  for (const s of [-1, 1]) { const b = m(box(.34, .16, .24), lum(0x1b6bff), s * .32, y, z, p, false); blinks(p).push(b); if (s > 0) b.userData.phase = 1; }
}
export function utilitaire(c = 'blanc', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .4 });
  m(G('van1')(() => profil([[-2.7, .38], [-2.72, 2.4], [-2.6, 2.5], [1.25, 2.5], [1.45, 2.42], [2.25, 1.25], [2.7, 1.08], [2.75, .38]], 1.98, .07)), col, 0, 0, 0, g);
  m(G('van2')(() => profil([[1.32, 2.3], [2.2, 1.3], [2.24, 1.36], [1.4, 2.4]], 1.8, .02)), vitre(), 0, .03, -.02, g, false);
  for (const s of [-1, 1]) { const v = m(box(.03, .62, .95), vitre(), s * .99, 1.72, -1.2, g, false); m(box(.2, .3, .14), mat(0x22262c), s * 1.14, 1.5, -1.75, g, false); }
  for (const x of [-.88, .88]) { roue(g, x, -1.75, .36); roue(g, x, 1.65, .36); }
  feux(g, 2, 0, 5.46, o, .85);
  if (o.croix) { for (const s of [-1, 1]) { m(box(.02, .22, 4.4), mat(0xffc400), s * 1.0, 1.0, .3, g, false); m(box(.02, .16, .7), mat(0x1c4fd6), s * 1.01, 1.75, .9, g, false); m(box(.02, .7, .16), mat(0x1c4fd6), s * 1.01, 1.75, .9, g, false); } }
  if (o.gyro) gyro(g, 2.62, -1.0);
  g.userData.L = 5.5; g.userData.l = 2; return g;
}
export function camion(c = 'vert', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .4 }), L = o.L ?? 6.2;
  m(G('tr1')(() => profil([[-1, .55], [-1, 2.95], [.75, 2.95], [1.02, 1.7], [1.05, .55]], 2.35, .08)), col, 0, 0, -L / 2 - .05, g);
  m(box(2.1, .85, .05), vitre(), 0, 2.22, -L / 2 - .98, g, false).rotation.x = -.2;
  for (const s of [-1, 1]) { m(box(.03, .7, .8), vitre(), s * 1.18, 2.2, -L / 2 - .25, g, false); m(box(.16, .55, .16), mat(0x22262c), s * 1.36, 2.2, -L / 2 - .85, g, false); }
  m(box(2.42, 2.75, L), o.benne ? mat(0xb9bec6) : col, 0, 2.2, .95, g);
  m(box(2.2, .22, L + 1.6), mat(0x2b2f35), 0, .72, .2, g);
  for (const x of [-1, 1]) { roue(g, x, -L / 2 + .1, .48, .32); roue(g, x, L / 2 - .5, .48, .32); roue(g, x, L / 2 + .55 - 1.9, .48, .32); }
  const f = new T.Group(); g.add(f); feux(f, 2.4, 0, L + 2.05, o, .95); f.position.z = -.1; f.children.forEach(k => { if (k.position.z > 0) k.position.z = .95 + L / 2 + .02; });
  g.userData.blinks = f.userData.blinks; g.userData.L = L + 2.2; g.userData.l = 2.45; return g;
}
export function bus(c = 'blanc', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .4 }), L = 10.5;
  m(box(2.5, 2.75, L), col, 0, 1.75, 0, g); m(box(2.54, 1.0, L - .8), vitre(), 0, 2.2, .1, g, false);
  m(box(2.3, 1.5, .06), vitre(), 0, 2.05, -L / 2 - .01, g, false); m(box(2.0, .9, .06), vitre(), 0, 2.3, L / 2 + .01, g, false);
  m(box(2.53, .22, L + .02), mat(0x1c4fd6), 0, 1.35, 0, g, false);
  for (const z of [-3.4, .4, 3.2]) m(box(.05, 2.05, 1.15), mat(0x3b4350), 1.27, 1.65, z, g, false);
  for (const x of [-1.05, 1.05]) { roue(g, x, -2.2, .48, .32); roue(g, x, 2.1, .48, .32); }
  feux(g, 2.5, 0, L + .04, o, .85);
  g.userData.L = L; g.userData.l = 2.55; return g;
}
export function tram(c = 'vert') {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c), L = 16;
  for (const z of [-5.3, 0, 5.3]) { m(box(2.4, 2.7, 5), col, 0, 1.85, z, g); m(box(2.44, 1.05, 4.6), vitre(), 0, 2.3, z, g, false); }
  m(box(2.1, 1.4, .06), vitre(), 0, 2.2, -7.82, g, false); m(box(2.0, .3, L - .4), mat(0x2b2f35), 0, .35, 0, g);
  for (const s of [-1, 1]) m(sph(.14), lum(0xfffbe8), s * .8, .95, -7.84, g, false);
  g.userData.L = L; g.userData.l = 2.5; return g;
}
export function tracteur(c = 'vert', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c);
  m(box(.95, .75, 1.9), col, 0, 1.15, -1.0, g); m(box(1.35, .3, 1.5), col, 0, 1.05, .7, g);
  m(box(1.35, 1.35, 1.35), vitre(), 0, 1.95, .55, g); m(box(1.5, .1, 1.5), col, 0, 2.68, .55, g);
  for (const s of [-1, 1]) { roue(g, s * .95, .85, .82, .42); roue(g, s * .78, -1.45, .48, .3); }
  m(cyl(.05, .05, .9), mat(0x2b2f35), .3, 1.95, -1.3, g);
  const b = m(cyl(.09, .09, .16), lum(0xff9d00), -.4, 2.82, .55, g, false); blinks(g).push(b);
  g.userData.L = 4; g.userData.l = 2; return g;
}
const PEAU = 0xe7b48f;
export function pieton(c = 'orange', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .8 }), bas = mat(0x39414f, { roughness: .9 });
  const a = o.arret ? 0 : .42;
  for (const s of [-1, 1]) {
    const j = m(cyl(.085, .07, .84, 10), bas, s * .1, .44, 0, g); j.rotation.x = s * a; j.position.z = -s * a * .38;
    const b = m(cyl(.055, .05, .62, 10), col, s * .28, 1.13, 0, g); b.rotation.x = -s * a; b.position.z = s * a * .25;
  }
  m(cyl(.2, .17, .62, 14), col, 0, 1.17, 0, g); m(sph(.2), col, 0, 1.44, 0, g).scale.set(1.05, .55, .8);
  m(sph(.145), mat(o.peau ?? PEAU, { roughness: .8 }), 0, 1.72, 0, g); m(sph(.15), mat(0x2d2320, { roughness: 1 }), 0, 1.76, .03, g).scale.set(1, .8, 1);
  if (o.tel) { m(box(.09, .16, .03), mat(0x111111), .2, 1.62, -.14, g, false); }
  if (o.canne) { const k = m(cyl(.018, .018, 1.2, 8), mat(0xffffff), .3, .62, -.42, g); k.rotation.x = .75; }
  if (o.valise) m(box(.3, .5, .2), mat(0x7b2222), .42, .32, .1, g);
  if (o.enfant) g.scale.setScalar(.68);
  if (o.poussette) { m(box(.45, .4, .7), mat(0x7a3fc0), 0, .75, -.85, g); for (const s of [-1, 1]) for (const z of [-1.1, -.6]) { const r = m(cyl(.11, .11, .05, 12), mat(0x191b1f), s * .22, .12, z, g); r.rotation.z = Math.PI / 2; } }
  g.userData.L = .6; g.userData.l = .6; return g;
}
function cavalier(g, c, y, z, casque, pench = .25) {
  const col = mat(COULEURS[c] ?? c, { roughness: .8 });
  const t = m(cyl(.21, .17, .66, 12), col, 0, y + .33, z, g); t.rotation.x = -pench; m(sph(.21), col, 0, y + .6, z - .1, g).scale.set(1.05, .55, .8);
  m(sph(.17), casque ? mat(casque, { roughness: .3 }) : mat(PEAU), 0, y + .9, z - .16, g);
  for (const s of [-1, 1]) { const b = m(cyl(.055, .05, .66, 10), col, s * .26, y + .38, z - .36, g); b.rotation.x = 1.05; const j = m(cyl(.085, .07, .74, 10), mat(0x39414f), s * .16, y - .18, z - .12, g); j.rotation.x = .5; }
}
function deuxRoues(g, r, emp, l) { for (const z of [-emp / 2, emp / 2]) { const o = m(G(`t${r}_${l}`)(() => new T.TorusGeometry(r, l, 8, 24)), mat(0x191b1f), 0, r + l, z, g); o.rotation.y = Math.PI / 2; } }
export function moto(c = 'noir', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .3 });
  deuxRoues(g, .27, 1.4, .075); m(box(.3, .32, .85), col, 0, .78, -.12, g); m(box(.26, .12, .8), mat(0x23262c), 0, .86, .5, g); m(box(.3, .3, .5), mat(0x555b64), 0, .45, 0, g);
  m(box(.75, .04, .04), mat(0x23262c), 0, 1.08, -.5, g); m(sph(.13), o.phares === false ? mat(0xe9edf2) : lum(0xfffbe8), 0, .92, -.72, g, false);
  m(box(.2, .1, .05), o.stop ? lum(0xff2015) : mat(0x9c1014), 0, .85, .93, g, false);
  if (o.cl) { const s = o.cl === 'G' ? -1 : 1; for (const z of [-.62, .85]) { const b = m(sph(.09), lum(0xff9d00), s * .3, .92, z, g, false); blinks(g).push(b); } }
  cavalier(g, o.tenue ?? 'noir', .92, .25, o.casque ?? 0xd8161b, .3);
  g.userData.L = 2.1; g.userData.l = .8; return g;
}
export function velo(c = 'vert', o = {}) {
  const g = new T.Group(), col = mat(COULEURS[c] ?? c, { roughness: .4 });
  deuxRoues(g, .31, 1.06, .025);
  const t = (x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), k = m(cyl(.022, .022, L, 8), col, 0, (y1 + y2) / 2, (x1 + x2) / 2, g); k.rotation.x = Math.atan2(x2 - x1, y2 - y1); };
  t(.53, .34, .22, .88); t(.22, .86, -.38, .84); t(.05, .32, .24, .9); t(.05, .32, -.38, .84); t(.53, .34, .05, .32); t(-.53, .34, -.38, .98);
  m(box(.55, .03, .03), mat(0x23262c), 0, 1.02, -.42, g); m(box(.16, .06, .26), mat(0x23262c), 0, .93, .24, g);
  cavalier(g, o.tenue ?? c, .95, .2, o.casque ?? 0xffffff, .35);
  if (o.bras) { const s = o.bras === 'G' ? -1 : 1, b = m(cyl(.06, .055, .72, 10), mat(COULEURS[o.tenue ?? c] ?? c), s * .58, 1.52, .06, g); b.rotation.z = Math.PI / 2; m(sph(.075), mat(PEAU), s * .97, 1.52, .06, g); }
  g.userData.L = 1.8; g.userData.l = .7; return g;
}
export function trottinette(c = 'violet', o = {}) {
  const g = new T.Group(); m(box(.17, .06, .9), mat(0x23262c), 0, .16, 0, g);
  for (const z of [-.5, .48]) { const r = m(cyl(.11, .11, .05, 16), mat(0x191b1f), 0, .11, z, g); r.rotation.z = Math.PI / 2; }
  const p = m(cyl(.022, .022, 1.05, 8), mat(0x555b64), 0, .66, -.48, g); p.rotation.x = .08; m(box(.48, .035, .035), mat(0x23262c), 0, 1.17, -.44, g);
  const h = pieton(c, { arret: true }); h.position.set(0, .18, .05); g.add(h); if (o.casque !== false) m(sph(.17), mat(0xffffff, { roughness: .3 }), 0, 1.98, .05, g);
  g.userData.L = 1.2; g.userData.l = .6; return g;
}
export function remorque(kind = 'caravane', c = 'blanc') {
  const g = new T.Group();
  if (kind === 'caravane') { m(box(2.1, 2, 4.2), mat(0xf4f5f7), 0, 1.45, 0, g); m(box(1.3, .7, .04), vitre(), 0, 1.75, 2.11, g, false); m(box(2.12, .2, 4.22), mat(0xd8161b), 0, 1.0, 0, g, false); }
  else { m(box(1.5, .5, 2.2), mat(0x8a9099), 0, .85, 0, g); }
  for (const s of [-1, 1]) { roue(g, s * .95, .2, .32); m(box(.3, .17, .06), mat(0x9c1014), s * .75, .7, kind === 'caravane' ? 2.12 : 1.12, g, false); }
  m(box(.08, .08, 1.2), mat(0x2b2f35), 0, .5, kind === 'caravane' ? -2.6 : -1.6, g); return g;
}
export function animal(k = 'chevreuil') {
  const g = new T.Group(), c = mat(k === 'vache' ? 0xffffff : k === 'cheval' ? 0x7a4a2a : 0x9a6237, { roughness: .95 }), e = k === 'chevreuil' ? .75 : 1.15;
  m(box(.5, .6, 1.4), c, 0, 1.05, 0, g); for (const x of [-.17, .17]) for (const z of [-.55, .55]) m(cyl(.06, .05, .8, 8), c, x, .4, z, g);
  const n = m(box(.22, .7, .28), c, 0, 1.55, -.72, g); n.rotation.x = -.4; m(box(.24, .26, .5), c, 0, 1.88, -1.0, g);
  if (k === 'vache') { m(box(.52, .4, .5), mat(0x23262c), 0, 1.12, .1, g, false); m(box(.52, .3, .3), mat(0x23262c), 0, 1.2, -.45, g, false); }
  if (k === 'cheval') cavalier(g, 'rouge', 1.45, .1, 0x23262c, .02);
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
  let tot = 0;
  L.forEach((t, i) => {
    if (!t) return; const pan = i > 0; let h = (pan ? .34 : .95) * E, w = h * t.ratio; if (pan) { w = Math.min(.95 * E, w * 1.4); h = w / t.ratio; if (h > .55 * E) { h = .55 * E; w = h * t.ratio; } } else if (t.ratio > 1.6) { w = 1.7 * E; h = w / t.ratio; }
    const mt = new T.MeshBasicMaterial({ map: t.tex, transparent: true, alphaTest: .35, side: T.FrontSide, toneMapped: false });
    if (!pan) { m(new T.PlaneGeometry(w, h), mt, 0, y, .05, g, false); tot = y - h / 2 - .04; }
    else { m(new T.PlaneGeometry(w, h), mt, 0, tot - h / 2, .05, g, false); tot -= h + .03; }
    if (i === 0) { const dos = m(new T.PlaneGeometry(w * .9, h * .9), mat(0xaab0b8), 0, y, .02, g, false); dos.rotation.y = Math.PI; }
  });
  m(cyl(.045, .045, y + .1, 10), mat(0x9aa1aa, { metalness: .3 }), 0, (y + .1) / 2, -.02, g);
  return g;
}
export function feuTricolore(etat = 'rouge', o = {}) {
  const g = new T.Group(), H = o.h ?? 2.9; m(cyl(.06, .06, H, 12), mat(0x2b2f35), 0, H / 2, 0, g);
  const e = 1.25; m(box(.36 * e, .98 * e, .26), mat(0x17191c), 0, H + .2, 0, g);
  const cs = { rouge: 0xff1d12, orange: 0xffa800, vert: 0x18e06a };
  ['rouge', 'orange', 'vert'].forEach((c, i) => {
    const on = etat === c || etat === c + 'C' || (etat === 'rougefleche' && c === 'rouge');
    const l = m(new T.CircleGeometry(.125 * e, 24), on ? lum(cs[c]) : mat(0x33373d), 0, H + .2 + (.31 - i * .31) * e, .135, g, false);
    if (etat === c + 'C') blinks(g).push(l);
    m(G('vis')(() => new T.CylinderGeometry(.15 * e, .15 * e, .16, 16, 1, true, Math.PI / 2 * 0 + Math.PI / 2, Math.PI)), mat(0x17191c, { side: T.DoubleSide }), 0, H + .2 + (.31 - i * .31) * e, .2, g, false).rotation.set(Math.PI / 2, 0, 0);
  });
  if (o.fleche) { // flèche jaune clignotante de tourne-à-droite
    m(box(.36 * e, .36 * e, .26), mat(0x17191c), .46, H - .19 * e, 0, g);
    const s = new T.Shape(); [[-.12, -.03], [.02, -.03], [.02, -.1], [.14, 0], [.02, .1], [.02, .03], [-.12, .03]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p));
    const f = m(new T.ShapeGeometry(s), lum(0xffa800), .46, H - .19 * e, .14, g, false); f.scale.setScalar(1.15); blinks(g).push(f);
  }
  return g;
}
export function feuPieton(vert) {
  const g = new T.Group(); m(cyl(.05, .05, 2.3, 10), mat(0x2b2f35), 0, 1.15, 0, g); m(box(.3, .6, .2), mat(0x17191c), 0, 2.2, 0, g);
  m(new T.CircleGeometry(.11, 20), vert ? mat(0x33373d) : lum(0xff1d12), 0, 2.35, .105, g, false); m(new T.CircleGeometry(.11, 20), vert ? lum(0x18e06a) : mat(0x33373d), 0, 2.06, .105, g, false); return g;
}
export function triangle() { const g = new T.Group(); const s = new T.Shape(); s.moveTo(-.45, 0); s.lineTo(.45, 0); s.lineTo(0, .78); s.closePath(); const h = new T.Path(); h.moveTo(-.27, .1); h.lineTo(0, .56); h.lineTo(.27, .1); h.closePath(); s.holes.push(h); m(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: 0xe8180f, side: 2 }), 0, .05, 0, g, false); return g; }
export function cone() { const g = new T.Group(); m(cyl(.03, .19, .62, 14), mat(0xf4580c), 0, .33, 0, g); m(cyl(.09, .13, .14, 14), mat(0xffffff), 0, .36, 0, g, false); m(box(.44, .04, .44), mat(0xf4580c), 0, .02, 0, g); return g; }
export function balise(k = 'J1') { // balises de virage et de danger
  const g = new T.Group();
  if (k === 'J1') { m(cyl(.09, .1, 1.05, 14), mat(0xffffff), 0, .52, 0, g); m(cyl(.095, .095, .2, 14), mat(0xd8161b), 0, .86, 0, g, false); }
  else if (k === 'J5') { m(cyl(.09, .1, 1.05, 14), mat(0x1c4fd6), 0, .52, 0, g); }
  return g;
}
// ---- Décor blanc
const BLANC = () => mat(0xf3f4f6, { roughness: .95 }), CREUX = () => mat(0xd3d8df, { roughness: .9 });
export function immeuble(w, h, d, toit) {
  const g = new T.Group(); m(box(w, h, d), BLANC(), 0, h / 2, 0, g);
  const nE = Math.max(1, Math.floor(h / 3)), geoF = box(1, 1.45, .06), pts = [];
  for (let e = 0; e < nE; e++) { const y = e * 3 + 1.75; for (let x = -w / 2 + 1.3; x < w / 2 - .9; x += 2.3) pts.push([x, y, d / 2, 0], [x, y, -d / 2, 0]); for (let z = -d / 2 + 1.3; z < d / 2 - .9; z += 2.3) pts.push([w / 2, y, z, 1], [-w / 2, y, z, 1]); }
  const im = new T.InstancedMesh(geoF, CREUX(), pts.length), q = new T.Object3D(); pts.forEach((p, i) => { q.position.set(p[0], p[1], p[2]); q.rotation.y = p[3] ? Math.PI / 2 : 0; q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); g.add(im);
  if (toit) { const s = new T.Shape(); s.moveTo(-w / 2 - .3, 0); s.lineTo(w / 2 + .3, 0); s.lineTo(0, w * .34); s.closePath(); const t = new T.ExtrudeGeometry(s, { depth: d + .5, bevelEnabled: false }); t.translate(0, 0, -d / 2 - .25); m(t, mat(0xe2e5ea, { roughness: .95 }), 0, h, 0, g); }
  else m(box(w + .3, .35, d + .3), mat(0xe7eaee), 0, h + .17, 0, g);
  return g;
}
export function arbre(e = 1, sapin) {
  const g = new T.Group(); m(cyl(.13, .17, 1.8, 8), mat(0xc3c0bb), 0, .9, 0, g); const f = mat(0xbfd3c1, { roughness: 1, flatShading: true });
  if (sapin) { for (let i = 0; i < 3; i++) m(G('sap' + i)(() => new T.ConeGeometry(1.7 - i * .42, 2, 9)), f, 0, 2 + i * 1.15, 0, g); }
  else { m(G('ico1')(() => new T.IcosahedronGeometry(1.55, 1)), f, 0, 3, 0, g); m(G('ico2')(() => new T.IcosahedronGeometry(1.1, 1)), f, .65, 4, .3, g); }
  g.scale.setScalar(e); return g;
}
export { T, box, cyl, sph, lum };
