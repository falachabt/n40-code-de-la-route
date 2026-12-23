// Une situation 3D racontée étape par étape. Tout est calculé d'après (étape, temps) : on peut avancer, reculer, revoir.
// Le moteur 3D du site est réutilisé tel quel : aucune scène n'est modifiée.
//
// Une étape : { t: titre, x: phrase, cam, va, trace, zone, croise, dit, ms }
//   cam    'pov' (au volant), ['pov', angle] (tête tournée, + à droite), 'drone' (vu d'en haut), 'pres' (juste au-dessus de ma voiture), ou { p, v, f } (position, visée, angle),
//          'panneau' ou ['panneau', code] (tout près du panneau), 'retro', 'retroG', 'retroD' (rétroviseurs)
//   sol    bandes colorées au sol : [côté1, côté2, de, à, couleur, étiquette] (route : mètres devant ; croisement : x et z). Une bande peut suivre une voiture : { avec: 'moi', … } ajoute sa position
//   img    à la place de la 3D pour cette étape : « p:AB4 », « v:… », « f:… » ou { nom, svg }
//   va     carrefour : { S: 'loin' | 'ligne' | 'passe' | mètres avant le centre }. Route : { moi: [[côté, mètres], …], 0: […] }
//   trace  bras dont on dessine le chemin au sol. zone : bras surligné. croise : [bras, bras], point où deux chemins se coupent
//   phares 'route' ou 'croisement' (la nuit), à partir de cette étape
//   dit    étiquettes : { S: 'J’attends' }. Préfixe « stop: » rouge, « va: » vert, « n: » numéro
import { T, COULEURS, marcher, feuTricolore } from '../moteur/js/modeles.js';
import { construire, camera, trajectoire, cap, animer, DIR, V } from '../moteur/js/scene.js';
import { webgl } from '../moteur/js/vue3d.js';

export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const inout = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, sort = t => 1 - (1 - t) ** 2.2, part = t => t < .35 ? t * t / (.35 * 1.65) : (.35 + 2 * (t - .35)) / 1.65;
const LOIN = 32, FIN = 60, CAM = 1150;
const long = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return L; };
const sur = (P, L, s) => { s = borne(s, 0, L.at(-1)); let i = 1; while (i < P.length - 1 && L[i] < s) i++; const r = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r, cap([b[0] - a[0], b[1] - a[1]])]; };
// Courbe douce qui passe par tous les points (routes : changement de voie, dépassement).
const lisse = K => { if (K.length < 3) return K; const P = [], g = i => K[borne(i, 0, K.length - 1)]; for (let i = 0; i < K.length - 1; i++) for (let k = 0; k < 14; k++) { const t = k / 14, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; P.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } P.push(K.at(-1)); return P; };

