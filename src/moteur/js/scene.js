// Construction d'une situation de conduite à partir d'une description courte.
// Voir data/scenes.js pour les descriptions, et LISEZMOI.md pour la grammaire.
import { T, mat, m, box, cyl, sph, lum, toile, compacter, TEINTES } from './modeles.js';
import * as M from './modeles.js'; import * as D from './decor.js'; import * as MODELES from './modeles.js'; import * as DECOR from './decor.js'; import { Lot, mv } from './lot.js';

export const V = 3.5;                                   // largeur d'une voie
export const DIR = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
const droite = ([x, z]) => [-z, x];                     // droite d'un cap (x,z)
const neg = ([x, z]) => [-x, -z];
export const cap = ([x, z]) => Math.atan2(-x, -z);
export const sortie = (bras, mv) => { const h = neg(DIR[bras]); const s = mv === 'D' ? droite(h) : mv === 'G' ? neg(droite(h)) : h; return Object.keys(DIR).find(k => DIR[k][0] === s[0] && DIR[k][1] === s[1]); };

/* Surfaces : un grain calculé d'après la position au sol évite l'aplat de couleur, sans aucune image à charger. */
const BRUIT = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
function surface(couleur, { tache = .1, grain = .1, dalle = 0, neige = 0, trace = 0, r = .95 } = {}) {
  const q = new T.MeshStandardMaterial({ color: couleur, roughness: r });
  q.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSol;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSol=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSol;' + BRUIT).replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 p=vSol.xz+vec2(0.,vSol.y*1.3); float d=length(vViewPosition), pres=1.-smoothstep(7.,30.,d);
        float t=n2(p*.16)*.6+n2(p*.55)*.4; diffuseColor.rgb*=1.+${tache.toFixed(3)}*(t*2.-1.);
        diffuseColor.rgb*=1.+${grain.toFixed(3)}*pres*(n2(p*9.)*1.2+n2(p*23.)*.8-1.);
        ${dalle ? `vec2 g=abs(fract(p/${dalle.toFixed(2)})-.5); float j=smoothstep(.485,.497,max(g.x,g.y))*(1.-smoothstep(5.,24.,d)); diffuseColor.rgb*=1.-.2*j;` : ''}
        ${neige ? `float w=smoothstep(${(1 - neige).toFixed(2)},${(1.18 - neige).toFixed(2)},n2(p*.5)*.6+n2(p*1.9)*.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.98),w);` : ''} }`);
  };
  q.customProgramCacheKey = () => [tache, grain, dalle, neige].join(); return q;
}
const MAT = {
  sol: w => surface(w === 'neige' ? 0xe9eef3 : 0xb9b4a8, { tache: .08 }), trottoir: w => surface(w === 'neige' ? 0xe3e8ee : 0xc4c0b8, { dalle: 1.1, tache: .06, neige: w === 'neige' ? .7 : 0, r: w === 'pluie' ? .5 : .95 }), bord: w => surface(w === 'neige' ? 0xdfe5eb : 0xa8a59d, { tache: .12 }), bas: w => surface(w === 'neige' ? 0xe4eaf0 : 0x9b9384, { tache: .18, grain: .22 }),
  route: w => surface(w === 'pluie' ? 0x33373d : 0x56595e, { tache: .09, grain: .13, neige: w === 'neige' ? .62 : 0, r: w === 'pluie' ? .22 : .96 }), blanc: () => new T.MeshStandardMaterial({ color: 0xf6f6f2, roughness: .85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
  herbe: w => surface(w === 'neige' ? 0xeef3f7 : 0x7fa34c, { tache: .2, grain: .16 }), jaune: () => new T.MeshStandardMaterial({ color: 0xf5bd00, roughness: .8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), rail: () => mat(0x7d848c, { metalness: .6, roughness: .3 }), velo: () => surface(0x4f8f63, { tache: .06 }), ballast: () => surface(0x8b857c, { tache: .15, grain: .4 }),
  ble: w => surface(w === 'neige' ? 0xe9eff4 : 0xd3b45c, { tache: .12, grain: .2 }), labour: w => surface(w === 'neige' ? 0xe4ebf1 : 0x8d6b4a, { tache: .14, grain: .24 }), colza: w => surface(w === 'neige' ? 0xecf1f5 : 0xa9b83f, { tache: .1, grain: .2 }), pre: w => surface(w === 'neige' ? 0xf0f4f8 : 0x92b45a, { tache: .16 })
};
const mats = {};

const FAB = new Map();
export function fabrique(kind, c, o = {}) { let g = brut(kind, c, o); if (!['cone', 'boule', 'carton', 'triangle'].includes(kind)) g = compacter(g); g.userData.genre = [kind, c, o]; return g; }
function brut(kind, c, o) {
  switch (kind) {
    case 'voiture': return M.voiture(c, o);
    case 'taxi': return M.voiture(c, { ...o, f: 'b', taxi: 1 });
    case 'police': return M.voiture('blanc', { ...o, f: 's', gyro: 1, police: 1 });
    case 'utilitaire': return M.utilitaire(c, o);
    case 'ambulance': return M.utilitaire('blanc', { gyro: 1, croix: 1, ...o });
    case 'pompiers': { const g = M.camion('rouge', { ...o, L: 5.2, disque: 0 }), z = 5.2; for (const s of [-1, 1]) { m(box(.03, .3, z), mat(0xf5d21a), s * 1.24, 1.75, .95, g, false); for (let i = 0; i < 3; i++) m(box(.03, 1.25, 1.4), mat(0xaab1b8, { roughness: .4 }), s * 1.24, 2.7, -.75 + i * 1.6, g, false); m(box(.08, .06, 4.6), mat(0xc4c9cf), s * .35, 3.8, 1, g, false); } for (let i = 0; i < 9; i++) m(box(.7, .05, .05), mat(0xc4c9cf), 0, 3.8, -1.1 + i * .52, g, false); m(box(2.2, .22, .03), mat(0xf5f5f5), 0, 1.02, -3.76, g, false); for (const s of [-1, 1]) { const b = m(box(.5, .2, .3), lum(0x1b6bff), s * .7, 3.12, -2.9, g, false); if (s > 0) b.userData.phase = 1; (g.userData.blinks ??= []).push(b); } return g; }
    case 'camion': return M.camion(c, o);
    case 'semi': return M.semi(c, o);
    case 'bus': return M.bus(c, o);
    case 'tram': return M.tram(c);
    case 'tracteur': return M.tracteur(c, o);
    case 'moto': return M.moto(c, o);
    case 'velo': return M.velo(c, o); case 'fauteuil': return M.fauteuil(c, o);
    case 'trottinette': return M.trottinette(c, o);
    case 'pieton': return M.pieton(c, o);
    case 'agent': return M.pieton(0x4a74c4, { gants: 1, arret: 1, casquette: 1, gilet: 0xd9f03a, bas: 0x1c2740, robe: false, long: false, sac: false, n: 1, agent: 'A', ...o });
    case 'ouvrier': return M.pieton(0xee7412, { gilet: 0xf26a12, casqueCh: 1, bas: 0xe0641a, robe: false, long: false, sac: false, n: 3, ...o });
    case 'remorque': return M.remorque(o.t ?? 'caravane', c);
    case 'animal': return M.animal(o.t ?? 'chevreuil', o);
    case 'cone': return M.cone(); case 'triangle': return M.triangle(); case 'eq': return M.equipement(o.t, o);
    case 'boule': return m(sph(.18), mat(M.COULEURS[c] ?? 0xd8161b), 0, .18, 0);
    case 'carton': { const g = new T.Group(); m(box(.8, .6, .7), mat(0xb98a52), 0, .3, 0, g); m(box(.82, .02, .12), mat(0xd8c08c), 0, .61, 0, g, false); return g; }
  }
  throw new Error('objet inconnu ' + kind);
}
// Trafic d'ambiance : toujours dans des teintes neutres, jamais une couleur citée par une question.
function passant(kind, teinte, o = {}) { const k = kind + teinte + JSON.stringify(o); if (!FAB.has(k)) FAB.set(k, fabrique(kind, teinte, o)); const g = FAB.get(k).clone(true); g.userData = { L: FAB.get(k).userData.L, l: FAB.get(k).userData.l, genre: [kind, teinte, o] }; return g; }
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

// Avec { journal: true }, rend aussi R.journal : tout ce qui est posé dans la scène, en mètres (sert à outils/export-scenes.mjs).
const plate = v => Array.isArray(v) ? v.map(plate) : v?.isObject3D || v?.isMatrix4 ? undefined : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x !== 'function' && typeof x !== 'object')) : typeof v === 'function' ? undefined : v;
const note = (J, X, type) => new Proxy(X, { get: (o, n) => typeof o[n] !== 'function' ? o[n] : (...a) => {
  const r = o[n](...a); if (type === 'decor') { if (n === 'repere') r.elements && REPERES.set(r, a); else J.push({ t: 'decor', quoi: n, a: a.map(v => REPERES.get(v) ?? (Array.isArray(v) || v instanceof Lot || v?.isScene ? undefined : plate(v))).filter(v => v !== undefined && !(v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length)) }); return r; }
  const marque = g => { g.userData.genre = [n, '', { a: a.map(plate) }]; return g; }; return ['panneau'].includes(n) ? r.then(marque) : ['feuTricolore', 'feuPieton'].includes(n) ? marque(r) : r;
} });
const REPERES = new WeakMap();
export async function construire(sp, { journal } = {}) {
  const J = journal ? [] : null, M = J ? note(J, MODELES, 'modele') : MODELES, D = J ? note(J, DECOR, 'decor') : DECOR;
  const S = new T.Scene(), R = { scene: S, blinks: [], mobiles: [], ambiants: [], spec: sp, journal: J };
  const nuit = sp.w === 'nuit', brouil = sp.w === 'brouillard', pluie = sp.w === 'pluie', neige = sp.w === 'neige';
  const env = sp.env ?? 'ville', gr = sp.graine ?? [...JSON.stringify([sp.r, sp.v, sp.sg, sp.o, sp.fx])].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) % 9973, al = alea(gr), av = alea(gr * 31 + 5), vie = sp.vie ?? 1, meteo = pluie ? 'pluie' : neige ? 'neige' : '';
  const X = k => mats[k + meteo] ??= MAT[k](meteo);
  const cielH = nuit ? 0x0b1120 : brouil ? 0xcfd5da : pluie ? 0x8a99a8 : neige ? 0xaebccb : 0x4a90d2, cielB = nuit ? 0x27324a : brouil ? 0xd6dbdf : pluie ? 0xbcc6cf : neige ? 0xd3dce5 : 0xd4e8f5;
  S.fog = new T.Fog(cielB, brouil ? 6 : nuit ? 25 : 90, brouil ? (sp.vis ?? 60) : nuit ? 130 : pluie ? 190 : 330); if (brouil) S.background = new T.Color(cielB); else D.ciel(S, { haut: cielH, bas: cielB, nuages: !nuit && !pluie && !neige, etoiles: nuit, al });
  S.add(new T.HemisphereLight(nuit ? 0x54658c : 0xeaf3ff, nuit ? 0x1a1f2b : 0xb5ad9b, nuit ? 1.0 : pluie || brouil || neige ? 2.7 : 1.95));
  const sol = new T.DirectionalLight(nuit ? 0xbfd0ff : 0xfff1dc, nuit ? .25 : brouil || pluie ? .5 : neige ? .9 : 2.5); sol.position.set(-22, 42, 26); sol.castShadow = !brouil && !nuit; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -48, right: 48, top: 60, bottom: -40, near: 1, far: 140 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .035; S.add(sol, sol.target);
  const ajoute = (o, x, z, rot = 0, y = 0) => { J?.push({ t: 'objet', o }); o.position.set(x, y, z); o.rotation.y = rot; S.add(o); if (o.userData.blinks) R.blinks.push(...o.userData.blinks); return o; };
  const plat = (w, d, k, x, z, y, rot = 0) => { J?.push({ t: 'plat', m: typeof k === 'string' ? k : 'special', w, d, x, z, y, rot }); const p = m(new T.PlaneGeometry(w, d), typeof k === 'string' ? X(k) : k, x, y, z, S, false); p.rotation.set(-Math.PI / 2, 0, rot); p.receiveShadow = true; return p; };
    R.ajoute = ajoute; const att = [], ville = env === 'ville', L = new Lot(), FE = new Lot(), ens = []; if (nuit) L.lum = new Lot();
  plat(900, 900, neige ? 'herbe' : ville ? 'sol' : 'herbe', 0, -80, sp.cote < 0 ? -40 : -.06);

  /* Ambiance : piétons sur les trottoirs, trafic, sans jamais toucher à ce que la question montre. */
  let np = Math.floor(av() * 5); const HABITS = [0x3f5f8a, 0x8c4a52, 0x4f7358, 0xb89a62, 0x59606b, 0xa8b4bd, 0x7a5c86, 0xc77b58, 0x2f4858];
  const promeneur = (x, z, ang, course, o = {}) => { const g = fabrique('pieton', HABITS[Math.floor(av() * HABITS.length)], { n: np++, ...o }); ajoute(g, x, z, ang, ville ? .13 : 0); if (g.userData.marche) R.ambiants.push({ g, x, z, ang, course, ph: av() * 6, v: 1.05 + av() * .4 }); return g; };
  const libreAutour = (x, z, r = 3.2) => R.mobiles.every(o => Math.hypot(o.g.position.x - x, o.g.position.z - z) > r);

  // Une façade ne doit jamais se trouver entre une caméra et la scène.
  const vues = []; const masque = (x, z, r, h) => vues.some(([a, b]) => { for (let t = 0; t <= 1; t += .04) { const px = a[0] + (b[0] - a[0]) * t, py = a[1] * (1 - t), pz = a[2] + (b[1] - a[2]) * t; if (Math.hypot(px - x, pz - z) < r && py < h + 1.5) return true; } return false; });
  const vueDrone = (ex, ez, cr) => { const [dx, dy, dz, tx, tz] = sp.dr ?? (sp.r === 'o' ? [6, 33, 37, 0, 2.5] : cr ? [8, 25, 30, .5, 4.2] : [-11, 11, 13, .5, -9]); vues.push([[ex + dx, dy, ez + dz], [ex + tx, ez + tz]]); };

  let ego;                                              // {x,z,rot}
  if (sp.r === 'x' || sp.r === 't' || sp.r === 'o') carrefour(); else route();

  // ---- Carrefours (X, T, giratoire) : centre en (0,0), je viens du sud
  function carrefour() {
    const bras = [...'SNEW'].filter(b => !(sp.no ?? '').includes(b)), gir = sp.r === 'o';
    const zebres = sp.pp ?? [], RC = 4.2, base = V + RC, Re = 13.5, ri = 6.2;
    const lig = b => zebres.includes(b) ? 12 : gir ? Re + 1.2 : base + .7; R.ligne = lig;
    for (const b of bras) { const [dx, dz] = DIR[b], L = 150; plat(dx ? L : V * 2, dx ? V * 2 : L, b === sp.terre ? 'labour' : 'route', dx * (L / 2 + (b === sp.terre ? V : 0)), dz * (L / 2), .004 + (dx ? .001 : 0)); }
    plat(V * 2, V * 2, 'route', 0, 0, .006);
    if (gir) { const c = m(new T.CircleGeometry(Re, 64), X('route'), 0, .008, 0, S, false); c.rotation.x = -Math.PI / 2; c.receiveShadow = true;
      m(cyl(ri + .9, ri + .9, .12, 48), surfacePave(), 0, .06, 0, S); m(cyl(ri, ri, .34, 48), X('trottoir'), 0, .17, 0, S); m(cyl(ri - .3, ri - .3, .4, 48), X('herbe'), 0, .2, 0, S); D.arbre(L, 0, .4, 0, 1.0, al, 'ville'); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; D.buisson(L, Math.cos(a) * 3.3, .35, Math.sin(a) * 3.3, .7, al); L.s([0xe0574e, 0xf5c02a, 0xe67fb0, 0xffffff][i % 4], Math.cos(a + .2) * 4.4, .5, Math.sin(a + .2) * 4.4, .22, .16, .22, 6); } ringMarque(Re); }
    // îlots d'angle à bords arrondis
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const aX = bras.includes(sx > 0 ? 'E' : 'W'), aZ = bras.includes(sz > 0 ? 'S' : 'N'); coin(sx, sz, aX, aZ, gir ? Re : 0, RC);
    }
    // marquage
    for (const b of bras) {
      if (b === sp.terre || (sp.garage && b === 'S')) continue;
      const [dx, dz] = DIR[b], h = neg([dx, dz]), r = droite(h), l = lig(b), ax = (sp.ax ?? {})[b] ?? sp.axe ?? 'd';
      const seg = (s1, s2, lat, w, k = 'blanc', y = .02) => { const c = (s1 + s2) / 2, L = Math.abs(s2 - s1); plat(dx ? L : w, dx ? w : L, k, dx * c + r[0] * lat, dz * c + r[1] * lat, y); };
      const reg = (sp.lg ?? {})[b]; // 'stop' ligne continue, 'cede' pointillés, 'feu' fins pointillés
      if (ax === 'c') seg(l, 60, 0, .15); else if (ax === 'd') { let s = l + .8; if (reg === 'stop' || reg === 'cede' || reg === 'feu') { seg(s, s + 10, 0, .13); s += 13; } for (; s < 95; s += 6.5) seg(s, s + 1.5, 0, .13); }
      if (reg === 'stop') seg(l, l + .5, V / 2, V - .2); else if (reg === 'cede') for (let q = .15; q < V - .3; q += 1) seg(l, l + .5, q + .25, .5); else if (reg === 'feu') for (let q = .1; q < V - .3; q += 1) seg(l, l + .15, q + .25, .5);
      if (reg === 'sas') { for (let q = .1; q < V - .3; q += 1) { seg(l, l + .15, q + .25, .5); seg(l + 4, l + 4.15, q + .25, .5); } const v = M.toile(128, 128, logoVelo); if (v) plat(2.2, 2.2, new T.MeshBasicMaterial({ map: v, transparent: true }), dx * (l + 2.1) + r[0] * V / 2, dz * (l + 2.1) + r[1] * V / 2, .024, cap(h)); }
      if (zebres.includes(b)) for (let q = -V + .25; q < V - .2; q += 1.05) seg(8.2, 11, q + .25, .5);
      if (sp.tramv && dx) { for (const w of [-1.75, 1.75]) for (const q of [-.72, .72]) { plat(150, .26, 'bord', dx * 75, w + q, .022); plat(150, .1, new T.MeshStandardMaterial({ color: 0xdfe5ea, metalness: .3, roughness: .3 }), dx * 75, w + q, .034); } }
      if (ville && sp.fl?.[b]) fleches(sp.fl[b], dx * (l + 5) + r[0] * V / 2, dz * (l + 5) + r[1] * V / 2, cap(h));
    }
    const z0 = sp.z ?? lig('S') + (gir ? 5.6 : 8.2); ego = { x: V / 2, z: z0, rot: 0 }; R.zEgo = z0; vueDrone(0, 0, 1);
    if (sp.garage) { plat(V * 2, 3.4, 'trottoir', 0, V + 2, .05); plat(V * 2 + 2, 90, 'sol', 0, V + 48.7, .045); for (const q of [-1, 1]) { L.b(0xd8d2c5, q * (V + .15), 1.1, V + 13, .3, 2.2, 14); L.b(0x8f8a7e, q * (V + .15), 2.25, V + 13, .4, .12, 14.1); L.b(0xe9e3d6, q * (V + .15), 1.3, V + 5.8, .6, 2.6, .6); } L.b(0x1c49a8, V + .1, 2.0, V + 5.48, .5, .5, .05); }
    // signalisation : au bord droit de la voie d'approche
    for (const [code, b, o = {}] of sp.sg ?? []) {
      if (typeof b === 'number') { att.push(M.panneau(code, { e: 1.1, ...o }).then(p => ajoute(p, b, o.z ?? 0, o.rot ?? 0))); continue; }
      const h = neg(DIR[b]), r = droite(h), d = o.d ?? lig(b) + (gir ? 0 : -.2), lat = V + .75;
      att.push(M.panneau(code, { e: o.e ?? 1.15, y: 2.3 }).then(p => ajoute(p, DIR[b][0] * d + r[0] * lat, DIR[b][1] * d + r[1] * lat, cap(h))));
    }
    for (const b in sp.fx ?? {}) { const h = neg(DIR[b]), r = droite(h), d = lig(b) + .3, lat = V + .7, e = sp.fx[b]; const f = ajoute(M.feuTricolore(e.replace('+', ''), { fleche: e.includes('+'), repete: 1 }), DIR[b][0] * d + r[0] * lat, DIR[b][1] * d + r[1] * lat, cap(h)); f.userData.bras = b; }
    for (const b in sp.fp ?? {}) { const h = DIR[b], r = droite(h); for (const s of [-1, 1]) { const f = M.feuPieton(sp.fp[b]); const px = h[0] * 9.6 + r[0] * (V + .5) * s, pz = h[1] * 9.6 + r[1] * (V + .5) * s; ajoute(f, px, pz, cap(neg(s > 0 ? neg(r) : r)) + Math.PI); } }
    // véhicules : [genre, couleur, bras|'A', mouvement|angle, distance, options]
    for (const v of sp.v ?? []) {
      const [k, c, b, mv = 'T', dist, o = {}] = v; const g = fabrique(k, c, { cl: mv === 'D' ? 'D' : mv === 'G' ? 'G' : undefined, ...o });
      if (b === 'A') { const a = mv * Math.PI / 180, ra = dist ?? 9.9; ajoute(g, ra * Math.sin(a), ra * Math.cos(a), cap([Math.cos(a), -Math.sin(a)])); R.mobiles.push({ g, c, k, anneau: a, ra }); }
      else if (b === 'P') { ajoute(g, mv, dist, (o.rot ?? 0) * Math.PI / 180); R.mobiles.push({ g, c, k, pose: 1 }); }
      else { const h = neg(DIR[b]), r = droite(h), D = dist ?? lig(b) + (g.userData.L ?? 4) / 2 - .2; const lat = (o.lat ?? V / 2); ajoute(g, DIR[b][0] * D + r[0] * lat, DIR[b][1] * D + r[1] * lat, cap(h)); R.mobiles.push({ g, c, k, bras: b, mv, D }); }
    }
    decorCarrefour(bras, gir, zebres);
  }
  function surfacePave() { return mats['pave' + meteo] ??= surface(neige ? 0xe6ebf0 : 0xa2695a, { dalle: .35, tache: .1 }); }
  function ringMarque(Re) { for (const b of ['S', 'E', 'N', 'W']) if (!(sp.no ?? '').includes(b) && !(sp.lg ?? {})[b] && sp.lg) { /* sans ligne */ } }
  function coin(sx, sz, aX, aZ, Re, RC) { J?.push({ t: 'coin', sx, sz, aX, aZ, Re, RC });
    const L = 130, f = (off, r) => { const s = new T.Shape(), a = V + off;
      if (Re) { const Rr = Re + off, t = Math.asin(a / Rr); s.moveTo(a, Rr * Math.cos(t)); s.lineTo(a, L); s.lineTo(L, L); s.lineTo(L, a); s.lineTo(Rr * Math.cos(t), a); s.absarc(0, 0, Rr, t, Math.PI / 2 - t, false); }
      else if (aX && aZ) { s.moveTo(a, a + r); s.lineTo(a, L); s.lineTo(L, L); s.lineTo(L, a); s.lineTo(a + r, a); s.absarc(a + r, a + r, r, -Math.PI / 2, Math.PI, true); }
      else if (aX) { s.moveTo(0, a); s.lineTo(L, a); s.lineTo(L, L); s.lineTo(0, L); } else { s.moveTo(a, 0); s.lineTo(L, 0); s.lineTo(L, L); s.lineTo(a, L); }
      s.closePath(); return s; };
    const pose = (sh, h, k, y) => { const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 14 }); g.rotateX(Math.PI / 2); g.translate(0, h, 0); if (sx * sz < 0) { g.scale(sx, 1, sz); retourne(g); } else g.scale(sx, 1, sz); g.computeVertexNormals(); const o = m(g, X(k), 0, y, 0, S, false); o.receiveShadow = true; };
    if (ville) { pose(f(0, RC), .13, 'bord', 0); pose(f(.18, RC - .18), .012, 'trottoir', .13); pose(f(5.4, Math.max(RC - 4, .3)), .012, 'sol', .14); } else { pose(f(0, RC), .03, 'bas', 0); pose(f(.9, RC), .06, 'herbe', 0); }
  }
  function decorCarrefour(bras, gir, zebres) {
    const off = gir ? 21 : 12.5;
    if (ville) {
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const pres = sz > 0, w0 = 11.5, x0 = sx * (off - 2 + w0 / 2), zf = sz * (off - 2), rot = sz > 0 ? Math.PI : 0;
        const e0 = pres ? 1 : 2 + Math.floor(al() * 2); if (!masque(x0, zf + sz * 5, 8, 4 + e0 * 3)) D.immeuble(L, ens, D.repere(x0, .14, zf, rot), w0, e0, 10.5, al, { coins: (sz > 0 ? sx > 0 : sx < 0) ? 'd' : 'g', commerce: true, croix: sx > 0 && sz < 0, nom: sx > 0 && sz < 0 ? 'PHARMACIE' : undefined, max: 8 });
        let p = off - 2 + 10.5 + .02; for (let i = 0; i < 6 && p < 78; i++) { const w = 9 + al() * 4, e = pres ? 1 + Math.floor(al() * 2) : 2 + Math.floor(al() * 3); if (bras.includes(sz > 0 ? 'S' : 'N') && !masque(sx * (V + 10), sz * (p + w / 2), 7, 4 + e * 3)) D.immeuble(L, ens, D.repere(sx * (V + 5.6), .14, sz * (p + w / 2), -sx * Math.PI / 2), w, e, 9, al, { max: 8 }); p += w; }
        p = off - 2 + w0 + .02; for (let i = 0; i < 6 && p < 78; i++) { const w = 9 + al() * 4, e = pres ? 1 : 1 + Math.floor(al() * 3); if (bras.includes(sx > 0 ? 'E' : 'W') && !masque(sx * (p + w / 2), sz * (V + 10), 7, 4 + e * 3)) D.immeuble(L, ens, D.repere(sx * (p + w / 2), .14, sz * (V + 5.6), rot), w, e, 9, al, { max: 8 }); p += w; }
        const plante = (x, z) => { if (!masque(x, z, 2.6, 6)) D.arbre(L, x, .13, z, .8, al, 'ville'); }, eclaire = (x, z, a) => { if (!masque(x, z, 1.6, 6.5)) D.lampadaire(L, x, .13, z, a); }; for (let i = 0; i < 4; i++) { plante(sx * (V + 1.5), sz * (off + 9 + i * 13)); if (i < 3) plante(sx * (off + 11 + i * 13), sz * (V + 1.5)); }
        eclaire(sx * (V + 1), sz * (off + (pres ? 16 : 3.5)), -sx * Math.PI / 2); eclaire(sx * (V + 1), sz * (off + 29), -sx * Math.PI / 2); eclaire(sx * (off + 5.5), sz * (V + 1), sz > 0 ? Math.PI : 0);
        if (!gir && !pres) for (const a of [.9, 2.1, 3.3]) { const t = a / 4.2 * Math.PI / 2, c = V + 4.2; D.potelet(L, sx * (c - Math.sin(t) * 3.6), .13, sz * (c - Math.cos(t) * 3.6)); }
        D.banc(L, sx * (V + 4.2), .14, sz * (off + 15), -sx * Math.PI / 2); D.poubelle(L, sx * (V + 1.1), .13, sz * (off + 13)); D.jardiniere(L, sx * (off + 8), .14, sz * (V + 4.4), al); if (sx < 0 && sz < 0) D.terrasse(L, sx * (off + 3), .14, sz * (V + 4), 0, al);
      }
      // trottoirs : des passants qui longent les rues, loin des passages piétons
      if (vie) { const pi = sp.pi ?? 1; for (const [x, z, a, c] of [[V + 2.9, -(off + 6), 0, 7], [V + 3.6, -(off + 17), Math.PI, 8], [-(V + 2.8), -(off + 3), Math.PI, 5], [-(V + 3.4), -(off + 14), 0, 8], [off + 8, V + 2.8, -Math.PI / 2, 6], [off + 14, -(V + 3), Math.PI / 2, 7], [off + 4, -(V + 3.6), -Math.PI / 2, 4], [-(off + 7), -(V + 3), -Math.PI / 2, 6], [-(off + 12), V + 3, Math.PI / 2, 6], [V + 3.3, off + 12, 0, 6], [-(V + 3.3), off + 5, Math.PI, 5]]) { const b = Math.abs(z) > Math.abs(x) ? (z > 0 ? 'S' : 'N') : (x > 0 ? 'E' : 'W'); if (bras.includes(b) && pi && libreAutour(x, z)) promeneur(x, z, a, c); }
        if (sp.no) { promeneur(-4, -(V + 3), Math.PI / 2, 4); promeneur(6, -(V + 3.4), -Math.PI / 2, 5); } }
      // bras absent : la rue bute sur des façades
      for (const b of 'SNEW') if (!bras.includes(b)) { const [dx, dz] = DIR[b]; for (const q of [-9.4, 0, 9.4]) D.immeuble(L, ens, D.repere(dx ? dx * (V + 5.6) : q, .14, dz ? dz * (V + 5.6) : q, dx ? -dx * Math.PI / 2 : dz > 0 ? Math.PI : 0), 9.4, 2 + (q ? 1 : 0), 9, al, { commerce: !q, max: 8 }); }
      D.horizon(L, 'ville', al, 0, neige);
    } else {
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { champs(sx * (V + 60), sz * (V + 60), 100, 100, sx * sz); for (let i = 0; i < 9; i++) { const x = V + 8 + al() * 60, z = V + 8 + al() * 60; if (Math.min(x, z) < 12 && Math.max(x, z) < 26 || masque(sx * x, sz * z, 2.5, 6)) continue; D.arbre(L, sx * x, 0, sz * z, .9 + al() * .8, al, al() > .75 ? 'sapin' : ''); }
        for (let s = off + 5; s < 70; s += 1.5) { if (sz < 0 || sx < 0) L.f([0x4c7c38, 0x56873f, 0x447032][Math.floor(al() * 3)], sx * (V + 3.6), .55, sz * s, 1.0, .8, 1.05, al() * 6, .1); }
        D.herbes(L, (lat, s) => [sx * lat, 0, sz * s], V + 1.9, off - 1, 50, al); D.herbes(L, (lat, s) => [sx * s, 0, sz * lat], V + 1.9, off - 1, 50, al); }
      D.maison(L, D.repere(26, 0, -34, 0), al); D.maison(L, D.repere(40, 0, -30, -.5), al); D.maison(L, D.repere(-30, 0, -46, .4), al); D.eglise(L, D.repere(-70, 0, -120, .5)); for (let i = 0; i < 8; i++) D.maison(L, D.repere(-95 + i * 9, 0, -112 + al() * 26, al() * 2 - 1), al);
      D.cloture(L, (lat, s) => [lat, 0, -s], V + 5.5, off + 6, 70); D.balles(L, 22, 0, -20); D.balles(L, 25, 0, -23); D.horizon(L, env, al, 0, neige);
    }
    // trafic qui s'éloigne déjà de l'intersection : il ne crée aucun conflit
    if (vie && !sp.seul) { const T1 = TEINTES, part = (b, d, o = {}) => { if (!bras.includes(b) || b === sp.terre) return; const h = DIR[b], r = droite(h), g = passant('voiture', T1[Math.floor(av() * T1.length)], { f: 'cbs'[Math.floor(av() * 3)], phares: nuit || pluie ? 1 : undefined }); ajoute(g, h[0] * d + r[0] * V / 2, h[1] * d + r[1] * V / 2, cap(h)); R.ambiants.push({ g, auto: 1, dx: h[0], dz: h[1], x: g.position.x, z: g.position.z }); };
      if (!(sp.v ?? []).some(v => v[2] === 'P' && v[4] < 0)) part('N', gir ? 44 : 36); part('N', 62); part('E', gir ? 38 : 34); part('W', gir ? 46 : 41); if (R.zEgo < 40) part('S', R.zEgo + 26); }
  }
  // Parcelles : prés, blé, labours, colza
  function champs(x, z, w, d, k) { const C = ['ble', 'pre', 'labour', 'colza'], n = 3; for (let i = 0; i < n; i++) plat(w, d / n - 1.5, C[Math.floor(al() * 4)], x, z - d / 2 + (i + .5) * d / n, .012 + .001 * i); }
  // ---- Routes, rues, autoroutes : je roule vers le nord, « devant » se compte en mètres
  function route() {
    const auto = env === 'auto', nl = sp.nl ?? (auto ? 3 : 1), nо = sp.opp ?? (auto ? 3 : 1), el = sp.el ?? 1, sep = sp.sep ?? auto, bau = sp.bau ?? auto;
    const Rv = sp.vir ? sp.vir[0] : 0, s0 = sp.vir ? sp.vir[1] ?? 18 : 1e9, cote = sp.cote;
    const chem = s => { let x = 0, z = -s, a = 0; if (Rv && s > s0) { const t = Math.min((s - s0) / Math.abs(Rv), 2.2), g = Math.sign(Rv); x = g * Math.abs(Rv) * (1 - Math.cos(t)); z = -s0 - Math.abs(Rv) * Math.sin(t); a = g * t; } let y = 0; if (cote) { const u = Math.max(0, s - 6); y = cote < 0 ? -.075 * s : 3.6 * Math.sin(Math.min(u / 34, 1) * Math.PI / 2) - (u > 34 ? (u - 34) * .13 : 0); } return [x, y, z, a]; };
    const P = (lat, s, h = 0) => { const [x, y, z, a] = chem(s); return [x + Math.cos(a) * lat, y + h, z + Math.sin(a) * lat, -a]; };
    R.place = P;
    const ruban = (l1, l2, s1, s2, k, h, h2 = h) => { const n = Math.max(1, Math.ceil((s2 - s1) / (Rv || cote ? 2 : 40))), p = [], ix = []; for (let i = 0; i <= n; i++) { const s = s1 + (s2 - s1) * i / n, a = P(l1, s, h), b = P(l2, s, h2); if (!i) J?.push({ t: 'ruban', m: k, bords: [] }); J?.at(-1).bords.push([a.slice(0, 3), b.slice(0, 3)]); p.push(a[0], a[1], a[2], b[0], b[1], b[2]); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = m(g, X(k), 0, 0, 0, S, false); o.receiveShadow = true; return o; };
    const zebs = [].concat(sp.zb ?? []), pkg = ville && !sp.vir && sp.pkG !== 0 && nо === 1 && !sep ? 2.2 : 0;
    const xD = V, xA = V - V * nl, A = -80, B = 280, med = sep ? (auto ? 3.4 : 2.6) : 0, xG = xA - med - V * nо, bw = bau ? 3 : 0, cyc = sp.bc ? 1.7 : 0, pk = sp.pk ? 2.3 : 0;
    ruban(xG - pkg - (auto ? 3 : 0), xD + bw + cyc + pk, A, B, 'route', .004);
    const tirets = (x, w, l, vide, k = 'blanc', a = A, b = B) => { for (let s = a; s < b; s += l + vide) ruban(x - w / 2, x + w / 2, s, s + l, k, .02); };
    const cont = (x, w = .15, k = 'blanc', a = A, b = B) => ruban(x - w / 2, x + w / 2, a, b, k, .02);
    // axe
    const T1 = ville ? [1.5, 5] : [3, 10], a1 = -72.5;
    if (sep) { ruban(xA - med, xA, A, B, auto ? 'bas' : 'herbe', .1); cont(xA + .25, .22); cont(xA - med - .25, .22); if (auto) { glissiere(xA - .55); glissiere(xA - med + .55); for (let s = -20; s < 150; s += 2.6) { const p = P(xA - med / 2, s); D.buisson(L, p[0], .1, p[2], .75 + al() * .35, al); } } else for (let s = -10; s < 150; s += 9) { const p = P(xA - med / 2, s); D.buisson(L, p[0], .1, p[2], .8, al); } }
    else if (nо) { const ax = sp.axe ?? 'd';
      if (ax === 'd') tirets(xA, .13, ...T1, 'blanc', a1); if (ax === 'c') cont(xA, .16); if (ax === 'cc') { cont(xA - .15, .14); cont(xA + .15, .14); }
      if (ax === 'md') { cont(xA - .15, .14); tirets(xA + .15, .14, 3, 3.5, 'blanc', a1); } if (ax === 'mc') { cont(xA + .15, .14); tirets(xA - .15, .14, 3, 3.5, 'blanc', a1); }
      if (ax === 'a') { tirets(xA, .14, 3, 1.33); for (const s of [8, 24, 42]) flecheRab(xA + .1, s); } if (ax === 'dis') tirets(xA, .14, 3, 1.33); }
    for (let i = 1; i < nl; i++) if (sp.vr && i === 1) tirets(V - V, .28, 3, 1.33); else if (sp.lc === i) cont(V - V * i); else tirets(V - V * i, .15, 3, 10, 'blanc', a1);
    for (let i = 1; i < nо; i++) tirets(xA - med - V * i, .15, 3, 10, 'blanc', a1);
    const riv = sp.riv ?? (ville ? 'n' : auto ? 'bau' : env === 'mont' ? 'n' : 'camp'), db = sp.bauD ?? -66; // bande d'arrêt d'urgence : traits de 39 m, vides de 13 m
    if (riv === 'bau') { const trou = sp.ins ? [-80, 112] : sp.sortie ? [sp.sortie - 26, 134] : null; for (let s = db; s < B; s += 52) { if (!trou || s + 39 < trou[0] || s > trou[1]) ruban(xD + .01, xD + .23, s, s + 39, 'blanc', .02); else { if (s < trou[0]) ruban(xD + .01, xD + .23, s, trou[0], 'blanc', .02); if (s + 39 > trou[1]) ruban(xD + .01, xD + .23, trou[1], s + 39, 'blanc', .02); } } if (!auto) cont(xG); else tirets(xG - .12, .22, 38, 14, 'blanc', db); }
    if (riv === 'camp') { if (sep) { tirets(xD - .12, .18, 39, 13, 'blanc', db); tirets(xG + .12, .18, 39, 13, 'blanc', db); } else { tirets(xD - .15, .15, 3, 3.5); tirets(xG + .15, .15, 3, 3.5); } } if (riv === 'c') { cont(xD - .15, .18); cont(xG + .15, .18); }
    if (sp.ins) { ruban(xD, xD + V, -80, 85, 'route', .012); tirets(xD + .1, .35, 3, 3.5, 'blanc', -30, 85); biseau(xD, 85, 112); }
    if (sp.sortie) { const a = sp.sortie; biseau(xD, a, a - 26, 1); ruban(xD, xD + V, a, 130, 'route', .012); for (let s = 130; s < 230; s += 4) { const q = s - 130, u = q * q * .0045; ruban(xD + u, xD + V + u, s, s + 4.6, 'route', .014); } tirets(xD + .1, .35, 3, 3.5, 'blanc', a - 20, 104); for (let s = 106; s < 130; s += 3) ruban(xD, xD + .5 + (s - 106) * .06, s, s + 1.2, 'blanc', .022); }
    if (sp.bc) { const x1 = xD + .1, x2 = xD + cyc - .1; if (sp.bc === 'v') ruban(x1, x2, A, B, 'velo', .012); tirets(xD + .05, .16, 3, 1.33); velos(xD + cyc / 2 + .05, [9, 30, 55]); }
    if (sp.rails) for (const q of [-.75, .7]) ruban(V / 2 + q, V / 2 + q + .07, A, B, 'rail', .016);
    if (sp.vr) { txt(sp.vr, V / 2, [13, 45]); }
    if (sp.losange) for (const d of [14, 40, 66]) { const [x, y, z] = P(V - V * nl + V / 2, d); const s = new T.Shape(); s.moveTo(0, -2.2); s.lineTo(.75, 0); s.lineTo(0, 2.2); s.lineTo(-.75, 0); s.closePath(); const h = new T.Path(); h.moveTo(0, -1.5); h.lineTo(-.5, 0); h.lineTo(0, 1.5); h.lineTo(.5, 0); h.closePath(); s.holes.push(h); const o = m(new T.ShapeGeometry(s), X('blanc'), x, .024, z, S, false); o.rotation.x = -Math.PI / 2; }
    if (pk) for (let s = -21; s < 110; s += 5.6) { if (zebs.some(z => s > z - 7.5 && s < z + 4)) continue; ruban(xD + .05, xD + pk - .1, s, s + .1, 'blanc', .021); ruban(xD, xD + .1, s - .5, s + .6, 'blanc', .021); }
    if (pkg) for (let s = -21; s < 110; s += 5.6) { if (zebs.some(z => s > z - 4 && s < z + 7)) continue; ruban(xG - pkg + .1, xG - .05, s, s + .1, 'blanc', .021); ruban(xG - .1, xG, s - .5, s + .6, 'blanc', .021); }
    // abords
    const bordD = xD + bw + cyc + pk, bordG = xG - pkg - (auto ? 3 : 0), TR = 4;
    if (ville) { const tr = (a, b) => { ruban(a, b, A, B, 'trottoir', .13); }; tr(bordD + .18, bordD + TR); tr(bordG - TR, bordG - .18); ruban(bordD, bordD + .18, A, B, 'bord', .135); ruban(bordG - .18, bordG, A, B, 'bord', .135); ruban(bordD - .001, bordD, A, B, 'bord', .0, .135); ruban(bordG, bordG + .001, A, B, 'bord', .135, 0);
      if (sp.bj) { const j = (a, b) => { ruban(bordD - .02, bordD + .3, a, b, 'jaune', .142); ruban(bordD - .025, bordD - .02, a, b, 'jaune', .01, .142); }; if (sp.bj === 'c') j(-30, 120); else for (let s = -10; s < 90; s += 2.2) j(s, s + 1.1); } }
    else { const h = env === 'mont' ? .9 : 1.4; ruban(bordD, bordD + h, A, B, 'bas', .001); ruban(bordG - h, bordG, A, B, 'bas', .001); if (cote || Rv) { ruban(bordD + h, bordD + 60, A, 130, 'herbe', -.03); ruban(bordG - 60, bordG - h, A, 130, 'herbe', -.03); } }
    if (sp.portique) { const [x, y, z] = P((xD + bw + xA) / 2, sp.portique); ajoute(fabrique('eq', '', { t: 'portique', l: xD + bw - xA + 2.4, ...(sp.voies ? { signaux: sp.voies.map((q, i) => [V - V * i - V / 2 - (xD + bw + xA) / 2, q]) } : {}) }), x, z, 0, y); }
    if (auto && sp.ins) glissiere(bordD + V - 2.2); else if (auto && !sp.sortie) glissiere(bordD + .8); if (auto) glissiere(bordG - .8);
    ego = { ...xz(P(V - V * (el - 1) - V / 2 + (sp.dec ?? 0), 0)), lat: V - V * (el - 1) - V / 2 + (sp.dec ?? 0) }; vueDrone(ego.x, ego.z);
    // éléments
    for (const d of zebs) for (let q = bordG + .3; q < xD - .3; q += 1.05) ruban(q, q + .5, d, d + 3, 'blanc', .021);
    for (const [d, k] of sp.tr ?? []) { if (k === 'stop') ruban(xA + .15, xD - .15, d, d + .5, 'blanc', .022); else for (let q = xA + .3; q < xD - .5; q += 1) ruban(q, q + .5, d, d + (k === 'feu' ? .15 : .5), 'blanc', .022); }
    if (sp.dos) { const [x, y, z, a] = P((xG + xD) / 2, sp.dos); const d = m(new T.CylinderGeometry(6, 6, xD - xG, 40, 1, false, -.33, .66), X('route'), 0, 0, 0); const g = new T.Group(); g.userData.genre = ['ralentisseur', '', { largeur: xD - xG }]; g.add(d); d.rotation.z = Math.PI / 2; d.position.y = -5.84; d.rotation.order = 'ZXY'; ajoute(g, x, z, a, 0); for (let q = xG + .7; q < xD - .4; q += 1.4) { const s = new T.Shape(); s.moveTo(-.35, 0); s.lineTo(.35, 0); s.lineTo(0, 1.25); s.closePath(); const p = new T.ShapeGeometry(s), v = p.attributes.position; for (let i = 0; i < v.count; i++) { const zz = 1.86 - v.getY(i); v.setXYZ(i, v.getX(i), Math.sqrt(Math.max(0, 36 - zz * zz)) - 5.84 + .015, zz); } p.computeVertexNormals(); m(p, X('blanc'), q, 0, z, S, false); } }
    if (sp.rail) rail(sp.rail);
    if (sp.tun) tunnel(sp.tun);
    const latSg = auto ? 2 : ville ? .7 : 1.5;
    for (const [code, d, o = {}] of sp.sg ?? []) { const lat = o.lat ?? (o.g ? bordG - latSg : bordD + latSg); const [x, y, z, a] = P(lat, d); att.push(M.panneau(code, { e: o.e ?? (auto ? 1.7 : 1.15), y: o.h ?? (auto ? 3 : 2.3), ...o }).then(p => { ajoute(p, x, z, a + (o.dos ? Math.PI : 0), y); })); }
    for (const [e, d, o = {}] of sp.fx ?? []) { const [x, y, z, a] = P(o.lat ?? bordD + .7, d); ajoute(M.feuTricolore(e.replace('+', ''), { fleche: e.includes('+'), ...o }), x, z, a, y); }
    // véhicules : [genre, couleur, voie, devant, options]
    for (const [k, c, voie, d, o = {}] of sp.v ?? []) {
      const g = fabrique(k, c, o); let lat;
      if (o.lat !== undefined) lat = o.lat; else if (voie === 0) lat = xD + bw + cyc + (pk ? -pk / 2 : bw ? -1.5 : 1.3); else if (voie === 'I') lat = xD + V / 2; else if (voie === 'C') lat = xD + cyc / 2 + .05; else lat = voie > 0 ? V - V * (voie - 1) - V / 2 : xA - med + V * voie + V / 2;
      if (voie === 0 && pk && o.lat === undefined) lat = xD + pk / 2 + .05;
      const [x, y, z, a] = P(lat, d); const rot = a + (o.rot !== undefined ? o.rot * Math.PI / 180 : voie < 0 ? Math.PI : 0); ajoute(g, x, z, rot, y + (o.y ?? 0)); if (cote) g.rotation.x = Math.atan2(P(lat, d + 1)[1] - P(lat, d - 1)[1], 2) * (voie < 0 ? -1 : 1);
      if (o.pen) g.rotation.z = o.pen; if (o.couche) { g.rotation.z = 1.42; g.position.y += .3; } R.mobiles.push({ g, c, k, voie, d, lat, o });
    }
    const Vd = sp.v ?? [], loin = Math.max(0, ...Vd.filter(v => v[2] === 1 || v[2] === 0 || v[2] === 'C').map(v => v[3]));
    const amb = (kind, lat, d, sens, o = {}) => { const t = kind === 'semi' ? [0x35506e, 0xe6e8ea, 0x6b3a3a, 0x3f5a48][Math.floor(av() * 4)] : TEINTES[Math.floor(av() * TEINTES.length)], g = passant(kind, t, { ...(kind === 'voiture' ? { f: 'cbs'[Math.floor(av() * 3)] } : {}), ...(kind === 'semi' ? { bache: [0xeceef0, 0xdfe5ea, 0xd9d3c4][Math.floor(av() * 3)] } : {}), phares: nuit || pluie || brouil ? 1 : undefined, ...o }), [x, y, z, a] = P(lat, d); ajoute(g, x, z, a + (sens < 0 ? Math.PI : 0), y); if (cote) g.rotation.x = Math.atan2(P(lat, d + 1)[1] - P(lat, d - 1)[1], 2) * sens; if (sens && !Rv && !cote) R.ambiants.push({ g, auto: 1, dx: 0, dz: -sens, x, z, roule: sens < 0 && (auto || !(sp.v ?? []).length) }); return g; };
    // ---- Décor et ambiance
    if (ville) {
      const HT = [];
      for (const s of [-1, 1]) { let d = -46; const c0 = s > 0 ? bordD : bordG; while (d < 150) { const w = 9 + al() * 4.5, e = 1 + Math.floor(al() * 3), lat = c0 + s * TR, [x, y, z, a] = P(lat, d + w / 2), milieu = P(lat + s * 4.5, d + w / 2); if (!(sp.vide && s > 0 && d < sp.vide[1] && d + w > sp.vide[0]) && !masque(milieu[0], milieu[2], 7.2, 4 + e * 3)) D.immeuble(L, ens, D.repere(x, y + .13, z, a - s * Math.PI / 2), w, e, 9, al, { max: 9 }); else HT.push([lat + s * 5, d + w / 2]); d += w; } }
      for (const [lat, d] of HT) { const [x, y, z] = P(lat, d); if (!masque(x, z, 3.4, 6)) D.arbre(L, x, .1, z, 1, al, 'ville'); D.buisson(L, x + 2, .1, z + 2, .8, al); }
      const gene = (d, r = 4.6) => zebs.some(z => Math.abs(d - z - 1.5) < r) || (sp.sg ?? []).some(q => Math.abs(q[1] - d) < 1.6) || (sp.dos && Math.abs(d - sp.dos) < 2);
      for (const s of [-1, 1]) { const c0 = s > 0 ? bordD : bordG; for (let t = 25 + (s < 0 ? 4 : 0); t < 120; t += 14.5) { const [x, y, z] = P(c0 + s * 1.05, t); if (!sp.nu && !gene(t) && !masque(x, z, 2, 5)) D.arbre(L, x, y + .13, z, .68, al, 'ville'); } for (let t = 18.5 + (s < 0 ? -2 : 0); t < 120; t += 22) { const [x, y, z, a] = P(c0 + s * .75, t); if (!gene(t, 3) && !masque(x, z, 1.4, 6.5)) D.lampadaire(L, x, y + .13, z, a - s * Math.PI / 2); } const [x, y, z, a] = P(c0 + s * 3.3, 24 + s * 3); D.banc(L, x, y + .14, z, a - s * Math.PI / 2); const q = P(c0 + s * .7, 26 + s * 3); D.poubelle(L, q[0], q[1] + .13, q[2]); const j = P(c0 + s * 3.4, 12 + s * 5); if (!gene(12 + s * 5)) D.jardiniere(L, j[0], j[1] + .14, j[2], al); }
      { const [x, y, z, a] = P(bordG - 3, 33); D.terrasse(L, x, y + .14, z, a + Math.PI / 2, al); const b = P(bordD + .8, 34); if (!gene(34)) D.boite(L, b[0], b[1] + .13, b[2], b[3] - Math.PI / 2); }
      for (const z of zebs) for (const q of [-.4, 3.4]) for (const s of [-1, 1]) { const [x, y, zz] = P(s > 0 ? bordD + .5 : bordG - .5, z + q); D.potelet(L, x, y + .13, zz); }
      if (sp.abri) { const [x, y, z, a] = P(bordD + 2.4, sp.abri); D.abribus(L, x, y + .13, z, a - Math.PI / 2); promeneur(...((p) => [p[0], p[2]])(P(bordD + 1.9, sp.abri + .6)), Math.PI / 2, 0, { arret: 1 }); }
      if (vie) {
        if (pkg) for (let s = -18.2; s < 105; s += 5.6) if (al() > .22 && !zebs.some(z => s > z - 6 && s < z + 9)) { const [x, y, z, a] = P(xG - pkg / 2 - .05, s), g = passant('voiture', TEINTES[Math.floor(av() * TEINTES.length)], { f: 'cbs'[Math.floor(av() * 3)] }); ajoute(g, x, z, a + Math.PI, y); if (cote) g.rotation.x = -Math.atan2(P(0, s + 1)[1] - P(0, s - 1)[1], 2); }
        if (pk) for (let s = loin + 8; s < 100; s += 5.8) if (al() > .15 && !zebs.some(z => s > z - 9 && s < z + 6)) { const [x, y, z, a] = P(xD + pk / 2 + .05, s), g = passant('voiture', TEINTES[Math.floor(av() * TEINTES.length)], { f: 'cbs'[Math.floor(av() * 3)] }); ajoute(g, x, z, a, y); if (cote) g.rotation.x = Math.atan2(P(0, s + 1)[1] - P(0, s - 1)[1], 2); }
        if (sp.face !== 0 && nо) { const lf = xA - med - V / 2; for (const d of [44, 71, 104]) if (!Vd.some(v => v[2] < 0 && Math.abs(v[3] - d) < 14)) amb(d === 71 ? 'utilitaire' : 'voiture', lf, d, -1); if (cote !== 1) amb('voiture', lf, -34, -1); }
        if (sp.dev !== 0) { const d1 = Math.max(58, loin + 26); for (let i = 1; i <= nl; i++) if (!(sp.vr && i === 1)) amb('voiture', V - V * (i - 1) - V / 2, d1 + i * 7, 1); if (!sp.retro) amb('voiture', ego.lat, -27, 1); }
        if (sp.pi !== 0) { const X0 = [[1, 17, 0], [1, 27, 1], [1, 41, 0], [-1, 12, 1], [-1, 22, 0], [-1, 34, 1], [-1, 48, 0], [1, 56, 1], [-1, -9, 0], [1, -13, 1]]; for (const [s, d, k] of X0) { const [x, y, z] = P((s > 0 ? bordD : bordG) + s * (2.3 + (d % 3) * .3), d); if (gene(d, 5.5) || !libreAutour(x, z, 4) || (sp.pi === 'g' && s > 0) || (sp.o ?? []).some(q => Math.hypot(q[2] - x, q[3] - z) < 5)) continue; promeneur(x, z, k ? Math.PI : 0, cote ? 0 : 4, d === 27 ? { poussette: 1 } : d === 48 ? { valise: 1 } : {}).position.y += y; if (d === 12 || d === 41) promeneur(x + s * .6, z + .25, k ? Math.PI : 0, cote ? 0 : 4, d === 41 ? { enfant: 1 } : {}).position.y += y; } }
      }
      D.horizon(L, 'ville', al, 0, neige);
    } else {
      const droit = !Rv && !cote, mont = env === 'mont', hors = (x, z, r = 9) => { for (let s = -30; s < 220; s += 4) { const p = P((xD + xG) / 2, s); if (Math.hypot(p[0] - x, p[2] - z) < (xD - xG) / 2 + r) return false; } return true; };
      // champs, arbres, haies, clôtures
      if (droit && !mont) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const c0 = (s > 0 ? bordD + (sp.ins || sp.sortie ? V * 2 : 0) : bordG) + s * (auto ? 15 : 7); if (sp.bois) break; champs(c0 + s * 55, -(-30 + i * 62), 104, 60, i); }
      if (sp.bois) plat(70, 330, 'labour', bordD + 40, -80, .011), plat(70, 330, 'labour', bordG - 40, -80, .011);
      const n = sp.bois ? 150 : mont ? 60 : auto ? 60 : 46; for (let i = 0; i < n; i++) { const s = al() > .5 ? 1 : -1, d = -30 + al() * 200, e = (sp.bois ? 4.5 : auto ? 9 : 7) + al() * al() * 60 + (s > 0 && (sp.ins || sp.sortie) ? 9 : 0), [x, y, z] = P(s > 0 ? bordD + e : bordG - e, d), t = .85 + al() * .75; if ((Rv && !hors(x, z)) || masque(x, z, 2.4 * t, 7)) continue; if (sp.tun && d > sp.tun - 6) continue; if (mont && s > 0 && e < 22) continue; D.arbre(L, x, y - .05, z, t, al, mont || al() > .78 ? 'sapin' : ''); }
      if (!auto && !mont && !sp.bois && !sp.tun) { if (!cote) { D.haie(L, P, bordG - 4.2, 16, Rv ? 60 : 130, al); if (Rv >= 0) D.cloture(L, P, bordD + 4.6, 10, Rv ? 50 : 120); } D.herbes(L, P, bordD + 2, -4, 60, al); D.herbes(L, P, bordG - 2, -4, 60, al); }
      if (auto) { D.herbes(L, P, bordD + 3 + (sp.ins ? V : 0), 0, 70, al); if (!sp.sortie && !sp.ins) { D.haie(L, P, bordD + 9, 30, 150, al); } D.haie(L, P, bordG - 9, 0, 150, al); }
      if (!mont && !sp.bois && droit && !sp.tun) { const mx = auto ? 38 : 24; D.maison(L, D.repere(bordD + mx, 0, -46, -.6), al); D.maison(L, D.repere(bordD + mx + 15, 0, -58, -1.2), al); D.maison(L, D.repere(bordG - mx - 6, 0, -88, .9), al); D.balles(L, bordD + mx - 6, 0, -30); D.balles(L, bordD + mx - 2, 0, -27); D.eglise(L, D.repere(bordD + 90, 0, -170, -.6)); for (let i = 0; i < 9; i++) D.maison(L, D.repere(bordD + 62 + i * 8, 0, -165 + al() * 28, al() * 2 - 1), al); for (let i = 0; i < 4; i++) D.pylone(L, bordG - 60 - i * 24, -90 - i * 42); if (auto || sp.sg?.[0]?.[0] === 'A24') for (let i = 0; i < 3; i++) D.eolienne(L, bordG - 120 + i * 45, -205 - i * 9, i * .7); }
      if (mont) paroi();
      if (Rv) for (let s = s0 + 4; s < s0 + Math.min(60, Math.abs(Rv) * 1.5); s += 7) { const [x, y, z, a] = P(Rv > 0 ? bordG - 1 : bordD + 1, s); ajoute(fabrique('eq', '', { t: 'J1' }), x, z, a, y); }
      if (auto && sp.cam !== 'drone' && !sp.sortie && !sp.ins) { const [x, y, z, a] = P(bordD + 2.4, 38); ajoute(fabrique('eq', '', { t: 'secours' }), x, z, a, y); }
      D.horizon(L, env, al, 0, neige);
      if (vie) {
        const lo = i => xA - med - V * (i - 1) - V / 2, lm = i => V - V * (i - 1) - V / 2;
        if (auto || sep) { // chaussée d'en face : poids lourds à droite, voitures sur les autres voies
          const D1 = nо > 2 ? [[1, [14, 52, 118], 'v'], [2, [-14, 30, 74, 96, 150], 'v'], [3, [22, 66, 128], 's']] : [[1, [20, 78, 130], 'v'], [2, [-12, 44, 104], 's']]; for (const [i, ds, t] of D1) ds.forEach((d, j) => amb(t === 's' && j % 2 === 0 ? 'semi' : j % 3 === 2 ? 'utilitaire' : 'voiture', lo(i), d, -1));
          if (sp.dev !== 0) for (let i = 1; i <= nl; i++) { const m = Math.max(0, ...Vd.filter(v => v[2] === i).map(v => v[3] + 20)); if ((sp.libre ?? []).includes(i)) continue; const d = Math.max(m + 18, (nl > 2 ? [96, 74, 118] : [92, 120])[i - 1] ?? 100); amb(i === 1 ? 'semi' : 'voiture', lm(i), d + (i === el ? 28 : 0), 1); amb('voiture', lm(i), d + 62, 1); if (!sp.retro && !Vd.some(v => v[2] === i && v[3] < 0)) amb('voiture', lm(i), -36 - i * 13, 1); }
        } else { if (sp.face !== 0 && nо && !Rv && cote !== 1 && !sp.tun && !sp.rail) { amb('voiture', lo(1), 92, -1); amb(mont ? 'voiture' : 'utilitaire', lo(1), 148, -1); } if (sp.dev !== 0 && !Rv && !cote && !sp.tun && !sp.rail) amb('voiture', ego.lat, Math.max(120, loin + 60), 1); if (sp.face !== 0 && !cote && !Rv && !sp.retro) amb('voiture', lo(1), -46, -1); }
      }
    }
    function paroi() { J?.push({ t: 'paroi' }); // montagne : talus rocheux à droite, vide et glissière à gauche
      for (let s = -24; s < 150; s += 5) for (const [q, h] of [[4.6, 2.2], [7.6, 5], [12, 8.5], [19, 13]]) { const [x, y, z] = P(bordD + q + al() * 1.2, s + al() * 3); if (Rv && [...Array(50)].some((_, i) => { const p = P((xD + xG) / 2, i * 4 - 20); return Math.hypot(p[0] - x, p[2] - z) < (xD - xG) / 2 + 2.6; })) continue; if (masque(x, z, 4, h)) continue; L.mis(billeGeo(), neige ? [0xe8eef4, 0xd5dee7][Math.floor(al() * 2)] : [0x8d8a83, 0x9b968c, 0x7f7b73, 0x7d8a5f][Math.floor(al() * 4)], x, y + h * .22, z, 2.2 + h * .14, h * .5 + .3, 2.6 + h * .1, al() * 6, al() * .4, 0, .12); if (al() > .6) L.mis(billeGeo(), 0x6f8a4c, x - 1.2, y + h * .5, z, 1.2, .4, 1.3, al() * 6, 0, 0, .1); if (h > 8 && al() > .5) D.arbre(L, x + 1, y + h * .62, z, .7, al, 'sapin'); }
      glissiere(bordG - .7); }
    function billeGeo() { return M.G('roc')(() => new T.IcosahedronGeometry(1, 0)); }
    function glissiere(lat) { J?.push({ t: 'glissiere', lat: lat }); const n = Rv || cote ? 60 : 1; for (let i = 0; i < n; i++) { const a = A + (B - A) * i / n, b = A + (B - A) * (i + 1) / n, p = P(lat, a), q = P(lat, b), l = Math.hypot(q[0] - p[0], q[2] - p[2]), r = Math.atan2(q[0] - p[0], q[2] - p[2]), t = -Math.atan2(q[1] - p[1], l); for (const [y, h, w, c] of [[.7, .09, .1, 0xc9cfd5], [.6, .12, .05, 0xa3aab1], [.5, .09, .1, 0xc9cfd5]]) FE.b(c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + y, (p[2] + q[2]) / 2, w, h, l + .05, r, t); } for (let s = A; s < 130; s += 4) { const p = P(lat, s); FE.b(0x9aa1a9, p[0], p[1] + .32, p[2], .08, .66, .12); } }
    function biseau(x, a, b, inv) { const p = inv ? [x, .012, -b, x + V, .012, -a, x, .012, -a] : [x, .012, -a, x + V, .012, -a, x, .012, -b], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(inv ? [p[0], p[1], p[2], p[6], p[7], p[8], p[3], p[4], p[5]].map((v, i, t) => t[[0, 1, 2, 6, 7, 8, 3, 4, 5][i]]) : p, 3)); g.computeVertexNormals(); const o = m(g, X('route'), 0, 0, 0, S, false); o.receiveShadow = true; }
    function flecheRab(x, s) { J?.push({ t: 'flecheRabattement', lat: x, s }); const f = new T.Shape(); [[.3, 0], [.52, 0], [.56, 2], [.72, 3.4], [1.02, 4.7], [1.36, 4.3], [1.62, 7.4], [.42, 5.7], [.8, 5.1], [.5, 3.6], [.34, 2]].forEach((p, i) => i ? f.lineTo(...p) : f.moveTo(...p)); const o = m(new T.ShapeGeometry(f), X('blanc'), x - .6, .022, -s, S, false); o.rotation.x = -Math.PI / 2; }
    function velos(x, L) { J?.push({ t: 'logoVelo', lat: x, s: L }); const t = toile(128, 128, logoVelo); if (t) for (const s of L) { const p = P(x, s); plat(1.3, 2, new T.MeshBasicMaterial({ map: t, transparent: true }), p[0], p[2], .026); } }
    function txt(s, x, L) { J?.push({ t: 'texteSol', texte: s, lat: x, s: L }); const t = toile(256, 256, k => { k.fillStyle = '#f6f6f2'; k.font = '900 120px Overpass,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(s, 128, 128, 250); }); if (t) for (const d of L) { const p = P(x, d); plat(2.6, 5, new T.MeshBasicMaterial({ map: t, transparent: true }), p[0], p[2], .026); } }
    function rail(o) { J?.push({ t: 'rail', o }); const d = o.d ?? 22; plat(200, 4.4, 'ballast', 0, -d, .0); for (let x = -60; x < 60; x += .62) if (x < xG - .3 || x > xD + .3) L.b(0x6e6257, x, .03, -d, .24, .1, 2.6); plat(xD - xG, 4.6, 'route', (xD + xG) / 2, -d, .012); for (const q of [-.72, .72]) m(box(200, .1, .09), X('rail'), 0, .035, -d + q, S, false);
      if (o.caten) for (const x of [-30, 26]) L.b(0x8d949c, x, 3.5, -d - 3, .2, 7, .2);
      D.maison(L, D.repere(bordD + 11, 0, -d - 6, -.2), al, { w: 8 });
      const bar = (lat, dir, z) => { const p = P(lat, d + z); m(box(.35, 1.15, .45), mat(0xe9ebed), p[0], .57, p[2], S); if (o.b !== undefined) { const L = (nl * V) - .2, g = new T.Group(); for (let i = 0; i < 6; i++) m(box(L / 6, .12, .07), mat(i % 2 ? 0xffffff : 0xd8161b), dir * (i + .5) * L / 6, 0, 0, g); g.position.set(p[0], 1.05, p[2]); g.rotation.z = -dir * (1 - o.b) * -1.35; S.add(g); }
        if (o.f !== undefined) { const f = new T.Group(); m(cyl(.05, .05, 2.5, 10), mat(0xf2f3f4), 0, 1.25, 0, f); m(new T.CircleGeometry(.4, 28), mat(0xffffff), 0, 2.35, -.01, f, false); m(new T.CircleGeometry(.36, 28), mat(0x17191c), 0, 2.35, 0, f, false); const l = m(new T.CircleGeometry(.17, 24), o.f === 1 ? lum(0xff1d12) : mat(0x5a1512), 0, 2.35, .02, f, false); f.position.set(p[0] + Math.sign(dir) * -.55, 0, p[2]); if (dir > 0) f.rotation.y = Math.PI; S.add(f); if (o.f === 1) R.blinks.push(l); } };
      if (o.b !== undefined) { bar(xD + .45, -1, -3.6); bar(xG - .45, 1, 3.6); }
      if (o.train) { const g = new T.Group(); g.userData.genre = ['train', '', { voitures: 3, longueur: 17, axe: 'x' }]; for (let i = 0; i < 3; i++) { m(box(17, 2.7, 2.75), mat(0xe9ecf0, { roughness: .35 }), i * 17.6, 2.25, 0, g); m(box(17.02, .5, 2.77), mat(0x1f62a8, { roughness: .4 }), i * 17.6, 1.25, 0, g, false); for (const q of [-4.4, 4.4]) m(box(1.4, 2.1, 2.79), mat(0xe2502a), i * 17.6 + q, 2.0, 0, g, false); for (let j = 0; j < 7; j++) m(box(1.45, .85, 2.8), mat(0x26313d, { roughness: .2 }), i * 17.6 - 6.9 + j * 2.3, 2.75, 0, g, false); m(box(16.4, .3, 2.2), mat(0x59616a), i * 17.6, 3.7, 0, g); m(box(14, .5, 2), mat(0x24272c), i * 17.6, .6, 0, g); } ajoute(compacter(g), o.train, -d); } }
    function tunnel(d) { J?.push({ t: 'tunnel', d }); const w = (xD - xG) / 2 + 2.2, c = (xD + xG) / 2, s = new T.Shape(); s.moveTo(-60, -1); s.lineTo(60, -1); s.lineTo(60, 9); s.quadraticCurveTo(30, 19, 8, 17); s.lineTo(-14, 18); s.quadraticCurveTo(-36, 16, -60, 7); s.closePath(); const h = new T.Path(); h.moveTo(-w, -1); h.lineTo(-w, 3.4); h.absarc(0, 3.4, w, Math.PI, 0, true); h.lineTo(w, -1); h.closePath(); s.holes.push(h); m(new T.ShapeGeometry(s), surface(neige ? 0xe9eff4 : 0x77885a, { tache: .3, grain: .25 }), c, 0, -d, S);
      const an = new T.Shape(); an.absarc(0, 3.4, w + 1.1, 0, Math.PI, false); an.lineTo(-w - 1.1, -.2); an.lineTo(-w, -.2); an.lineTo(-w, 3.4); an.absarc(0, 3.4, w, Math.PI, 0, true); an.lineTo(w, -.2); an.lineTo(w + 1.1, -.2); an.closePath(); m(new T.ExtrudeGeometry(an, { depth: 1.2, bevelEnabled: false }), surface(0xb4afa4, { tache: .12 }), c, 0, -d, S);
      const mt = new T.MeshStandardMaterial({ color: 0x8a8578, side: 2, roughness: 1 }), t = m(new T.CylinderGeometry(w, w, 150, 28, 1, true, 0, Math.PI), mt, c, 3.4, -d - 75, S, false); t.geometry.rotateY(-Math.PI / 2); t.rotation.set(-Math.PI / 2, 0, 0, 'YXZ'); for (const q of [-w, w]) { const k = m(new T.PlaneGeometry(150, 3.6), mt, c + q, 1.7, -d - 75, S, false); k.rotation.y = Math.PI / 2; } for (const s of [-1, 1]) m(box(1.6, .22, 150), X('trottoir'), c + s * (w - .85), .1, -d - 75, S, false);
      for (let i = 0; i < 14; i++) for (const q of [-2, 2]) m(box(.35, .08, 2.6), lum(0xfff0c4), c + q, 3.4 + w - .75, -d - 4 - i * 9, S, false); for (let i = 0; i < 4; i++) { const q = m(box(.05, .5, .9), lum(0x18a050), c + w - .08, 2.6, -d - 12 - i * 28, S, false); q.position.x -= .05; m(box(.08, 2, 1), mat(0x1f7a45), c + w - .05, 1.2, -d - 14 - i * 28, S, false); }
      for (let i = 0; i < 46; i++) { const x = (al() > .5 ? 1 : -1) * (w + 3 + al() * 46); D.arbre(L, c + x, Math.max(1, 15 - Math.abs(x) * .16), -d - 3 - al() * 14, .8 + al() * .5, al, al() > .5 ? 'sapin' : ''); } }
  }
  function logoVelo(k) { k.strokeStyle = '#f6f6f2'; k.lineWidth = 8; k.lineCap = 'round'; k.beginPath(); k.arc(34, 84, 22, 0, 7); k.moveTo(116, 84); k.arc(94, 84, 22, 0, 7); k.moveTo(34, 84); k.lineTo(52, 46); k.lineTo(84, 46); k.lineTo(94, 84); k.moveTo(52, 46); k.lineTo(64, 84); k.lineTo(84, 46); k.moveTo(84, 46); k.lineTo(80, 32); k.lineTo(94, 32); k.stroke(); }
  function fleches(k, x, z, rot) { J?.push({ t: 'fleches', k, x, z, rot }); const L = { T: [[-.09, -1.6], [.09, -1.6], [.09, .5], [.35, .5], [0, 1.6], [-.35, .5], [-.09, .5]], D: [[-.09, -1.6], [.09, -1.6], [.09, .35], [.4, .35], [.4, .02], [1.05, .5], [.4, .98], [.4, .62], [-.09, .62]] }; L.G = L.D.map(([a, b]) => [-a, b]).reverse(); for (const c of k) { const s = new T.Shape(); L[c].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const o = m(new T.ShapeGeometry(s), X('blanc'), x, .024, z, S, false); o.rotation.set(-Math.PI / 2, 0, rot); o.scale.setScalar(1.25); } }

  // piétons et objets libres : [genre, couleur, x, z(monde), cap en degrés, options]
  for (const [k, c, x, z, rot = 0, o = {}] of sp.o ?? []) { const g = ajoute(fabrique(k, c, o), x, z, rot * Math.PI / 180, o.y ?? 0); R.mobiles.push({ g, c, k, libre: 1, o }); }
  // Un seul maillage pour tout le décor
  if (!L.vide()) S.add(L.maille(mv.mat)); if (!FE.vide()) S.add(FE.maille(mv.verni)); if (L.lum && !L.lum.vide()) S.add(L.lum.maille(new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), false)); D.poserEnseignes(ens, S);
  R.ego = ego;
  R.moi = fabrique(sp.moi?.[0] ?? 'voiture', sp.moi?.[1] ?? 'bleu', { cl: sp.cg, ...(sp.moi?.[2] ?? {}) }); R.moi.position.set(ego.x, ego.y ?? 0, ego.z); R.moi.visible = false; S.add(R.moi); if (sp.att) { const t = fabrique('remorque', 'blanc', { t: sp.att }); t.position.set(0, 0, sp.att === 'caravane' ? 5.4 : 4); R.moi.add(t); }
  if (R.moi.userData.blinks) R.blinks.push(...R.moi.userData.blinks);
  // Mon capot, vu depuis le siège : il situe le conducteur et couvre le bitume vide au premier plan
  { const g = new T.PlaneGeometry(1.62, 1.35, 44, 14), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), v = (a.getY(i) + .675) / 1.35, l = 1 - .1 * v * v - .06 * Math.max(0, v - .8) * 5; a.setXYZ(i, x * l, .95 - .055 * v - .13 * v ** 3 - .1 * Math.abs(x / .81) ** 5 + .018 * Math.exp(-(((Math.abs(x) - .5) / .07) ** 2)), -.72 - v * 1.32 + .16 * (x / .81) ** 2 * v); } g.computeVertexNormals();
    const c = R.capot = new T.Group(), jourN = nuit ? .16 : pluie || brouil ? .74 : 1, base = new T.Color(M.COULEURS[sp.moi?.[1] ?? 'bleu'] ?? 0x1c4fd0), C = new Float32Array(a.count * 3), B = k => new T.MeshBasicMaterial({ color: new T.Color(k).multiplyScalar(nuit ? .3 : 1) });
    for (let i = 0; i < a.count; i++) { const x = Math.abs(a.getX(i)) / .81, v = (-.72 - a.getZ(i)) / 1.32, k = (.4 + .3 * v + .22 * Math.exp(-(((x - .28) / .3) ** 2)) * v - .28 * Math.exp(-(((x - .66) / .035) ** 2)) + .2 * Math.exp(-(((x - .6) / .04) ** 2)) - .25 * x ** 6) * jourN; C[i * 3] = base.r * k + .05 * v * jourN; C[i * 3 + 1] = base.g * k + .07 * v * jourN; C[i * 3 + 2] = base.b * k + .09 * v * jourN; } g.setAttribute('color', new T.BufferAttribute(C, 3));
    m(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0, 0, c, false); m(box(4.4, .05, .3), B(0x17181b), 0, .955, -.62, c, false); m(box(4.4, .012, .012), B(0x2c2e33), 0, .983, -.765, c, false); for (const x of [-.42, .3]) { const b = m(box(.62, .012, .016), B(0x08090a), x, .985, -.84, c, false); b.rotation.z = .03; }
    c.position.set(ego.x, ego.y ?? 0, ego.z); if (ego.rot) c.rotation.y = ego.rot; c.visible = false; S.add(c); }
  if (nuit) { const p = sp.phares ?? 'croisement', q = new T.SpotLight(0xfff4d8, p === 'route' ? 620 : 150, p === 'route' ? 150 : 46, p === 'route' ? .5 : .66, 1, 1.15); q.position.set(ego.x, 1.6, ego.z + 2.5); q.target.position.set(ego.x + .4, 0, ego.z - (p === 'route' ? 70 : 22)); if (p !== 'aucun') S.add(q, q.target); if (ville) for (const [x, z] of [[4.4, -8], [-7.5, -17], [4.4, -30], [-7.5, -39]]) { const l = new T.PointLight(0xffd9a0, 34, 26, 1.6); l.position.set(x, 5.6, z); S.add(l); }
    for (const o of R.mobiles) if (!o.libre && !['pieton', 'animal', 'velo', 'moto', 'trottinette'].includes(o.k)) for (const s of [-.62, .62]) { m(box(.34, .15, .05), lum(0xfff8dc), s, .7, -(o.g.userData.L ?? 4) / 2 - .04, o.g, false); m(box(.3, .16, .05), lum(0xd8150f), s, .8, (o.g.userData.L ?? 4) / 2 + .04, o.g, false); } }
  if (pluie || neige) { const n = neige ? 900 : 900, p = []; for (let i = 0; i < n; i++) { const x = ego.x + (al() - .5) * 30, y = al() * 12, z = ego.z - 2 - al() * 34; if (neige) p.push(x, y, z); else p.push(x, y, z, x + .04, y - .55, z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); let q; if (neige) { const t = toile(32, 32, k => { const r = k.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(.5, '#fffc'); r.addColorStop(1, '#fff0'); k.fillStyle = r; k.fillRect(0, 0, 32, 32); }); q = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: .11, map: t, transparent: true, depthWrite: false })); } else q = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xdfe8f0, transparent: true, opacity: .42 })); S.add(q); R.meteo = q; }
  await Promise.all(att); return R;
}
// La vie autour : les passants marchent, le trafic d'en face avance. Les acteurs de la question, eux, ne bougent jamais.
export function animer(R, t) {
  for (const o of R.ambiants) {
    if (o.roule) { const D = 190, v = o.g.userData.L > 9 ? 15 : 19; let z = o.z + v * t; const fin = R.ego.z + 26; if (z > fin) z = fin - D + (z - fin) % D; o.g.position.z = z; }
    else if (!o.auto) {
      M.marcher(o.g, o.ph + t * 5.2 * o.v); if (!o.course) continue;
      const T2 = 2 * o.course, q = (t * o.v) % T2, a = q < o.course ? q : T2 - q, r = o.ang + (q < o.course ? 0 : Math.PI);
      o.g.position.x = o.x - Math.sin(o.ang) * a; o.g.position.z = o.z - Math.cos(o.ang) * a; o.g.rotation.y = r;
    }
  }
}
const xz = p => ({ x: p[0], y: p[1], z: p[2] });
function retourne(g) { const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } g.attributes.position = n.attributes.position; g.deleteAttribute?.('uv'); g.deleteAttribute?.('normal'); }
export function alea(g) { let a = g >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---- Caméras
export function camera(R, vue, ratio) {
  const sp = R.spec, e = R.recul ? { ...R.ego, z: R.ego.z + R.recul } : R.ego, c = new T.PerspectiveCamera(56, ratio, .2, 900);
  R.capot.visible = vue === 'pov' && !sp.cy; R.capot.position.z = e.z;
  R.moi.visible = vue !== 'pov' && vue !== 'retro' && vue !== 'retroG' && vue !== 'retroD' && !sp.sansmoi;
  if (vue === 'pov') { const y = (sp.cy ?? 1.42) + (e.y ?? 0); c.position.set(e.x - .32, y, e.z + .15); const a = (sp.reg ?? 0) * Math.PI / 180, large = 'xto'.includes(sp.r); c.fov = 2 * Math.atan((large ? .97 : .8) / ratio) * 180 / Math.PI; c.lookAt(e.x - .32 + Math.sin(a) * 20, y - .9 + (sp.haut ?? 0), e.z + .15 - Math.cos(a) * 20); R.capot.position.y = (e.y ?? 0) + Math.max(-.4, Math.min(.02, .437 - .915 * Math.tan(.045 + c.fov * Math.PI / 360 * .9))); }
  else if (vue === 'retro') { c.fov = 24; c.position.set(e.x, 1.5, e.z + 1.6); c.lookAt(e.x, .9, e.z + 30); }
  else if (vue === 'retroD') { c.fov = 26; c.position.set(e.x + 1, 1.15, e.z - .6); c.lookAt(e.x + 4.6, .75, e.z + 22); }
  else if (vue === 'retroG') { c.fov = 26; c.position.set(e.x - 1, 1.15, e.z - .6); c.lookAt(e.x - 4.6, .75, e.z + 22); }
  else { const [dx, dy, dz, tx, tz] = sp.dr ?? (sp.r === 'o' ? [6, 33, 37, 0, 2.5] : 'xt'.includes(sp.r) ? [8, 25, 30, .5, 4.2] : [-11, 11, 13, .5, -9]); const bx = 'xto'.includes(sp.r) ? 0 : e.x, bz = 'xto'.includes(sp.r) ? 0 : e.z; c.fov = 42; if (ratio < 1.45) c.fov = 47; c.position.set(bx + dx, dy, bz + dz); c.lookAt(bx + tx, 0, bz + tz); }
  c.updateProjectionMatrix(); return c;
}
