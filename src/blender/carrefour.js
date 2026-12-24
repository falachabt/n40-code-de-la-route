// Carrefours de N40 en décor Blender : même emploi que js/vue3d.js, monter(boite, spec, options).
// Décors et modèles sont gardés en mémoire : ils ne se chargent qu'une fois, à la première scène ouverte.
import { T, Decor, detail, voiture, engin, passant, habitacle, marques, panneau, clignotant, liberer } from './moteur.js';
const V = 3.5, DIR = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] }, droite = ([x, z]) => [-z, x], neg = ([x, z]) => [-x, -z], cap = ([x, z]) => Math.atan2(-x, -z);
const sortie = (b, mv) => { const h = neg(DIR[b]), s = mv === 'D' ? droite(h) : mv === 'G' ? neg(droite(h)) : h; return Object.keys(DIR).find(k => DIR[k][0] === s[0] && DIR[k][1] === s[1]); };
const doux = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODELE = { voiture: ['voiture', 'citadine'], utilitaire: ['voiture', 'fourgon'], camion: ['engin', 'camion'], bus: ['engin', 'bus'], moto: ['engin', 'moto'] };
export const DECORS = ['decor-xville1', 'decor-xville2']; const PANNEAUX = { AB2: 0, AB3a: 1, AB4: 2 };

// Une scène que ce moteur sait montrer ? Sinon, garder la 3D d'origine.
export function gere(sp) { return !!sp && sp.r === 'x' && (sp.env ?? 'ville') === 'ville' && !sp.w && !sp.pp && !sp.no && !sp.fp && !sp.tramv && !sp.garage && !sp.o && (sp.v ?? []).every(v => MODELE[v[0]] && DIR[v[2]]) && (sp.sg ?? []).every(s => s[0] in PANNEAUX && DIR[s[1]]) && Object.values(sp.fx ?? {}).every(e => ['rouge', 'vert'].includes(e)); }

