// Construction d'une situation de conduite à partir d'une description courte.
// Voir data/scenes.js pour les descriptions, et LISEZMOI.md pour la grammaire.
import { T, mat, m, box, cyl, sph, lum, toile } from './modeles.js';
import * as M from './modeles.js';

export const V = 3.5;                                   // largeur d'une voie
export const DIR = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
const droite = ([x, z]) => [-z, x];                     // droite d'un cap (x,z)
const neg = ([x, z]) => [-x, -z];
export const cap = ([x, z]) => Math.atan2(-x, -z);
export const sortie = (bras, mv) => { const h = neg(DIR[bras]); const s = mv === 'D' ? droite(h) : mv === 'G' ? neg(droite(h)) : h; return Object.keys(DIR).find(k => DIR[k][0] === s[0] && DIR[k][1] === s[1]); };

const MAT = {
  sol: () => mat(0xe6e9ec, { roughness: 1 }), trottoir: () => mat(0xf6f7f8, { roughness: 1 }), bord: () => mat(0xc9ced5, { roughness: 1 }),
  route: () => mat(0x4b5059, { roughness: .95 }), blanc: () => new T.MeshBasicMaterial({ color: 0xffffff }), herbe: () => mat(0xe3ebe3, { roughness: 1 }),
  jaune: () => new T.MeshBasicMaterial({ color: 0xffc400 }), rail: () => mat(0x6b7078, { metalness: .5, roughness: .4 }), velo: () => mat(0x5d8f73, { roughness: .95 }), ballast: () => mat(0x8c8f95, { roughness: 1 })
};
const mats = {}; const X = k => mats[k] ??= MAT[k]();

export function fabrique(kind, c, o = {}) {
  switch (kind) {
    case 'voiture': return M.voiture(c, o);
    case 'taxi': return M.voiture(c, { ...o, taxi: 1 });
    case 'police': return M.voiture('blanc', { ...o, gyro: 1 });
    case 'utilitaire': return M.utilitaire(c, o);
    case 'ambulance': return M.utilitaire('blanc', { gyro: 1, croix: 1, ...o });
    case 'pompiers': { const g = M.camion('rouge', { ...o, L: 5.2 }); const b = m(box(1.6, .2, .3), lum(0x1b6bff), 0, 3.15, -3, g, false); (g.userData.blinks ??= []).push(b); return g; }
    case 'camion': return M.camion(c, o);
    case 'bus': return M.bus(c, o);
    case 'tram': return M.tram(c);
    case 'tracteur': return M.tracteur(c, o);
    case 'moto': return M.moto(c, o);
    case 'velo': return M.velo(c, o);
    case 'trottinette': return M.trottinette(c, o);
    case 'pieton': return M.pieton(c, o);
    case 'remorque': return M.remorque(o.t ?? 'caravane', c);
    case 'animal': return M.animal(o.t ?? 'chevreuil');
    case 'cone': return M.cone(); case 'triangle': return M.triangle(); case 'balise': return M.balise(o.t);
    case 'boule': return m(sph(.18), mat(M.COULEURS[c] ?? 0xd8161b), 0, .18, 0);
    case 'carton': { const g = new T.Group(); m(box(.8, .6, .7), mat(0xb98a52), 0, .3, 0, g); return g; }
  }
  throw new Error('objet inconnu ' + kind);
}

// Trajectoire d'un véhicule à une intersection (liste de points au sol)
export function trajectoire(bras, mv, depuis = 10, jusque = 42) {
  const d = DIR[bras], h = neg(d), r = droite(h), s = DIR[sortie(bras, mv)], rs = droite(s), o = V / 2, k = 5.6, P = [];
  const ligne = (a, b, n) => { for (let i = 0; i < n; i++) { const t = i / n; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } };
  const pt = (v, l, dd, ll) => [v[0] * dd + l[0] * ll, v[1] * dd + l[1] * ll];
  const A = pt(d, r, depuis, o), B = pt(d, r, Math.min(k, depuis), o), C = pt(s, rs, k, o), D = pt(s, rs, jusque, o);
  ligne(A, B, 12);
  if (mv === 'T') ligne(B, C, 14); else { const c = [d[0] ? C[0] * 0 + r[0] * o + s[0] * 0 + rs[0] * o : r[0] * o + rs[0] * o, r[1] * o + rs[1] * o]; for (let i = 0; i < 18; i++) { const t = i / 18, u = 1 - t; P.push([u * u * B[0] + 2 * u * t * c[0] + t * t * C[0], u * u * B[1] + 2 * u * t * c[1] + t * t * C[1]]); } }
  ligne(C, D, 30); P.push(D); return P;
}