export function filmer(boite, spec, etapes, { fin = () => { }, titre = 'Animation de la situation' } = {}) {
  boite.replaceChildren(); const toile = document.createElement('canvas'), calque = document.createElement('div'); calque.className = 'det-calque'; calque.setAttribute('aria-hidden', 'true');
  toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', titre); boite.append(toile, calque);
  const moteur = webgl(); if (!moteur) return { pret: Promise.resolve(false), aller() { }, detruire() { } };
  const croix = 'xto'.includes(spec.r);
  let R, vivant = true, image = 0, k = 0, t0 = 0, dit = -1, phase = 0, minuterie, visible = true, ambiant = 0, avant = 0, dessine = 0, acteurs = {}, sols = [], bulles = new Map();

  // Giratoire : de la branche (ou d'un angle sur l'anneau) jusqu'à la sortie, dans le sens de circulation.
  const ANGLE = { S: 0, E: 90, N: 180, W: 270 }, tour = b => {
    const c = spec.chemins?.[b] ?? {}, ra = c.ra ?? spec.v?.[b]?.[4] ?? 9.9, cote = ([x, z]) => [-z, x], K = [], anneau = a => { const r = a * Math.PI / 180; return [ra * Math.sin(r), ra * Math.cos(r)]; }; let a0;
    if (typeof b === 'number') a0 = spec.v[b][3]; else { const D = DIR[b], r = cote([-D[0], -D[1]]); for (const d of [LOIN, 27, 22, 18.6]) K.push([D[0] * d + r[0] * V / 2, D[1] * d + r[1] * V / 2]); a0 = ANGLE[b] + 38; }
    const s = c.vers ?? 'N', S = DIR[s], r = cote(S); let a1 = ANGLE[s] - 38; while (a1 < a0 - 1) a1 += 360; if (c.tour) a1 += 360 * c.tour; for (let a = a0; a < a1; a += 13) K.push(anneau(a)); K.push(anneau(a1)); for (const d of [18.6, 24, 32, 45, FIN]) K.push([S[0] * d + r[0] * V / 2, S[1] * d + r[1] * V / 2]); 
    let P = lisse(K); const L = long(P), Q = []; for (let d = 0; d <= L.at(-1); d += .5) Q.push(sur(P, L, d).slice(0, 2)); P = Q; for (let n = 0; n < 3; n++) P = P.map((p, i) => { const w = Math.min(5, i, P.length - 1 - i); let x = 0, z = 0; for (let j = -w; j <= w; j++) { x += P[i + j][0]; z += P[i + j][1]; } return [x / (2 * w + 1), z / (2 * w + 1)]; }); return P;
  };

  /* ---- Acteurs : pour chaque étape, d'où à où et en combien de temps ---- */
  const preparer = () => {
    const mobile = b => b === 'S' ? R.moi : R.mobiles.find(o => o.bras === b)?.g;
    if (croix) for (const b of new Set(['S', ...(spec.v ?? []).map(v => v[2]).filter(b => 'SNEW'.includes(b)), ...(spec.v ?? []).flatMap((v, i) => spec.chemins?.[i] ? [i] : [])])) {
      const g = typeof b === 'number' ? R.mobiles[b].g : mobile(b); if (!g) continue;
      const P = spec.r === 'o' ? tour(b) : trajectoire(b, b === 'S' ? spec.mvS ?? 'T' : spec.v.find(v => v[2] === b)[3] ?? 'T', LOIN, FIN), L = long(P), bout = L.at(-1), dl = (spec.lg?.[b] || spec.pp?.includes(b) || spec.r === 'o' ? R.ligne(b) + .4 : 7.9) + (g.userData.L ?? 4) / 2;
      const ou = m => m === 'loin' ? 0 : m === 'ligne' ? LOIN - dl : m === 'passe' ? bout : typeof b === 'number' ? m * bout : m < 0 ? bout + m : LOIN - m;
      let s = ou(etapes[0].de?.[b] ?? (typeof b === 'number' ? 0 : b === 'S' ? 'loin' : 22)); acteurs[b] = { g, P, L, attente: typeof b === 'number' ? 0 : LOIN - dl, pas: etapes.map(e => { const m = e.va?.[b], a = s; if (m == null) return { a, b: a, d: 0 }; if (m === 'passe' && b === 'S' && spec.r !== 'o' && e === etapes.at(-1)) { s = Math.min(bout, LOIN + 12.5); return { a, b: s, retard: e.retard?.[b] ?? 0, d: e.ms?.[b] ?? 3000, f: inout }; } s = ou(m); const D = Math.abs(s - a); return { a, b: s, retard: e.retard?.[b] ?? 0, d: e.ms?.[b] ?? (D < .01 ? 0 : m === 'passe' ? Math.max(3300, D * 52) : borne(D * 125, 700, 4600)), f: m === 'passe' ? (typeof b === 'number' ? t => t : part) : sort, passe: m === 'passe' }; }) };
    }
    const libres = (cle, g, q, monde) => { q = etapes[0].de?.[cle] ?? q; if (etapes.some(e => e.va?.[cle] || e.dit?.[cle])) acteurs[cle] = { g, monde, pas: etapes.map(e => { const v = e.va?.[cle]; if (!v) return { fixe: q, d: 0 }; if (e.ms?.[cle] === 1) return { fixe: q = v.at(-1), d: 0 }; const K = [q, ...v]; q = v.at(-1); const P = lisse(K), D = long(P); return { P, L: D, a: 0, b: D.at(-1), retard: e.retard?.[cle] ?? 0, d: e.ms?.[cle] ?? (monde ? D.at(-1) * 620 : borne(D.at(-1) * 95, 900, 5200)), f: monde || e.allure?.[cle] === 'cst' ? t => t : { part, sort }[e.allure?.[cle]] ?? inout }; }) }; else if (!monde) acteurs[cle] = { g, pas: etapes.map(() => ({ fixe: q, d: 0, la: 1 })) }; };
    const O = R.mobiles.filter(o => o.libre); O.forEach((o, i) => libres('o' + i, o.g, [o.g.position.x, o.g.position.z], 1)); R.mobiles.forEach((o, i) => { if (o.pose) libres('v' + i, o.g, [o.g.position.x, o.g.position.z], 1); });
    if (!croix) { libres('moi', R.moi, [R.ego.lat, 0]); R.mobiles.forEach((o, i) => { if (!o.libre) libres(i, o.g, [o.lat, o.d]); }); }
  };
  const placer = (cle, i, t, fige) => {
    const A = acteurs[cle], p = A.pas[i]; let u = p.d ? borne((t - (p.retard ?? 0)) / p.d) : 1; if (fige) u = p.passe ? .3 : 1; const e = p.d ? (p.f ?? inout)(u) : 1;
    if (croix && !A.monde) { const s = p.a + (p.b - p.a) * e, [x, z, r] = sur(A.P, A.L, s); A.g.position.x = x; A.g.position.z = z; A.g.rotation.y = r; A.ou = s; A.parti = s > A.L.at(-1) - 1; A.g.visible = !A.parti; }
    else if (croix && !A.monde) return;
    else if (A.monde) { const q = p.fixe ?? sur(p.P, p.L, p.a + (p.b - p.a) * e); A.g.position.x = q[0]; A.g.position.z = q[1]; if (!p.fixe && e > 0 && e < 1) { A.g.rotation.y = q[2]; if (A.g.userData.marche) marcher(A.g, e * p.b * 4.4); } }
    else {                                                 // route : [côté, mètres devant], même en virage ou en côte
      if (p.la) return; const s = p.fixe ? 0 : p.a + (p.b - p.a) * e, q = p.fixe ?? sur(p.P, p.L, s), P = R.place(q[0], q[1]); A.g.position.set(P[0], P[1], P[2]); A.ici = q;
      if (!p.fixe) { const l = p.L.at(-1), a = sur(p.P, p.L, Math.max(0, Math.min(l - .8, s - .4))), b = sur(p.P, p.L, Math.min(l, Math.max(.8, s + .4))), [x1, y1, z1] = R.place(a[0], a[1]), [x2, y2, z2] = R.place(b[0], b[1]), h = Math.hypot(x2 - x1, z2 - z1); if (h > .05) { const recule = etapes[i].recule?.includes(cle) ? Math.PI : 0; A.g.rotation.order = 'YXZ'; A.g.rotation.y = cap([x2 - x1, z2 - z1]) + recule; A.g.rotation.x = Math.atan2(y2 - y1, h) * (recule ? -1 : 1); } }
    }
  };

  /* ---- Dessins au sol ---- */
  const teinte = b => b === 'S' || b === 'moi' ? 0x1f56c8 : COULEURS[(typeof b === 'number' ? spec.v[b] : (spec.v ?? []).find(v => v[2] === b))?.[1]] ?? 0x3c4149;
  const matiere = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: T.DoubleSide, toneMapped: false });
  const ruban = (P, L, s0, s1, couleur) => { const clair = couleur === COULEURS.blanc ? 0x3c4149 : 0xffffff;               // flèche au sol, dévoilée peu à peu
    const n = 70, w = .42, p = [], ix = [], tete = 2.7, bout = s1 - tete; for (let i = 0; i <= n; i++) { const [x, z, r] = sur(P, L, s0 + (bout - s0) * i / n), nx = Math.cos(r) * w, nz = -Math.sin(r) * w; p.push(x - nx, .07, z - nz, x + nx, .07, z + nz); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const plein = (p, c, rang) => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setIndex(ix); const o = new T.Mesh(geo, matiere(c, 1)); o.renderOrder = rang; g.add(o); return geo; };
    const large = p.map((v, i) => { const j = i % 6, k = i - j, c = (p[k + (j % 3)] + p[k + 3 + (j % 3)]) / 2; return j % 3 === 1 ? .066 : c + (v - c) * 1.42; }), g = new T.Group(), bord = plein(large, clair, 1), geo = plein(p, couleur, 2);
    const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute([-1.35, 0, 0, 1.35, 0, 0, 0, 0, -tete], 3)); f.setIndex([0, 1, 2]); const pointe = new T.Group(), dessus = new T.Mesh(f, matiere(couleur, 1)), dessous = new T.Mesh(f, matiere(clair, 1)); dessus.renderOrder = 3; dessous.renderOrder = 2.5; dessous.scale.set(1.32, 1, 1.34); dessous.position.set(0, -.004, .32); pointe.add(dessous, dessus); g.add(pointe);
    return { g, voir(u) { const s = s0 + (bout - s0) * u, [x, z, r] = sur(P, L, s); for (const q of [geo, bord]) q.setDrawRange(0, Math.max(0, Math.floor(n * u)) * 6); pointe.position.set(x, .072, z); pointe.rotation.y = r; g.visible = u > .02; } };
  };
  const bande = b => { const [dx, dz] = DIR[b], h = [-dx, -dz], r = [-h[1], h[0]], l = R.ligne?.(b) ?? 8, D = 26, g = new T.Mesh(new T.PlaneGeometry(dx ? D : V - .3, dx ? V - .3 : D), matiere(0xffd21f, .8)); g.rotation.x = -Math.PI / 2; g.position.set(dx * (l + D / 2) + r[0] * V / 2, .06, dz * (l + D / 2) + r[1] * V / 2); return g; };
  const rencontre = (a, b) => { const A = acteurs[a], B = acteurs[b]; let m = 1e9, c = [0, 0]; for (const p of A.P.slice(8, -26)) for (const q of B.P.slice(8, -26)) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < m) { m = d; c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; } } return c; };
  const poserSols = () => {
    const pose = (o, i, voir) => { R.scene.add(o); sols.push({ o, i, voir }); };
    etapes.forEach((e, i) => {
      for (const b of e.trace ?? []) { const A = acteurs[b]; if (!croix && A) { const q = A.pas[i].P ? A.pas[i] : A.pas[i + 1]?.P ? A.pas[i + 1] : null; if (!q) continue; const W = []; for (let s = 0; s <= q.b; s += .5) { const [l, m] = sur(q.P, q.L, s), [x, , z] = R.place(l, m); W.push([x, z]); } { const [l, m] = q.P.at(-1), sens = Math.sign(m - q.P.at(-2)[1]) || 1; for (let s = .5; s <= 6; s += .5) { const [x, , z] = R.place(l, m + s * sens); W.push([x, z]); } } if (W.length < 12) continue; const WL = long(W), r = ruban(W, WL, (A.g.userData.L ?? 4) / 2 + .3, WL.at(-1), teinte(b)); pose(r.g, i, (t, f) => r.voir(f ? 1 : inout(borne((t - (e.cam !== etapes[i - 1]?.cam ? 300 : 0)) / 1100)))); continue; } if (!A?.P) continue; const deja = etapes[i - 1]?.trace?.includes(b), r = ruban(A.P, A.L, A.attente + ((A.g.userData.L ?? 4) / 2) + .3, spec.r === 'o' ? A.L.at(-1) - 34 : Math.min(A.L.at(-1), LOIN + (b === 'S' && spec.mvS === 'D' ? 15 : 17)), teinte(b)); pose(r.g, i, (t, f) => r.voir(deja || f ? 1 : inout(borne((t - (e.cam !== etapes[i - 1]?.cam ? 500 : 0)) / 1100)))); }
      for (const [l1, l2, s1, s2, c, txt] of e.sol ?? []) { const n = Math.max(1, Math.ceil((s2 - s1) / 2)), p = [], ix = [], ici = (l, s) => croix ? [l, .05, s] : R.place(l, s, .05); for (let k = 0; k <= n; k++) { const s = s1 + (s2 - s1) * k / n; p.push(...ici(l1, s).slice(0, 3), ...ici(l2, s).slice(0, 3)); if (k < n) { const q = k * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setIndex(ix); const g = new T.Mesh(geo, matiere(c, .62)), m = ici((l1 + l2) / 2, (s1 + s2) / 2), deja = (etapes[i - 1]?.sol ?? []).some(b => String(b) === String([l1, l2, s1, s2, c, txt])); g.renderOrder = .5; g.userData.sol = txt ? { txt, p: [m[0], m[1] + .3, m[2]] } : null; pose(g, i, (t, f) => geo.setDrawRange(0, Math.ceil(n * (f || deja ? 1 : inout(borne((t - 350) / 900)))) * 6)); }
      for (const b of [].concat(e.zone ?? [])) { const g = bande(b); pose(g, i, (t, f) => { g.material.opacity = f ? .75 : .8 * borne(t / 400) * (.8 + .2 * Math.cos(t / 260)); }); }
      for (const c of e.croise ? [].concat(e.croise[0]).length > 1 ? e.croise : [e.croise] : []) { const [x, z] = rencontre(...c), g = new T.Mesh(new T.RingGeometry(1.3, 1.85, 40), matiere(0xd5202a, 1)); g.renderOrder = 6; g.rotation.x = -Math.PI / 2; g.position.set(x, .09, z); pose(g, i, (t, f) => { const u = f ? 1 : borne((t - 1500) / 350); g.visible = u > 0; const q = f ? 1 : u * (1 + .13 * Math.sin(t / 190)); g.scale.set(q, q, 1); }); }
    });
  };

  /* ---- Caméras ---- */
  const plaque = code => {                                  // le panneau de ce code (ou le premier) : repéré par sa place dans la scène
    const s = (spec.sg ?? []).find(s => !code || [].concat(s[0])[0] === code); if (!s) return null; const [, d, o = {}] = s, c = croix ? [4, 0, o.d ?? 9] : R.place(o.lat ?? (o.g ? -5 : 4), d); let g = null, m = 1e9;
    R.scene.traverse(q => { const e = q.children[0]; if (e?.geometry?.type !== 'PlaneGeometry' || !e.material?.map || !e.material.isMeshBasicMaterial || q.position.y > 9) return; const l = Math.hypot(q.position.x - c[0], q.position.z - c[2]); if (l < m) { m = l; g = q; } }); return g;
  };
  const oeil = (c, ratio) => {
    if (c && !Array.isArray(c) && typeof c === 'object') { const q = new T.PerspectiveCamera(c.f ?? 42, ratio, .2, 900); if (ratio < 1.45) q.fov *= 1.1; let o = croix || c.fixe ? { x: 0, y: 0, z: 0 } : { x: 0, y: acteurs.moi.g.position.y, z: acteurs.moi.g.position.z }; if (!croix && !c.fixe && spec.vir) { const g = acteurs.moi.g, a = -g.rotation.y, tourne = ([x, y, z]) => [Math.cos(a) * x - Math.sin(a) * z, y, Math.sin(a) * x + Math.cos(a) * z], q0 = tourne([-V / 2, 0, 0]); o = { x: g.position.x + q0[0], y: o.y, z: g.position.z + q0[2] }; c = { ...c, p: tourne(c.p), v: tourne(c.v) }; } q.position.set(c.p[0] + o.x, c.p[1] + o.y, c.p[2] + o.z); q.lookAt(c.v[0] + o.x, c.v[1] + o.y, c.v[2] + o.z); q.updateProjectionMatrix(); return q; }
    if (c === 'pres') { const d = croix ? 0 : R.ego.lat - V / 2; return oeil(croix ? { p: [-3.4, 10.5, 26], v: [1.3, 0, 4.5], f: 46 } : { p: [-2.9 + d, 6.6, 8], v: [1 + d, .2, -10], f: 48 }, ratio); }
    if ((c ?? 'drone') === 'drone' && 'xt'.includes(spec.r) && !spec.dr) return oeil({ p: [5, 20.5, 22.5], v: [.4, 0, 2.2], f: 42 }, ratio);
    if ((c ?? 'drone') === 'drone' && spec.r === 'o' && !spec.dr) return oeil({ p: [4, 28.5, 31], v: [0, 0, 2.4], f: 42 }, ratio);
    if ((c ?? 'drone') === 'drone' && !croix && !spec.dr) return oeil({ p: [-1.5, 15, 14.5], v: [.4, 0, -8], f: 44 }, ratio);
    if ([].concat(c)[0] === 'panneau') { const q = plaque([].concat(c)[1]); if (q) { const p = new T.PerspectiveCamera(34, ratio, .2, 900), a = q.rotation.y, h = q.position.y + (q.children[0]?.position.y ?? 2.3), d = 4.4 + .9 * ((q.children[0]?.geometry?.parameters?.width ?? 1.1) - 1.1), g = q.position.x > 0 ? -.2 : .2; p.position.set(q.position.x + Math.sin(a + g) * d, h - .45, q.position.z + Math.cos(a + g) * d); p.lookAt(q.position.x, h - .12, q.position.z); if (ratio < 1.45) p.fov = 37; p.updateProjectionMatrix(); return p; } return oeil('pov', ratio); }
    const [v, reg] = [].concat(c ?? 'drone'), S = acteurs[croix ? 'S' : 'moi'].g.position, ego = { ...R.ego, x: S.x, y: S.y, z: S.z };
    const tourne = croix ? 0 : -acteurs.moi.g.rotation.y * 180 / Math.PI; return camera({ ...R, ego, recul: 0, spec: { ...spec, reg: (reg ?? spec.reg ?? 0) + (v === 'pov' ? tourne : 0), haut: (spec.haut ?? 0) + (croix ? 0 : 20 * Math.tan(acteurs.moi.g.rotation.x)) } }, v, ratio);
  };
  const viser = (i, t, ratio, fige) => {
    const c = oeil(etapes[i].cam, ratio), prec = i > 0 && etapes[i - 1].cam; if (fige || !prec || JSON.stringify(prec) === JSON.stringify(etapes[i].cam) || /^retro/.test([].concat(etapes[i].cam)[0]) || /^retro/.test([].concat(prec)[0]) || t >= CAM) return [c, etapes[i].cam];
    const a = depart ?? c, u = inout(borne(t / CAM)), q = c.clone(); q.position.lerpVectors(a.position, c.position, u); q.quaternion.slerpQuaternions(a.quaternion, c.quaternion, u); q.fov = a.fov + (c.fov - a.fov) * u; q.updateProjectionMatrix(); return [q, null];
  };
  let depart = null, capotX;

  /* ---- Étiquettes ---- */
  const HAUT = { velo: 2.1, trottinette: 2.1, moto: 2, bus: 3.5, camion: 3.9, utilitaire: 2.7, tram: 3.9, tracteur: 3.3, pieton: 2.1 }, pt = new T.Vector3();
  const etiqueter = (i, c, l, h, t, fige) => {
    const D = { ...etapes[i].dit }, bandes = sols.filter(s => s.i === i && s.o.userData.sol); bandes.forEach((s, n) => { if (s.o.userData.sol.txt) D['@' + n] = s.o.userData.sol.txt; }); for (const [b, el] of bulles) if (!(b in D)) { el.remove(); bulles.delete(b); }
    const pose = [];
    for (const b in D) {
      const [, genre, txt] = /^(?:(stop|va|n):)?(.*)$/.exec(D[b]); let el = bulles.get(b); if (!el) { el = document.createElement('span'); bulles.set(b, el); calque.append(el); } const cl = 'det-bulle' + (genre ? ' ' + genre : ''); if (el.className !== cl) el.className = cl; if (el.textContent !== txt) el.textContent = txt;
      let ok = false; if (b[0] === '@') { pt.fromArray(bandes[b.slice(1)].o.userData.sol.p); ok = true; } else if (b === 'croise') { const s = sols.find(s => s.i === i && s.o.geometry?.type === 'RingGeometry'); if (s && s.o.visible) { pt.copy(s.o.position); pt.y = 1.2; ok = true; } }
      else { const A = acteurs[b]; if (A && !A.parti && (A.g.visible || b !== 'S' && b !== 'moi')) { const kind = b === 'S' || b === 'moi' ? spec.moi?.[0] ?? 'voiture'  : /^o/.test(b) ? 'pieton' : /^v/.test(b) ? R.mobiles[b.slice(1)].k : /^\d/.test(b) ? R.mobiles[b].k : spec.v.find(v => v[2] === b)[0]; pt.set(A.g.position.x, (HAUT[kind] ?? 1.75) + .25, A.g.position.z); ok = true; } }
      if (ok) { pt.project(c); ok = pt.z < 1 && Math.abs(pt.x) < 1.02 && Math.abs(pt.y) < 1.1; } el.hidden = !ok; if (ok) pose.push({ el, x: ((c.userData.miroir ? -pt.x : pt.x) + 1) / 2 * l, y: (1 - pt.y) / 2 * h, w: el.offsetWidth, h: el.offsetHeight });
    }
    pose.sort((a, b) => b.y - a.y); pose.forEach((p, n) => { p.x = borne(p.x, p.w / 2 + 6, l - p.w / 2 - 6); for (const q of pose.slice(0, n)) if (Math.abs(p.x - q.x) < (p.w + q.w) / 2 + 4 && p.y > q.y - q.h - 6) p.y = q.y - q.h - 8; p.y = borne(p.y, p.h + 8, h - 8); p.el.style.transform = `translate(${(p.x - p.w / 2).toFixed(1)}px, ${(p.y - p.h).toFixed(1)}px)`; });
  };

  // Feux qui changent : { feu: { S: 'orange' } } vaut jusqu'à la prochaine étape qui en change.
  const feux = [];
  const poserFeux = () => { if (!etapes.some(e => e.feu)) return; const L = []; R.scene.traverse(o => { if (o.userData.bras && !R.mobiles.some(m => m.g === o)) L.push(o); }); for (const o of L) { const b = o.userData.bras, etats = etapes.map((_, i) => { for (let j = i; j >= 0; j--) if (etapes[j].feu?.[b]) return etapes[j].feu[b]; return spec.fx[b]; }); const G = {}; for (const e of new Set(etats)) { if (e === spec.fx[b]) { G[e] = o; continue; } const g = feuTricolore(e.replace('+', ''), { fleche: e.includes('+'), repete: 1 }); g.position.copy(o.position); g.rotation.copy(o.rotation); R.scene.add(g); if (g.userData.blinks) R.blinks.push(...g.userData.blinks); G[e] = g; } feux.push({ G, etats }); } };
  // La nuit, mes phares avancent avec moi. { phares: 'route' } ou 'croisement' vaut jusqu'à la prochaine étape qui en change.
  let spots; const eclairer = (moi, bas) => { spots ??= (() => { const L = []; R.scene.traverse(o => o.isSpotLight && L.push({ o })); return L; })(); if (!spots.length) return; let genre = spec.phares ?? 'croisement'; for (let j = k; j >= 0; j--) if (etapes[j].phares) { genre = etapes[j].phares; break; } const loin = genre === 'route'; for (const { o } of spots) { const r = moi.g.rotation.y, z = loin ? 70 : 22, av = bas ? 2.5 : -2.4; o.intensity = loin ? 620 : 150; o.distance = loin ? 150 : 46; o.angle = loin ? .5 : .66; o.position.set(moi.g.position.x + Math.sin(r) * av, moi.g.position.y + (bas ? 1.6 : .8), moi.g.position.z + Math.cos(r) * av); o.target.position.set(moi.g.position.x + .4 - Math.sin(r) * z, moi.g.position.y, moi.g.position.z - Math.cos(r) * z); o.target.updateMatrixWorld(); } };
  // Clignotants : { clig: 'D' }, 'G' ou '' par étape. La voiture bleue porte les deux côtés, on n'allume que le bon.
  const cotes = etapes.some(e => e.clig != null); let battre = 1; const cote = i => { for (let j = i; j >= 0; j--) if (etapes[j].clig != null) return etapes[j].clig; return spec.cg ?? ''; };
  const fleche = document.createElement('div'); fleche.className = 'det-clig'; fleche.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 8h9V3l9 9-9 9v-5H3z"/></svg>'; fleche.hidden = true; calque.append(fleche);
  const clignoter = () => { battre = phase; for (const b of R.blinks) b.visible = !!((b.userData.phase ?? 0) ^ phase); if (cotes) for (const b of R.moi.userData.blinks ?? []) b.visible &&= b.getWorldPosition(new T.Vector3()).applyMatrix4(R.moi.matrixWorld.clone().invert()).x > 0 === (cote(k) === 'D') && !!cote(k); };
  const allumer = () => { for (const f of feux) for (const e in f.G) f.G[e].visible = f.etats[k] === e; };

  /* ---- Boucle ---- */
  const duree = i => Math.max(etapes[i].cam === etapes[i - 1]?.cam ? 0 : CAM, etapes[i].croise ? 2400 : 0, etapes[i].trace ? 1700 : 0, ...Object.values(acteurs).map(a => { const p = a.pas[i]; return p.d ? p.d * (p.passe ? .82 : 1) + (p.retard ?? 0) : 0; }));
  let derniere;
  const peindre = (t, fige) => {
    if (!R || !vivant) return; const l = boite.clientWidth, h = boite.clientHeight; if (!l || !h) return; const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(l * dpr), H = Math.round(h * dpr);
    if (toile.width !== w || toile.height !== H) { toile.width = w; toile.height = H; }
    for (const b in acteurs) placer(b, k, t, fige); for (const s of sols) { s.o.visible = s.i === k; if (s.i === k) s.voir(t, fige); }
    const [c, nom] = viser(k, t, l / h, fige), solY = acteurs[croix ? 'S' : 'moi'].g.position.y, bas = c.position.y - solY < 2.4 && [].concat(nom ?? 'pov')[0] === 'pov'; R.capot.visible = bas && !spec.cy && !(Math.abs([].concat(nom ?? etapes[k].cam ?? 'pov')[1] ?? 0) > 16); const moi = acteurs[croix ? 'S' : 'moi']; eclairer(moi, bas); if (bas) { R.capot.position.x = moi.g.position.x - R.ego.x + (capotX ??= R.capot.position.x); } R.moi.visible = !bas && c.position.y - solY > 2.4 && !spec.sansmoi && !moi.parti; allumer(); if (bas) { R.capot.position.z = moi.g.position.z; if (!croix) { R.capot.rotation.order = 'YXZ'; R.capot.rotation.y = moi.g.rotation.y; R.capot.rotation.x = moi.g.rotation.x; } }
    const cg = cote(k); fleche.hidden = !bas || !cg; fleche.className = 'det-clig' + (cg === 'G' ? ' g' : '') + (phase || calme() ? ' on' : ''); c.updateMatrixWorld(); moteur.setSize(w, H, false); moteur.render(R.scene, c); { const x = toile.getContext('2d'), miroir = /^retro/.test([].concat(nom)[0]); x.setTransform(miroir ? -1 : 1, 0, 0, 1, miroir ? w : 0, 0); x.drawImage(moteur.domElement, 0, 0); c.userData.miroir = miroir; } derniere = c; etiqueter(k, c, l, h, t, fige);
  };
  const boucle = t => {
    if (!vivant) return; image = 0; const e = t - t0, D = duree(k), actif = e < D; if (!visible) return;
    if (actif || t - dessine > 48) { if (!actif) ambiant += t - dessine; dessine = t; animer(R, (t - avant) / 1000); peindre(e); }
    if (!actif && dit !== k) { dit = k; fin(k); }
    if (actif || R.ambiants.length && ambiant < 15000) image = requestAnimationFrame(boucle);
  };
  const lancer = () => { if (!image && vivant && R) image = requestAnimationFrame(boucle); };
  const oeilEcran = new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; if (visible && !calme()) lancer(); }), taille = new ResizeObserver(() => R && peindre(calme() ? 0 : performance.now() - t0, calme()));
  const pret = construire({ seul: 1, ...spec, ...(cotes ? { cg: undefined, moi: [spec.moi?.[0] ?? 'voiture', spec.moi?.[1] ?? 'bleu', { ...spec.moi?.[2], cl: 'W' }] } : {}) }).then(r => {
    if (!vivant) return liberer(r); R = r; R.moi.visible = false; preparer(); poserSols(); poserFeux(); avant = performance.now(); if (R.blinks.length && !calme()) minuterie = setInterval(() => { phase ^= 1; clignoter(); if (!image && visible) peindre(performance.now() - t0); }, 430);
    taille.observe(boite); oeilEcran.observe(boite); return true;
  }).catch(e => { console.error('film', e); return false; });
  return {
    pret,
    aller(i, { net = false } = {}) {                       // net : sans rejouer le mouvement de caméra
      if (!R) return; depart = !net && derniere ? derniere.clone() : null; k = i; t0 = performance.now(); dit = -1; ambiant = 0; dessine = t0;
      if (calme()) { cancelAnimationFrame(image); image = 0; peindre(0, true); dit = i; fin(i); } else lancer();
    },
    image: (i, t) => { k = i; peindre(t ?? 1e6, false); },   // pour les contrôles hors écran
    duree: i => duree(i),
    // Mouvement exact d'une étape à l'instant t : sert à refaire la même animation ailleurs (Blender).
    releve(i, t, ratio) { k = i; for (const b in acteurs) placer(b, k, t, false); const [c, nom] = viser(i, t, ratio, false), v = new T.Vector3(); c.getWorldDirection(v); const n = x => +x.toFixed(3); return { cam: { p: c.position.toArray().map(n), dir: v.toArray().map(n), fov: n(c.fov), pov: [].concat(nom ?? '')[0] === 'pov' }, acteurs: Object.fromEntries(Object.entries(acteurs).map(([b, A]) => [b, [n(A.g.position.x), n(A.g.position.y), n(A.g.position.z), n(A.g.rotation.y), A.parti ? 0 : 1]])) }; },
    detruire() { vivant = false; clearInterval(minuterie); cancelAnimationFrame(image); oeilEcran.disconnect(); taille.disconnect(); if (R) liberer(R); R = null; }
  };
}
function liberer(R) { R.scene.traverse(o => { o.geometry?.dispose(); o.shadow?.map?.dispose(); }); }