let base = '', R, commun, etalon;
export const situer = u => { base = new URL(u, location.href).href; };       // dossier qui contient m/ et les décors
function webgl() {
  if (R !== undefined) return R;
  try { R = new T.WebGLRenderer({ antialias: true, stencil: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.setPixelRatio(1); if (!R.capabilities.isWebGL2) R = null; } catch { R = null; }
  return R;
}
const mondes = {};
function monde(n) {                                       // décor, cabine et passants : communs à toutes les questions
  return mondes[n] ??= (async () => {
    const d = await (commun ??= detail(base + 'm/textures.webp')), D = await Decor.charger(`${base}${n}/`, { detail: d }), S = new T.Scene(), m = base + 'm/', gens = []; S.add(D.groupe); D.uniformes.uExpo.value = .889;
    const ambiants = D.info.objets.filter(o => o.kind === 'pieton'); let i = 0;
    await Promise.all(ambiants.map(o => { const k = i++; return passant(m, D, k % 3).then(g => { const M = new T.Matrix4().fromArray(o.M), p = new T.Vector3().setFromMatrixPosition(M), a = Math.atan2(M.elements[8], M.elements[10]); g.position.set(p.x, .14, p.z); g.rotation.y = a; S.add(g); gens.push({ g, x: p.x, z: p.z, a, ph: k * .37, course: 7 }); }); }));
    const cab = await habitacle(m, D); S.add(cab); return { D, S, gens, cab, m };
  })().catch(e => { delete mondes[n]; throw e; });
}
function marcher(W, t) { for (const p of W.gens) { const T2 = 2 * p.course, q = (t * 1.15 + p.ph * 4) % T2, a = q < p.course ? q : T2 - q; p.g.position.x = p.x - Math.sin(p.a) * a; p.g.position.z = p.z - Math.cos(p.a) * a; p.g.rotation.y = p.a + (q < p.course ? 0 : Math.PI); p.g.userData.marche(t * 1.15 / 1.35 + p.ph); } }

// Trajectoire à l'intersection : la même que celle des questions.
export function trajectoire(bras, mv, depuis = 10, jusque = 42) {
  const d = DIR[bras], h = neg(d), r = droite(h), s = DIR[sortie(bras, mv)], rs = droite(s), o = V / 2, k = 5.6, P = [];
  const ligne = (a, b, n) => { for (let i = 0; i < n; i++) { const t = i / n; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }, pt = (v, l, dd, ll) => [v[0] * dd + l[0] * ll, v[1] * dd + l[1] * ll];
  const A = pt(d, r, depuis, o), B = pt(d, r, Math.min(k, depuis), o), C = pt(s, rs, k, o), D = pt(s, rs, jusque, o); ligne(A, B, 12);
  if (mv === 'T') ligne(B, C, 14); else { const c = [r[0] * o + rs[0] * o, r[1] * o + rs[1] * o]; for (let i = 0; i < 18; i++) { const t = i / 18, u = 1 - t; P.push([u * u * B[0] + 2 * u * t * c[0] + t * t * C[0], u * u * B[1] + 2 * u * t * c[1] + t * t * C[1]]); } }
  ligne(C, D, 30); P.push(D); return P;
}

async function placer(sp, W) {
  const { D, m } = W, G = new T.Group(), A = {}, cl = [], att = [], lig = V + 4.2 + .7;
  const poser = (g, x, z, a) => { g.position.set(x, 0, z); g.rotation.y = a; G.add(g); return g; };
  const vehicule = async (k, c, mv) => { const [f, n] = MODELE[k], g = f === 'voiture' ? await voiture(m, D, n, c) : await engin(m, D, n); if (mv === 'D' || mv === 'G') cl.push(...clignotant(g, k, mv === 'D' ? 1 : -1)); return g; };
  // marquage au sol
  const Q = [], seg = (b, s1, s2, lat, w) => { const d = DIR[b], r = droite(neg(d)), q = (s, l) => [d[0] * s + r[0] * l, d[1] * s + r[1] * l]; Q.push([q(s1, lat - w / 2), q(s2, lat - w / 2), q(s2, lat + w / 2), q(s1, lat + w / 2)]); };
  for (const b in DIR) {
    const reg = (sp.lg ?? {})[b], ax = (sp.ax ?? {})[b] ?? sp.axe ?? 'd';
    if (ax === 'c') seg(b, lig, 60, 0, .15); else if (ax === 'd') { let s = lig + .8; if (reg) { seg(b, s, s + 10, 0, .13); s += 13; } for (; s < 95; s += 6.5) seg(b, s, s + 1.5, 0, .13); }
    if (reg === 'stop') seg(b, lig, lig + .5, V / 2 - .1 + .1, V - .2); else if (reg === 'cede') for (let q = .15; q < V - .3; q += 1) seg(b, lig, lig + .5, q + .25, .5); else if (reg === 'feu') for (let q = .1; q < V - .3; q += 1) seg(b, lig, lig + .15, q + .25, .5);
  }
  G.add(marques(D, Q));
  for (const [code, b, o = {}] of sp.sg ?? []) { const h = neg(DIR[b]), r = droite(h), d = o.d ?? lig - .2, lat = V + .75; att.push(panneau(m, D, PANNEAUX[code]).then(g => { poser(g, DIR[b][0] * d + r[0] * lat, DIR[b][1] * d + r[1] * lat, cap(h)); })); }
  for (const b in sp.fx ?? {}) { const h = neg(DIR[b]), r = droite(h), d = lig + .3, lat = V + .7; att.push(engin(m, D, 'feu_' + sp.fx[b]).then(g => { poser(g, DIR[b][0] * d + r[0] * lat, DIR[b][1] * d + r[1] * lat, cap(h)); })); }
  for (const v of sp.v ?? []) { const [k, c, b, mv = 'T', dist, o = {}] = v; att.push(vehicule(k, c, mv).then(g => { const h = neg(DIR[b]), r = droite(h), d = dist ?? lig + g.userData.L / 2 - .2, lat = o.lat ?? V / 2; A[b] = poser(g, DIR[b][0] * d + r[0] * lat, DIR[b][1] * d + r[1] * lat, cap(h)); A[b].userData.mv = mv; })); }
  const ego = { x: V / 2, z: sp.z ?? lig + 8.2 }; att.push(vehicule('voiture', 'bleu', sp.mvS ?? sp.cg).then(g => { A.S = poser(g, ego.x, ego.z, 0); g.userData.mv = sp.mvS ?? 'T'; }));
  await Promise.all(att); return { G, A, cl, ego };
}

export function monter(boite, spec, { vue, titre = 'Situation de conduite en 3D', surLent, vivant: anime = true } = {}) {
  boite.classList.add('scene'); boite.replaceChildren(); const toile = document.createElement('canvas'); toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', titre); boite.append(toile);
  let vues = vue ?? spec.cam ?? 'pov', W, P, vivant = true, phase = 1, image = 0, vie = 0, avant = 0, ecoule = 0, visible = false, lents = 0, n = 0, minuterie; const cam = new T.PerspectiveCamera(50, 1.6, .05, 900), g = spec.graine ?? 0, tour = (g >> 1) & 3;
  const nom = DECORS[g % DECORS.length], larg = (d, a) => 2 * Math.atan(Math.tan(d * Math.PI / 360) / a) * 180 / Math.PI;
  const dessiner = (net = true) => {
    if (!P || !vivant) return; const l = boite.clientWidth, h = boite.clientHeight; if (!l || !h) return; const t0 = performance.now(), dpr = Math.min(devicePixelRatio || 1, lents > 3 ? 1 : 2), w = Math.round(l * dpr), k = Math.round(h * dpr), pov = vues === 'pov', moi = P.A.S;
    if (toile.width !== w || toile.height !== k) { toile.width = w; toile.height = k; } const s = R.domElement; if (s.width !== w || s.height !== k) R.setSize(w, k, false);
    W.S.add(P.G); moi.visible = !pov; W.cab.visible = pov; W.D.dessus(!pov); for (const c of P.cl) c.visible = !!phase; cam.aspect = w / k; P.G.updateMatrixWorld(true);
    const lieu = (x, y, z) => P.G.localToWorld(new T.Vector3(x, y, z));
    if (pov) { cam.near = .05; cam.fov = Math.min(cam.aspect < 1.1 ? 64 : 90, larg(87, cam.aspect)); cam.position.copy(lieu(moi.position.x - .36, 1.22, moi.position.z)); cam.rotation.set(.0, P.G.rotation.y + moi.rotation.y - .02, 0, 'YXZ'); W.cab.position.copy(lieu(moi.position.x, 0, moi.position.z)); W.cab.rotation.y = P.G.rotation.y; W.cab.userData.vitesse(0, spec.cg, phase); const mir = !spec.fx?.S && !(spec.sg ?? []).some(q => q[1] === 'S'); W.cab.userData.montrer(mir); if (mir && (net || !(n++ & 3))) W.cab.userData.retro(R, W.S, W.cab.position, P.G.rotation.y); }
    else { cam.near = .5; cam.fov = cam.aspect < 1.45 ? 47 : 42; cam.position.copy(lieu(3, 34, 25)); cam.lookAt(lieu(.4, 0, 4.9)); }
    cam.updateProjectionMatrix(); R.render(W.S, cam); toile.getContext('2d').drawImage(s, 0, 0); W.S.remove(P.G); return performance.now() - t0;
  };
  const vivre = t => { if (!vivant || !visible || ecoule > 30 || lents > 5) { vie = 0; if (lents > 5) surLent?.(); return; } vie = requestAnimationFrame(vivre); if (t - avant < 40 || image || !P) return; const e = Math.min(.1, (t - avant) / 1000); if (avant && t - avant > 110) lents++; else lents = Math.max(0, lents - .15); ecoule += e; avant = t; marcher(W, W.t = (W.t ?? 0) + e); dessiner(false); };
  const oeil = new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; if (visible && !vie && anime && !calme()) { avant = 0; vie = requestAnimationFrame(vivre); } }, { threshold: .25 }), taille = new ResizeObserver(() => dessiner());
  const pret = (async () => { if (!webgl()) throw new Error('sans WebGL 2'); W = await monde(nom); const p = await placer(spec, W); if (!vivant) return liberer(p.G); p.G.rotation.y = tour * Math.PI / 2; P = p; marcher(W, W.t ?? 0); dessiner(); taille.observe(boite); oeil.observe(boite); boite.classList.add('prete'); if (anime && (P.cl.length || spec.cg)) minuterie = setInterval(() => { phase ^= 1; if (!image && !vie && document.visibilityState === 'visible') dessiner(false); }, 430); })();
  return {
    pret, vue(v) { vues = v ?? (vues === 'pov' ? 'drone' : 'pov'); dessiner(); return vues; }, laquelle: () => vues, acteurs: () => P?.A, redessiner: dessiner,
    rejouer() {
      if (!P || !spec.ordre) return; cancelAnimationFrame(image); vues = 'drone';
      const L = spec.ordre.flatMap((vague, i) => vague.map(b => { const g = P.A[b]; if (!g) return; const d = g.userData.depart ??= { x: g.position.x, z: g.position.z, r: g.rotation.y }; return { g, d, i, P: trajectoire(b, g.userData.mv, Math.max(Math.abs(b === 'S' || b === 'N' ? d.z : d.x), 6), 46) }; })).filter(Boolean), PAS = 1700, DUREE = 2600, t0 = performance.now() + 350, fin = (spec.ordre.length - 1) * PAS + DUREE + 500; let tp = 0;
      const etape = t => {
        if (!vivant) return; const e = t - t0; if (tp) marcher(W, W.t = (W.t ?? 0) + Math.min(.1, (t - tp) / 1000)); tp = t;
        for (const a of L) { const u = borne((e - a.i * PAS) / DUREE), f = doux(u) * (a.P.length - 1), n = Math.min(a.P.length - 2, Math.floor(f)), r = f - n, p = a.P[n], q = a.P[n + 1], x = p[0] + (q[0] - p[0]) * r, z = p[1] + (q[1] - p[1]) * r; a.g.userData.roule?.(Math.hypot(x - a.g.position.x, z - a.g.position.z)); a.g.position.x = x; a.g.position.z = z; if (u > 0 && (q[0] !== p[0] || q[1] !== p[1])) { const c = cap([q[0] - p[0], q[1] - p[1]]); a.g.rotation.y += Math.atan2(Math.sin(c - a.g.rotation.y), Math.cos(c - a.g.rotation.y)) * .35; } }
        dessiner(false);
        if (e < fin && !calme()) image = requestAnimationFrame(etape); else { image = 0; for (const a of L) { a.g.position.x = a.d.x; a.g.position.z = a.d.z; a.g.rotation.y = a.d.r; } dessiner(); }
      };
      image = requestAnimationFrame(etape);
    },
    detruire() { vivant = false; clearInterval(minuterie); cancelAnimationFrame(image); cancelAnimationFrame(vie); oeil.disconnect(); taille.disconnect(); if (P) liberer(P.G); P = null; }
  };
}