export async function construire(sp) {
  const S = new T.Scene(), R = { scene: S, blinks: [], mobiles: [], spec: sp };
  const nuit = sp.w === 'nuit', brouil = sp.w === 'brouillard', pluie = sp.w === 'pluie', neige = sp.w === 'neige';
  const ciel = nuit ? 0x141a26 : brouil ? 0xdfe3e7 : pluie ? 0xd3dae2 : neige ? 0xc3ccd6 : 0xf3f7fb;
  S.background = new T.Color(ciel); S.fog = new T.Fog(ciel, brouil ? 8 : nuit ? 25 : 70, brouil ? (sp.vis ?? 60) : nuit ? 130 : pluie ? 170 : 260);
  S.add(new T.HemisphereLight(nuit ? 0x54658c : 0xffffff, nuit ? 0x1a1f2b : 0xd9dee5, nuit ? 1.0 : pluie || brouil ? 2.7 : 2.15));
  const sol = new T.DirectionalLight(0xffffff, nuit ? .25 : brouil || pluie ? .7 : 2.1); sol.position.set(-22, 42, 26); sol.castShadow = !brouil; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -48, right: 48, top: 60, bottom: -40, near: 1, far: 140 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; S.add(sol, sol.target);
  const ajoute = (o, x, z, rot = 0, y = 0) => { o.position.set(x, y, z); o.rotation.y = rot; S.add(o); if (o.userData.blinks) R.blinks.push(...o.userData.blinks); return o; };
  const plat = (w, d, k, x, z, y, rot = 0) => { const p = m(new T.PlaneGeometry(w, d), typeof k === 'string' ? X(k) : k, x, y, z, S, false); p.rotation.set(-Math.PI / 2, 0, rot); p.receiveShadow = true; return p; };
  R.ajoute = ajoute; const att = [];
  const env = sp.env ?? 'ville', al = alea(sp.graine ?? 7);
  const solK = env === 'ville' ? 'sol' : 'herbe';
  plat(700, 700, neige ? 'trottoir' : solK, 0, -80, -.06);

  let ego;                                              // {x,z,rot}
  if (sp.r === 'x' || sp.r === 't' || sp.r === 'o') carrefour(); else route();

  // ---- Carrefours (X, T, giratoire) : centre en (0,0), je viens du sud
  function carrefour() {
    const bras = [...'SNEW'].filter(b => !(sp.no ?? '').includes(b)), gir = sp.r === 'o';
    const zebres = sp.pp ?? [], RC = 4.2, base = V + RC, Re = 13.5, ri = 6.2;
    const lig = b => zebres.includes(b) ? 12 : gir ? Re + 1.2 : base + .7; R.ligne = lig;
    for (const b of bras) { const [dx, dz] = DIR[b], L = 95; plat(dx ? L : V * 2, dx ? V * 2 : L, 'route', dx * (L / 2), dz * (L / 2), .004 + (dx ? .001 : 0)); }
    plat(V * 2, V * 2, 'route', 0, 0, .006);
    if (gir) { const c = m(new T.CircleGeometry(Re, 64), X('route'), 0, .008, 0, S, false); c.rotation.x = -Math.PI / 2; c.receiveShadow = true;
      m(cyl(ri, ri, .3, 48), X('trottoir'), 0, .15, 0, S); m(cyl(ri - .5, ri - .5, .34, 48), X('herbe'), 0, .17, 0, S); ajoute(M.arbre(1.1), 0, 0); }
    // îlots d'angle à bords arrondis
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const aX = bras.includes(sx > 0 ? 'E' : 'W'), aZ = bras.includes(sz > 0 ? 'S' : 'N'); coin(sx, sz, aX, aZ, gir ? Re : 0, RC);
    }
    // marquage
    for (const b of bras) {
      const [dx, dz] = DIR[b], h = neg([dx, dz]), r = droite(h), l = lig(b), ax = (sp.ax ?? {})[b] ?? sp.axe ?? 'd';
      const seg = (s1, s2, lat, w, k = 'blanc', y = .02) => { const c = (s1 + s2) / 2, L = Math.abs(s2 - s1); plat(dx ? L : w, dx ? w : L, k, dx * c + r[0] * lat, dz * c + r[1] * lat, y); };
      if (ax === 'c') seg(l, 60, 0, .15); else if (ax === 'd') for (let s = l + 1; s < 80; s += 5) seg(s, s + 2, 0, .13);
      const reg = (sp.lg ?? {})[b]; // 'stop' ligne continue, 'cede' pointillés, 'feu' fins pointillés
      if (reg === 'stop') seg(l, l + .5, V / 2, V - .3); else if (reg === 'cede') for (let q = .35; q < V - .2; q += .75) seg(l, l + .5, q + .1, .45); else if (reg === 'feu') for (let q = .25; q < V - .1; q += .42) seg(l, l + .16, q + .05, .2);
      if (reg === 'sas') { for (let q = .25; q < V - .1; q += .42) { seg(l, l + .16, q + .05, .2); seg(l + 4, l + 4.16, q + .05, .2); } const v = M.toile(128, 128, k => { k.strokeStyle = '#fff'; k.lineWidth = 7; k.beginPath(); k.arc(34, 84, 22, 0, 7); k.moveTo(116, 84); k.arc(94, 84, 22, 0, 7); k.moveTo(34, 84); k.lineTo(52, 46); k.lineTo(84, 46); k.lineTo(94, 84); k.moveTo(52, 46); k.lineTo(64, 84); k.lineTo(84, 46); k.moveTo(84, 46); k.lineTo(80, 32); k.lineTo(94, 32); k.stroke(); }); if (v) plat(2.4, 2.4, new T.MeshBasicMaterial({ map: v, transparent: true }), dx * (l + 2.1) + r[0] * V / 2, dz * (l + 2.1) + r[1] * V / 2, .024, cap(h)); }
      if (zebres.includes(b)) for (let q = -V + .45; q < V; q += 1) seg(8.4, 11, q + .05, .5);
      if (env === 'ville' && sp.fl?.[b]) fleches(sp.fl[b], dx * (l + 5) + r[0] * V / 2, dz * (l + 5) + r[1] * V / 2, cap(h));
    }
    const z0 = sp.z ?? lig('S') + 5.6; ego = { x: V / 2, z: z0, rot: 0 }; R.zEgo = z0;
    // signalisation : au bord droit de la voie d'approche
    for (const [code, b, o = {}] of sp.sg ?? []) {
      if (typeof b === 'number') { att.push(M.panneau(code, { e: 1.1 }).then(p => ajoute(p, b, o.z ?? 0, o.rot ?? 0))); continue; }
      const h = neg(DIR[b]), r = droite(h), d = o.d ?? lig(b) + (gir ? 0 : -.2), lat = V + .75;
      att.push(M.panneau(code, { e: o.e ?? 1.15, y: 2.2 }).then(p => ajoute(p, DIR[b][0] * d + r[0] * lat, DIR[b][1] * d + r[1] * lat, cap(h))));
    }
    for (const b in sp.fx ?? {}) { const h = neg(DIR[b]), r = droite(h), d = lig(b) + .3, lat = V + .7, e = sp.fx[b]; const f = ajoute(M.feuTricolore(e.replace('+', ''), { fleche: e.includes('+') }), DIR[b][0] * d + r[0] * lat, DIR[b][1] * d + r[1] * lat, cap(h)); f.userData.bras = b; }
    for (const b in sp.fp ?? {}) { const h = DIR[b], r = droite(h); for (const s of [-1, 1]) { const f = M.feuPieton(sp.fp[b]); const px = h[0] * 9.6 + r[0] * (V + .5) * s, pz = h[1] * 9.6 + r[1] * (V + .5) * s; ajoute(f, px, pz, cap(neg(s > 0 ? neg(r) : r)) + Math.PI); } }
    // véhicules : [genre, couleur, bras|'A', mouvement|angle, distance, options]
    for (const v of sp.v ?? []) {
      const [k, c, b, mv = 'T', dist, o = {}] = v; const g = fabrique(k, c, { cl: mv === 'D' ? 'D' : mv === 'G' ? 'G' : undefined, ...o });
      if (b === 'A') { const a = mv * Math.PI / 180, ra = dist ?? 9.9; ajoute(g, ra * Math.sin(a), ra * Math.cos(a), cap([Math.cos(a), -Math.sin(a)])); R.mobiles.push({ g, c, k, anneau: a, ra }); }
      else if (b === 'P') ajoute(g, mv, dist, (o.rot ?? 0) * Math.PI / 180);
      else { const h = neg(DIR[b]), r = droite(h), D = dist ?? lig(b) + (g.userData.L ?? 4) / 2 - .2; const lat = (o.lat ?? V / 2); ajoute(g, DIR[b][0] * D + r[0] * lat, DIR[b][1] * D + r[1] * lat, cap(h)); R.mobiles.push({ g, c, k, bras: b, mv, D }); }
    }
    decorCarrefour(bras, gir);
  }
  function coin(sx, sz, aX, aZ, Re, RC) {
    const L = 90, f = (off, r) => { const s = new T.Shape(), a = V + off;
      if (Re) { const Rr = Re + off, t = Math.asin(a / Rr); s.moveTo(a, Rr * Math.cos(t)); s.lineTo(a, L); s.lineTo(L, L); s.lineTo(L, a); s.lineTo(Rr * Math.cos(t), a); s.absarc(0, 0, Rr, t, Math.PI / 2 - t, false); }
      else if (aX && aZ) { s.moveTo(a, a + r); s.lineTo(a, L); s.lineTo(L, L); s.lineTo(L, a); s.lineTo(a + r, a); s.absarc(a + r, a + r, r, -Math.PI / 2, Math.PI, true); }
      else if (aX) { s.moveTo(0, a); s.lineTo(L, a); s.lineTo(L, L); s.lineTo(0, L); } else { s.moveTo(a, 0); s.lineTo(L, 0); s.lineTo(L, L); s.lineTo(a, L); }
      s.closePath(); return s; };
    const pose = (sh, h, k, y) => { const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 14 }); g.rotateX(Math.PI / 2); g.translate(0, h, 0); if (sx * sz < 0) { const ix = g.index; const p = g.attributes.position; /* triangles non indexés : inversion */ g.scale(sx, 1, sz); retourne(g); } else g.scale(sx, 1, sz); g.computeVertexNormals(); const o = m(g, X(k), 0, y, 0, S, false); o.receiveShadow = true; };
    const ville = env === 'ville';
    if (ville) { pose(f(0, RC), .13, 'trottoir', 0); pose(f(2.6, Math.max(RC - 2.6, .6)), .05, 'sol', .1); } else { pose(f(0, RC), .03, 'bord', 0); pose(f(.5, RC), .05, 'herbe', 0); }
  }
  function decorCarrefour(bras, gir) {
    const ville = env === 'ville', off = gir ? 21 : 12.5;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      if (ville) { let p = off; for (let i = 0; i < 3; i++) { const w = 9 + al() * 4, h = 6 + Math.floor(al() * 4) * 3, d = 9 + al() * 3; if (i === 0) ajoute(M.immeuble(w, h, d, al() > .45), sx * (off + w / 2 - 2), sz * (off + d / 2 - 2)); else { ajoute(M.immeuble(d, h, w, 0), sx * (V + 5.6 + d / 2), sz * (p + w / 2)); ajoute(M.immeuble(w, h - (al() > .5 ? 3 : 0), d, 0), sx * (p + w / 2), sz * (V + 5.6 + d / 2)); } p += w + 2.5; } for (let i = 0; i < 2; i++) ajoute(M.arbre(.72), sx * (V + 4.2), sz * (off + 12 + i * 12), al() * 6); }
      else for (let i = 0; i < 12; i++) { const x = V + 7 + al() * 55, z = V + 7 + al() * 55; if (Math.min(x, z) < 11 && Math.max(x, z) < 26) continue; ajoute(M.arbre(.9 + al() * .8, al() > .6), sx * x, sz * z, al() * 6); }
    }
    for (const b of 'SNEW') if (!bras.includes(b) && ville) { const [dx, dz] = DIR[b]; ajoute(M.immeuble(dx ? 9 : 16, 9, dx ? 16 : 9, 0), dx * 13.6, dz * 13.6); }
  }
  // ---- Routes, rues, autoroutes : je roule vers le nord, « devant » se compte en mètres
  function route() {
    const auto = env === 'auto', nl = sp.nl ?? (auto ? 3 : 1), nо = sp.opp ?? (auto ? 3 : 1), el = sp.el ?? 1, sep = sp.sep ?? auto, bau = sp.bau ?? auto;
    const Rv = sp.vir ? sp.vir[0] : 0, s0 = sp.vir ? sp.vir[1] ?? 18 : 1e9, cote = sp.cote;
    const chem = s => { let x = 0, z = -s, a = 0; if (Rv && s > s0) { const t = Math.min((s - s0) / Math.abs(Rv), 2.2), g = Math.sign(Rv); x = g * Math.abs(Rv) * (1 - Math.cos(t)); z = -s0 - Math.abs(Rv) * Math.sin(t); a = g * t; } let y = 0; if (cote) { const u = Math.max(0, s - 6); y = cote > 0 ? 3.6 * Math.sin(Math.min(u / 34, 1) * Math.PI / 2) - (u > 34 ? (u - 34) * .13 : 0) : -(1 - Math.cos(Math.min(u / 110, 1) * Math.PI / 2)) * 9; } return [x, y, z, a]; };
    const P = (lat, s, h = 0) => { const [x, y, z, a] = chem(s); return [x + Math.cos(a) * lat, y + h, z + Math.sin(a) * lat, -a]; };
    R.place = P;
    const ruban = (l1, l2, s1, s2, k, h) => { const n = Math.max(1, Math.ceil((s2 - s1) / (Rv || cote ? 2 : 40))), p = [], ix = []; for (let i = 0; i <= n; i++) { const s = s1 + (s2 - s1) * i / n, a = P(l1, s, h), b = P(l2, s, h); p.push(a[0], a[1], a[2], b[0], b[1], b[2]); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = m(g, X(k), 0, 0, 0, S, false); o.receiveShadow = true; return o; };
    const xD = V, xA = V - V * nl, A = -70, B = 260, med = sep ? (auto ? 3 : 2) : 0, xG = xA - med - V * nо, bw = bau ? 3 : 0, cyc = sp.bc ? 1.7 : 0, pk = sp.pk ? 2.3 : 0;
    ruban(xG - (auto ? 3 : 0), xD + bw + cyc + pk, A, B, 'route', .004);
    const tirets = (x, w, l, vide, k = 'blanc', a = A, b = B) => { for (let s = a; s < b; s += l + vide) ruban(x - w / 2, x + w / 2, s, s + l, k, .02); };
    const cont = (x, w = .15, k = 'blanc', a = A, b = B) => ruban(x - w / 2, x + w / 2, a, b, k, .02);
    // axe
    if (sep) { ruban(xA - med, xA, A, B, auto ? 'bord' : 'herbe', .1); cont(xA + .25, .18); cont(xA - med - .25, .18); if (auto) glissiere(xA - med / 2); }
    else if (nо) { const ax = sp.axe ?? 'd';
      if (ax === 'd') tirets(xA, .14, 3, 7); if (ax === 'c') cont(xA, .16); if (ax === 'cc') { cont(xA - .15, .14); cont(xA + .15, .14); }
      if (ax === 'md') { cont(xA - .15, .14); tirets(xA + .15, .14, 3, 7); } if (ax === 'mc') { cont(xA + .15, .14); tirets(xA - .15, .14, 3, 7); }
      if (ax === 'a') { tirets(xA, .14, 3, 1.33); for (const s of [12, 30, 48]) flecheRab(xA + .1, s); } if (ax === 'dis') tirets(xA, .14, 1.5, 5); }
    for (let i = 1; i < nl; i++) if (sp.vr && i === 1) tirets(V - V, .28, 3, 1.33); else if (sp.lc === i) cont(V - V * i); else tirets(V - V * i, .14, 3, 7);
    for (let i = 1; i < nо; i++) tirets(xA - med - V * i, .14, 3, 7);
    const riv = sp.riv ?? (env === 'ville' ? 'n' : auto ? 'bau' : 'camp');
    if (riv === 'bau') { tirets(xD + .12, .22, 38, 14, 'blanc', -58); if (!auto) cont(xG); else tirets(xG - .12, .22, 38, 14); }
    if (riv === 'camp') { tirets(xD - .15, .18, 3, 3.5); tirets(xG + .15, .18, 3, 3.5); } if (riv === 'c') { cont(xD - .15, .18); cont(xG + .15, .18); }
    if (sp.ins) { ruban(xD, xD + V, -30, 85, 'route', .012); tirets(xD + .1, .3, 3, 3.5, 'blanc', -30, 85); const g = ruban(xD, xD + .01, 85, 110, 'route', .012); biseau(xD, 85, 112); }
    if (sp.bc) { const x1 = xD + .1, x2 = xD + cyc - .1; if (sp.bc === 'v') ruban(x1, x2, A, B, 'velo', .012); tirets(xD + .05, .16, 3, 1.33); velos(xD + cyc / 2 + .05, [9, 30, 55]); }
    if (sp.vr) { txt(sp.vr, V / 2, [14, 45]); }
    // abords
    const bordD = xD + bw + cyc + pk, bordG = xG - (auto ? 3 : 0);
    if (env === 'ville') { const tr = (a, b) => { ruban(a, b, A, B, 'trottoir', .13); }; tr(bordD, bordD + 3); tr(bordG - 3, bordG); ruban(bordD, bordD + .16, A, B, 'bord', .14); ruban(bordG - .16, bordG, A, B, 'bord', .14); }
    else { ruban(bordD, bordD + 1.4, A, B, 'bord', .001); ruban(bordG - 1.4, bordG, A, B, 'bord', .001); if (cote || Rv) { ruban(bordD + 1.4, bordD + 60, A, 120, 'herbe', -.03); ruban(bordG - 60, bordG - 1.4, A, 120, 'herbe', -.03); } }
    if (auto) { glissiere(bordD + .8); glissiere(bordG - .8); }
    ego = { ...xz(P(V - V * (el - 1) - V / 2 + (sp.dec ?? 0), 0)), lat: V - V * (el - 1) - V / 2 + (sp.dec ?? 0) };
    // éléments
    for (const d of [].concat(sp.zb ?? [])) for (let q = xG + .45; q < xD; q += 1) ruban(q, q + .5, d, d + 3, 'blanc', .021);
    for (const [d, k] of sp.tr ?? []) { if (k === 'stop') ruban(xA + .15, xD - .15, d, d + .5, 'blanc', .022); else for (let q = xA + .3; q < xD - .2; q += k === 'feu' ? .42 : .8) ruban(q, q + (k === 'feu' ? .22 : .5), d, d + (k === 'feu' ? .16 : .5), 'blanc', .022); }
    if (sp.dos) { const [x, y, z, a] = P((xG + xD) / 2, sp.dos); const d = m(new T.CylinderGeometry(6, 6, xD - xG, 40, 1, false, -.33, .66), X('route'), 0, 0, 0); const g = new T.Group(); g.add(d); d.rotation.z = Math.PI / 2; d.position.y = -5.84; d.rotation.order = 'ZXY'; ajoute(g, x, z, a, 0); for (let q = xG + .5; q < xD - .4; q += 1.4) { const s = new T.Shape(); s.moveTo(-.35, 0); s.lineTo(.35, 0); s.lineTo(0, -1.2); s.closePath(); const f = m(new T.ShapeGeometry(s), X('blanc'), q, .1, z + 1.75, S, false); f.rotation.x = -Math.PI / 2 + .24; f.scale.y = -1; f.position.z = z + .75; f.position.y = .15; } }
    if (sp.rail) rail(sp.rail);
    if (sp.tun) tunnel(sp.tun);
    for (const [code, d, o = {}] of sp.sg ?? []) { const lat = o.lat ?? (o.g ? bordG - 1 : bordD + (auto ? 2 : env === 'ville' ? .7 : 1.5)); const [x, y, z, a] = P(lat, d); att.push(M.panneau(code, { e: o.e ?? (auto ? 1.7 : 1.15), y: o.h ?? (auto ? 3 : 2.2) }).then(p => { ajoute(p, x, z, a + (o.dos ? Math.PI : 0), y); })); }
    for (const [e, d, o = {}] of sp.fx ?? []) { const [x, y, z, a] = P(o.lat ?? bordD + .7, d); ajoute(M.feuTricolore(e.replace('+', ''), { fleche: e.includes('+') }), x, z, a, y); }
    // véhicules : [genre, couleur, voie, devant, options]
    for (const [k, c, voie, d, o = {}] of sp.v ?? []) {
      const g = fabrique(k, c, o); let lat;
      if (o.lat !== undefined) lat = o.lat; else if (voie === 0) lat = xD + bw + cyc + (pk ? pk / 2 : bw ? -1.5 : 1.3); else if (voie === 'I') lat = xD + V / 2; else if (voie === 'C') lat = xD + cyc / 2 + .05; else lat = voie > 0 ? V - V * (voie - 1) - V / 2 : xA - med + V * voie + V / 2;
      const [x, y, z, a] = P(lat, d); const rot = a + (o.rot !== undefined ? o.rot * Math.PI / 180 : voie < 0 ? Math.PI : 0); ajoute(g, x, z, rot, y + (o.y ?? 0)); if (cote) g.rotation.x = Math.atan2(P(lat, d + 1)[1] - P(lat, d - 1)[1], 2) * (voie < 0 ? -1 : 1);
      R.mobiles.push({ g, c, k, voie, d, lat, o });
    }
    // décor
    if (env === 'ville') { for (const s of [-1, 1]) { let d = -45; while (d < 170) { const w = 9 + al() * 6, h = 6 + Math.floor(al() * 4) * 3, pr = 9; const lat = s > 0 ? bordD + 3.6 + pr / 2 : bordG - 3.6 - pr / 2, [x, y, z, a] = P(lat, d + w / 2); if (!(sp.vide && d < sp.vide[1] && d + w > sp.vide[0])) ajoute(M.immeuble(pr, h, w, al() > .7 ? 0 : 0), x, z, a, y); d += w + (al() > .75 ? 4 : .6); } for (let t = 8; t < 120; t += 17) { const [x, y, z] = P(s > 0 ? bordD + 2.1 : bordG - 2.1, t + (s > 0 ? 0 : 7)); if (!sp.nu) ajoute(M.arbre(.62), x, z, t, y); } } }
    else { const n = sp.bois ? 130 : 70; for (let i = 0; i < n; i++) { const s = al() > .5 ? 1 : -1, d = -30 + al() * 200, e = (sp.bois ? 5 : auto ? 9 : 6) + al() * al() * 60, [x, y, z] = P(s > 0 ? bordD + e : bordG - e, d); if (Rv && dansRoute(x, z)) continue; ajoute(M.arbre(.9 + al() * .8, env === 'mont' || al() > .65), x, z, i, y - .05); }
      if (env === 'mont') for (let i = 0; i < 9; i++) { const k = m(new T.ConeGeometry(40 + al() * 35, 55 + al() * 50, 5), mat(0xdfe5ec, { flatShading: true, roughness: 1 }), -170 + i * 42, 15, -210 - al() * 40, S, false); k.rotation.y = al() * 3; } }
    function dansRoute(x, z) { for (let s = 0; s < 200; s += 4) { const p = P(0, s); if (Math.hypot(p[0] - x, p[2] - z) < 9) return true; } return false; }
    function glissiere(lat) { const g = new T.Group(); const n = Rv ? 60 : 1; for (let i = 0; i < n; i++) { const a = A + (B - A) * i / n, b = A + (B - A) * (i + 1) / n, p = P(lat, a), q = P(lat, b), L = Math.hypot(q[0] - p[0], q[2] - p[2]); const o = m(new T.BoxGeometry(.08, .3, L), mat(0xc4cad1, { metalness: .3, roughness: .5 }), (p[0] + q[0]) / 2, .62, (p[2] + q[2]) / 2, S); o.rotation.y = Math.atan2(q[0] - p[0], q[2] - p[2]); } for (let s = A; s < 130; s += 4) { const p = P(lat, s); m(box(.08, .6, .08), mat(0xaab1b9), p[0], .3, p[2], S, false); } }
    function biseau(x, a, b) { const p = [x, .012, -a, x + V, .012, -a, x, .012, -b], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m(g, X('route'), 0, 0, 0, S, false); }
    function flecheRab(x, s) { const f = new T.Shape(); [[.35, 0], [.55, 0], [.55, 2.6], [.95, 2.6], [.95, 2.2], [1.6, 3.1], [.95, 4], [.95, 3.4], [.35, 3.4]].forEach((p, i) => i ? f.lineTo(...p) : f.moveTo(...p)); const o = m(new T.ShapeGeometry(f), X('blanc'), x - .6, .022, -s, S, false); o.rotation.x = -Math.PI / 2; }
    function velos(x, L) { const t = toile(128, 128, k => { k.strokeStyle = '#fff'; k.lineWidth = 8; k.beginPath(); k.arc(34, 84, 22, 0, 7); k.moveTo(116, 84); k.arc(94, 84, 22, 0, 7); k.moveTo(34, 84); k.lineTo(52, 46); k.lineTo(84, 46); k.lineTo(94, 84); k.moveTo(52, 46); k.lineTo(64, 84); k.lineTo(84, 46); k.stroke(); }); if (t) for (const s of L) { const p = P(x, s); plat(1.3, 2, new T.MeshBasicMaterial({ map: t, transparent: true }), p[0], p[2], .026); } }
    function txt(s, x, L) { const t = toile(256, 256, k => { k.fillStyle = '#fff'; k.font = '900 120px Overpass,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(s, 128, 128, 250); }); if (t) for (const d of L) { const p = P(x, d); plat(2.6, 5, new T.MeshBasicMaterial({ map: t, transparent: true }), p[0], p[2], .026); } }
    function rail(o) { const d = o.d ?? 22; plat(200, 4.4, 'ballast', 0, -d, .0); plat(xD - xG, 4.6, 'route', (xD + xG) / 2, -d, .012); for (const q of [-.72, .72]) m(box(200, .1, .09), X('rail'), 0, .035, -d + q, S, false);
      const bar = (lat, dir, z) => { const p = P(lat, d + z); m(cyl(.09, .09, 1.1, 10), mat(0xffffff), p[0], .55, p[2], S); if (o.b !== undefined) { const L = (nl * V) - .2, g = new T.Group(); for (let i = 0; i < 6; i++) m(box(L / 6, .11, .07), mat(i % 2 ? 0xffffff : 0xd8161b), dir * (i + .5) * L / 6, 0, 0, g); g.position.set(p[0], 1.05, p[2]); g.rotation.z = dir * (1 - o.b) * 1.35; S.add(g); }
        if (o.f) { const f = new T.Group(); m(cyl(.05, .05, 2.5, 10), mat(0xffffff), 0, 1.25, 0, f); m(new T.CircleGeometry(.36, 28), mat(0x17191c), 0, 2.35, 0, f, false); const l = m(new T.CircleGeometry(.17, 24), o.f === 1 ? lum(0xff1d12) : mat(0x5a1512), 0, 2.35, .02, f, false); f.position.set(p[0] + Math.sign(dir) * -.55, 0, p[2]); if (dir > 0) f.rotation.y = Math.PI; S.add(f); if (o.f === 1) R.blinks.push(l); } };
      bar(xD + .45, -1, -3.6); bar(xG - .45, 1, 3.6);
      if (o.train) { const g = new T.Group(); for (let i = 0; i < 3; i++) { m(box(17, 3, 2.7), mat(i ? 0xe9ecf0 : 0x1c4fd6), i * 17.6, 2.1, 0, g); m(box(15, .9, 2.74), mat(0x20262f), i * 17.6, 2.7, 0, g, false); } ajoute(g, o.train, -d); } }
    function tunnel(d) { const w = (xD - xG) / 2 + 3, c = (xD + xG) / 2, s = new T.Shape(); s.moveTo(-60, 0); s.lineTo(60, 0); s.lineTo(60, 20); s.lineTo(-60, 20); s.closePath(); const h = new T.Path(); h.moveTo(-w, 0); h.lineTo(-w, 3.4); h.absarc(0, 3.4, w, Math.PI, 0, true); h.lineTo(w, 0); h.closePath(); s.holes.push(h); m(new T.ShapeGeometry(s), mat(0xdfe3e8), c, 0, -d, S); const t = m(new T.CylinderGeometry(w, w, 150, 28, 1, true, 0, Math.PI), mat(0x6d747e, { side: T.BackSide, roughness: 1 }), c, 3.4, -d - 75, S, false); t.rotation.set(0, 0, 0); t.rotation.x = -Math.PI / 2; t.rotation.z = 0; t.rotation.order = 'YXZ'; t.rotation.y = 0; t.geometry.rotateY(-Math.PI / 2); for (const q of [-w, w]) { const k = m(new T.PlaneGeometry(150, 3.4), mat(0x6d747e, { side: 2, roughness: 1 }), c + q, 1.7, -d - 75, S, false); k.rotation.y = Math.PI / 2; } for (let i = 0; i < 14; i++) for (const q of [-2, 2]) m(box(.35, .08, 2.6), lum(0xfff0c4), c + q, 3.4 + w - .7, -d - 4 - i * 9, S, false); }
  }
  function fleches(k, x, z, rot) { const L = { T: [[-.09, -1.6], [.09, -1.6], [.09, .5], [.35, .5], [0, 1.6], [-.35, .5], [-.09, .5]], D: [[-.09, -1.6], [.09, -1.6], [.09, .35], [.4, .35], [.4, .02], [1.05, .5], [.4, .98], [.4, .62], [-.09, .62]] }; L.G = L.D.map(([a, b]) => [-a, b]).reverse(); for (const c of k) { const s = new T.Shape(); L[c].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const o = m(new T.ShapeGeometry(s), X('blanc'), x, .024, z, S, false); o.rotation.set(-Math.PI / 2, 0, rot); o.scale.setScalar(1.25); } }

  // piétons et objets libres : [genre, couleur, x, z(monde), cap en degrés, options]
  for (const [k, c, x, z, rot = 0, o = {}] of sp.o ?? []) { const g = ajoute(fabrique(k, c, o), x, z, rot * Math.PI / 180, o.y ?? 0); R.mobiles.push({ g, c, k, libre: 1, o }); }
  R.ego = ego;
  R.moi = fabrique(sp.moi?.[0] ?? 'voiture', sp.moi?.[1] ?? 'bleu', { cl: sp.cg, ...(sp.moi?.[2] ?? {}) }); R.moi.position.set(ego.x, ego.y ?? 0, ego.z); R.moi.visible = false; S.add(R.moi); if (sp.att) { const t = M.remorque(sp.att, 'blanc'); t.position.set(0, 0, sp.att === 'caravane' ? 5.4 : 4); R.moi.add(t); }
  if (R.moi.userData.blinks) R.blinks.push(...R.moi.userData.blinks);
  if (nuit) { const p = sp.phares ?? 'croisement', L = new T.SpotLight(0xfff4d8, p === 'route' ? 900 : 420, p === 'route' ? 130 : 42, p === 'route' ? .5 : .62, .7, 1.4); L.position.set(ego.x, .9, ego.z - 2); L.target.position.set(ego.x + .4, 0, ego.z - (p === 'route' ? 60 : 16)); if (p !== 'aucun') S.add(L, L.target); for (const o of R.mobiles) if (!o.libre && o.k !== 'pieton') { /* phares et feux arrière visibles la nuit */ const c = [-.6, .6]; for (const s of c) { m(box(.3, .15, .05), lum(0xfff8dc), s, .7, -(o.g.userData.L ?? 4) / 2 - .02, o.g, false); m(box(.28, .16, .05), lum(0xd8150f), s, .78, (o.g.userData.L ?? 4) / 2 + .02, o.g, false); } } }
  if (pluie || neige) { const n = neige ? 700 : 900, p = []; for (let i = 0; i < n; i++) { const x = ego.x + (al() - .5) * 30, y = al() * 12, z = ego.z - 2 - al() * 34; if (neige) p.push(x, y, z); else p.push(x, y, z, x + .04, y - .55, z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); S.add(neige ? new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: .13 })) : new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x8fa0b3, transparent: true, opacity: .55 }))); }
  await Promise.all(att); return R;
}
const xz = p => ({ x: p[0], y: p[1], z: p[2] });
function retourne(g) { const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } g.attributes.position = n.attributes.position; g.deleteAttribute?.('uv'); g.deleteAttribute?.('normal'); }
export function alea(g) { let a = g >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---- Caméras
export function camera(R, vue, ratio) {
  const sp = R.spec, e = R.ego, c = new T.PerspectiveCamera(56, ratio, .1, 600);
  R.moi.visible = vue !== 'pov' && vue !== 'retro' && vue !== 'retroG' && vue !== 'retroD' && !sp.sansmoi;
  if (vue === 'pov') { const y = (sp.cy ?? 1.42) + (e.y ?? 0); c.position.set(e.x - .32, y, e.z + .15); const a = (sp.reg ?? 0) * Math.PI / 180, large = 'xto'.includes(sp.r); c.fov = 2 * Math.atan((large ? .97 : .8) / ratio) * 180 / Math.PI; c.lookAt(e.x - .32 + Math.sin(a) * 20, y - .9 + (sp.haut ?? 0), e.z + .15 - Math.cos(a) * 20); }
  else if (vue === 'retro') { c.fov = 24; c.position.set(e.x, 1.5, e.z + 1.6); c.lookAt(e.x, .9, e.z + 30); }
  else if (vue === 'retroD') { c.fov = 26; c.position.set(e.x + 1, 1.15, e.z - .6); c.lookAt(e.x + 4.6, .75, e.z + 22); }
  else if (vue === 'retroG') { c.fov = 26; c.position.set(e.x - 1, 1.15, e.z - .6); c.lookAt(e.x - 4.6, .75, e.z + 22); }
  else { const [dx, dy, dz, tx, tz] = sp.dr ?? (sp.r === 'o' ? [6, 33, 37, 0, 2.5] : 'xt'.includes(sp.r) ? [8, 25, 30, .5, 4.2] : [-11, 11, 13, .5, -9]); const bx = 'xto'.includes(sp.r) ? 0 : e.x, bz = 'xto'.includes(sp.r) ? 0 : e.z; c.fov = 42; if (ratio < 1.45) c.fov = 47; c.position.set(bx + dx, dy, bz + dz); c.lookAt(bx + tx, 0, bz + tz); }
  c.updateProjectionMatrix(); return c;
}
