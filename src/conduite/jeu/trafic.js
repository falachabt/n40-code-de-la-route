// Les autres : voitures en ville, autoroute, piétons. Ils respectent le code, et ils comptent sur toi.
import { borne, ecart } from './reseau.js';
import { boiteV } from './voiture.js';
import { Vehicule } from './vehicules.js';
import { Passant } from './personnes.js';
import { hauteur, pente } from './relief.js';
import { alea } from './alea.js';
const PARC = [['citadine', 'blanc'], ['berline', 'gris'], ['suv', 'noir'], ['citadine', 'rouge'], ['fourgon', 'blanc'], ['berline', 'nuit'], ['suv', 'acier'], ['bus', 'blanc'], ['citadine', 'jaune'], ['break_', 'sable'], ['moto', 'noir'], ['velo', 'vert'], ['break_', 'acier'], ['fourgon', 'gris'], ['velo', 'bleu'], ['camion', 'vert']];
const ROUTE_AR = [['berline', 'noir'], ['semi', 'gris'], ['suv', 'blanc'], ['citadine', 'gris'], ['fourgon', 'blanc'], ['berline', 'bleu'], ['camion', 'blanc'], ['suv', 'rouge'], ['berline', 'acier'], ['semi', 'gris'], ['citadine', 'blanc'], ['break_', 'gris'], ['suv', 'nuit']];
const GENS = [0, 1, 2, 3, 4, 5, 'enfant0', 0, 3, 5, 1, 4, 2, 'enfant1', 3, 0];
const VMAX = { velo: 5, bus: 11.5, camion: 11.8, moto: 13.5 };
export class Trafic {
  static async creer(scene, res, dense = 1, F = { Vehicule, Passant }) { const { Vehicule, Passant } = F;
    const t = new Trafic(); t.res = res; t.scene = scene; t.dense = dense; const A = await Promise.all(PARC.map(([g, c]) => Vehicule.creer(g, c))), B = await Promise.all(ROUTE_AR.map(([g, c]) => Vehicule.creer(g, c))), G = await Promise.all(GENS.map(n => Passant.creer(n)));
    t.ia = A.map((v, i) => ({ v, i, libre: true, seg: null, s: 0, vit: 0, L: v.L, l: v.l, vmax: VMAX[v.genre] ?? 13.4 + (i % 3) * .3, o: {} })); t.ar = B.map((v, i) => ({ v, i, libre: true, vit: 30, L: v.L, l: v.l, o: {}, cible: ['semi', 'camion'].includes(v.genre) ? 24.5 : 30.5 + (i * 7 % 5) * 1.1 })); t.gens = G.map((p, i) => ({ p, i, libre: true, ph: i * .37 }));
    for (const q of [...A, ...B]) { q.g.visible = false; scene.add(q.g); } for (const p of G) { p.g.visible = false; scene.add(p.g); }
    // passages piétons rencontrés par chaque voie
    for (const f of [...Object.values(res.voies), ...res.liens]) { f.pps = []; res.plan.pp.forEach(pp => { const q = f.pres(pp.c[0], pp.c[1]); if (q.d < pp.w + .2 && q.s > .05 && q.s < f.L - .05) { const o = f.a(q.s), al = Math.abs((o.x - pp.c[0]) * pp.d[0] + (o.z - pp.c[1]) * pp.d[1]); if (al < .9) f.pps.push({ pp, s: q.s }); } }); }
    for (const k in res.plan.lieux?.passageNiveau?.arret ?? {}) if (res.voies[k]) res.voies[k].pn = res.plan.lieux.passageNiveau.arret[k]; t.monde = { limite: 0 }; return t;
  }
  tout(vider) { for (const q of [...this.ia, ...this.ar, ...this.gens]) { q.libre = true; q.scene = q.coup = null; q.force = 0; (q.p ?? q.v).g.visible = false; } }
  // ------------------------------------------------ ville
  occupants(noeud) { return this.parNoeud.get(noeud) ?? []; }
  indexer() { const M = this.parNoeud = new Map(), S = this.parSeg = new Map(); const mettre = q => { const n = q.seg.lien ? q.seg.n : q.seg.vers; (M.get(n) ?? M.set(n, []).get(n)).push(q); (S.get(q.seg) ?? S.set(q.seg, []).get(q.seg)).push(q); }; for (const q of this.ia) if (!q.libre) mettre(q); if (this.moi?.seg) mettre(this.moi); }
  peut(o, li, d) {
    const R = this.res, reg = R.regime(o.seg), v = Math.max(o.vit, 0);
    if (reg === 'feu') { const f = R.feu(li.n, o.seg.e); if (f === 0) return false; if (f === 1 && d > v * v / 5.4) return false; }
    if (reg === 'stop' && !o.marque) return false;
    const tm = c => (d + c[1] + o.L) / Math.max(v * .5 + 3, 4.2);
    for (const q of this.occupants(li.n)) {
      if (q === o) continue; const lq = q.seg.lien ? q.seg : q.lien; if (!lq) continue; if (lq.de === li.de && !q.seg.lien) continue; const c = li.conf.get(lq);
      if (q.seg.lien) { if (lq === li || lq.de === li.de) continue; if (!c) continue; if (reg === 'gir') { const av = c[2] - q.s; if (av < 15 && av > -5.5) return false; continue; } if (q.s - q.L / 2 < c[3] + .8) { if (q.vit < .2 && q.bloque > 4 && !q.joueur) continue; return false; } continue; }
      if (!c || reg === 'gir') continue; if (!R.cede(li, lq)) continue; const dq = q.seg.L - q.s, tq = (dq + c[2]) / Math.max(q.vit, 2.5); if (q.vit < .3 && dq < 5 && (q.att ?? 0) > 3.2) continue; if (tq < tm(c) + (q.joueur ? 1.6 : .8) && dq < 70) return false;
    }
    if (reg !== 'gir') for (const q of this.parSeg.get(li.sortie) ?? []) if (q.s - q.L / 2 < o.L * .5 + 3.5 && q.vit < 1.5) return false;
    return true;
  }
  conduire(o, dt, moi) {
    let gm = 1e9, v0 = Math.min(o.vmax, (o.seg.voie ? o.seg.v : 50) / 3.6 * .97) * (this.lent ?? 1), gap = 1e9, vl = 0; const li = o.seg.voie ? o.lien : o.seg, demi = o.L / 2;
    const voir = (d, v) => { if (d < gap) { gap = d; vl = v; } };
    // devant moi, sur ma voie puis la suivante
    let d0 = -o.s; const file = o.seg.voie ? [o.seg, o.lien, o.lien.sortie] : [o.seg, o.seg.sortie]; const H = 10 + o.vit * 3 + o.vit ** 2 / 5;
    for (const f of file) { if (d0 > H) break; for (const q of this.parSeg.get(f) ?? []) if (q !== o && !q.joueur && (f !== o.seg || q.s > o.s)) voir(d0 + q.s - demi - q.L / 2, q.vit); if (f !== o.seg && f.lien) for (const q of this.occupants(f.n)) if (q.seg.lien && q.seg !== f && q.seg.de === f.de && q.s < 12 && !q.joueur) voir(d0 + q.s - demi - q.L / 2, q.vit);
      if (f.lien) { const lim = f.mv === 'D' ? 4.6 : f.mv === 'G' ? 6.2 : this.res.noeuds[f.n].reg === 'gir' ? 7 : 99, de = Math.max(0, d0); v0 = Math.min(v0, Math.sqrt(lim * lim + 2 * 1.7 * de)); } else if (f !== o.seg) v0 = Math.min(v0, Math.sqrt((f.v / 3.6) ** 2 + 2 * 1.2 * Math.max(0, d0)));
      if (f.pn && this.ferme) { const d = d0 + f.pn - demi - .5; if (d > -1 && d < H) voir(Math.max(d, .1), 0); } for (const { pp, s } of f.pps) { const d = d0 + s - demi - 2.0; if (d > -1.2 && d < H) for (const g of this.gens) if (!g.libre && g.pp === pp && (g.mode === 'traverse' || g.mode === 'attend' && g.presse)) { const lat = (o.o.x - pp.c[0]) * pp.r[0] + (o.o.z - pp.c[1]) * pp.r[1], reste = (g.u - lat) * g.sens; if (reste < 1.9) { if (o.vit ** 2 / 9 < d + .5) voir(Math.max(d, .1), 0); } } }
      d0 += f.L; }
    // dans le carrefour : quiconque se trouve déjà sur mon trajet
    { const f = o.seg.lien ? o.seg : o.lien, d1 = o.seg.lien ? 0 : o.seg.L - o.s; if (d1 < 6) for (const q of this.occupants(f.n)) if (q !== o && !q.joueur && q.seg.lien && q.seg !== f && Math.hypot(q.x - o.x, q.z - o.z) < 16) { const w = f.pres(q.x, q.z), s0 = o.seg.lien ? o.s : 0; if (w.d < (o.l + q.l) / 2 - .1 && w.s > s0 + .3 && Math.abs(ecart(q.a - o.a)) < 2.2) voir(d1 + w.s - s0 - demi - q.L / 2 * Math.abs(Math.cos(q.a - o.a)) - .4, q.vit * Math.max(0, Math.cos(q.a - o.a))); } }
    // le joueur, où qu'il soit
    if (moi && Math.hypot(moi.x - o.o.x, moi.z - o.o.z) < H + 8) { const s = Math.sin(moi.a), c = Math.cos(moi.a); let d1 = -o.s; boucle: for (const f of file) { for (let u = Math.max(0, -d1); u < f.L && d1 + u < H; u += 1.5) { const p = f.a(u, this.tmp ??= {}), dx = p.x - moi.x, dz = p.z - moi.z, lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < moi.l / 2 + o.l / 2 + .15 && Math.abs(lz) < moi.L / 2 + .4 && d1 + u > demi * .4) { const vp = -(s * Math.sin(p.a) + c * Math.cos(p.a)) * -moi.v; gm = d1 + u - demi - .2; voir(gm, Math.max(0, vp)); break boucle; } } d1 += f.L; } }
    if (o.seg.voie) { const d = o.seg.L - o.s - demi, reg = this.res.regime(o.seg); if (d < 2.4 && o.vit < .25) { o.arr = (o.arr ?? 0) + dt; if (o.arr > .7) o.marque = 1; } if (d > -.8 && d < 6 + o.vit * 1.2 + o.vit ** 2 / 3.6) { if ((d > .2 || !o.parti) && !this.peut(o, li, Math.max(d, 0))) { voir(Math.max(d + 1.3, .3), 0); o.att = (o.att ?? 0) + dt; if (o.att > 6 && reg === 'droite' && o.vit < .2 && !this.occupants(li.n).some(q => q.seg.lien) && this.occupants(li.n).every(q => q === o || q.vit < .5 || q.seg.L - q.s > 30) && alea() < dt * .7) o.force = 1.2; } } }
    o.devantMoi = gm < 24 && gap >= gm - 1e-6 ? 1 : 0; o.imp = o.devantMoi && o.vit < .4 ? (o.imp ?? 0) + dt : 0; if (o.imp > 5 && moi.arret > 3) { o.imp = -7; this.klaxonne?.(o); }
    if (o.coup) { o.coup(dt); gap = 1e9; v0 = Math.max(.1, o.vit); } if (o.force > 0) { o.force -= dt; gap = 1e9; }
    const ss = 2.0 + Math.max(0, o.vit * 1.15 + o.vit * (o.vit - vl) / (2 * Math.sqrt(1.5 * 2.2))); let a = 1.6 * (1 - (o.vit / Math.max(v0, .1)) ** 4 - (gap < 1e8 ? (ss / Math.max(gap, .15)) ** 2 : 0)); a = borne(a, o.vit > .2 ? -8 : -3, 1.8); o.freine = a < -.7; o.dur = a; if (!o.coup) o.vit = Math.max(0, o.vit + a * dt); if (gap < .6) o.vit = Math.min(o.vit, Math.max(0, vl)); if (o.vit < .12 && a <= 0.01) o.vit = 0; o.bloque = o.vit < .2 ? (o.bloque ?? 0) + dt : 0;
    o.s += o.vit * dt; o.klax = Math.max(0, (o.klax ?? 0) - dt);
    while (o.s > o.seg.L) { o.s -= o.seg.L; if (o.seg.voie) { o.seg = o.lien; o.marque = 0; o.arr = 0; o.att = 0; } else { o.seg = o.seg.sortie; o.lien = this.res.choisir(o.seg); if (o.v.genre === 'bus' || o.v.genre === 'camion') { for (let i = 0; i < 4 && o.lien.mv === 'D'; i++) o.lien = this.res.choisir(o.seg); } } }
    const gir = li && this.res.noeuds[li.n].reg === 'gir', dv = o.seg.voie ? o.seg.L - o.s : 0; o.cg = !li ? null : gir ? (o.seg.lien ? (o.seg.L - o.s < 14 ? 'D' : li.mv === 'G' || li.mv === 'U' ? 'G' : null) : dv < 32 ? (li.mv === 'D' ? 'D' : li.mv === 'T' ? null : 'G') : null) : li.mv === 'T' ? null : dv < 34 ? li.mv : null;
    const p = o.seg.a(o.s, o.o); // essieux : l'arrière suit la courbe
    const e = demi * .55, sA = o.s - e; let q; if (sA >= 0) q = o.seg.a(sA, this.tm2 ??= {}); else if (o.seg.lien) q = o.seg.entree.a(o.seg.entree.L + sA, this.tm2 ??= {}); else { q = this.tm2 ??= {}; o.seg.a(0, q); q.x += Math.sin(q.a) * -sA * 1; q.z += Math.cos(q.a) * -sA; } const cx = p.x + (p.x - q.x) * 0, a2 = Math.atan2(-(p.x - q.x), -(p.z - q.z)); o.x = p.x; o.z = p.z; const na = Math.hypot(p.x - q.x, p.z - q.z) > .3 ? a2 : p.a; o.br = borne(ecart(p.a - na) * 1.2, -.5, .5); o.a = na;
  }
  semer(o, moi) {
    const V = this.lv ??= Object.values(this.res.voies); for (let k = 0; k < 8; k++) { const f = V[alea() * V.length | 0]; if (o.v.genre === 'velo' && f.e === 'K') continue; const s = 6 + alea() * (f.L - 24); if (f.L < 30) continue; const p = f.a(s), dx = p.x - moi.x, dz = p.z - moi.z, d = Math.hypot(dx, dz); if (d < 55 || d > 210) continue; const dev = (-Math.sin(moi.a) * dx - Math.cos(moi.a) * dz) / d; const cache = Math.abs(dx) > 14 && Math.abs(dz) > 14 && Math.abs(p.x) < 200; if (!(dev < -.2 || d > 150 || cache)) continue; if (this.ia.some(q => !q.libre && Math.hypot(q.x - p.x, q.z - p.z) < 16)) continue;
      Object.assign(o, { libre: false, seg: f, s, lien: this.res.choisir(f), vit: f.v / 3.6 * .8, marque: 0, att: 0, arr: 0, bloque: 0, x: p.x, z: p.z, a: p.a }); o.v.g.visible = true; return; }
  }
  // ------------------------------------------------ autoroute : u = distance parcourue sur l'anneau, sens des aiguilles d'une montre
  ur(x, z) { return -Math.atan2(-z, x); }        // angle parcouru (croissant dans le sens intérieur)
  rouleAr(o, dt, moi, um) {
    const T2 = Math.PI * 2, R = o.opp ? 646 : 634, da = b => { let d = (b - o.u) % T2; if (d > Math.PI) d -= T2; if (d < -Math.PI) d += T2; return d * R; }; let gap = 1e9, vl = 0, gG = 1e9, gGa = 1e9, gD = 1e9, gDa = 1e9; const lim = (this.limAr ?? 130) / 3.6; let v0 = Math.min(o.cible, lim * .985);
    const lot = this.ar.filter(q => !q.libre && q !== o && q.opp === o.opp).map(q => ({ u: q.u, r: q.r, v: q.vit, L: q.L })); if (moi && um && !o.opp) lot.push({ u: um.u, r: um.r, v: moi.v, L: moi.L, j: 1 });
    for (const q of lot) { const d = da(q.u), g = Math.abs(d) - (o.L + q.L) / 2; if (Math.abs(q.r - o.r) < 1.9 && d > 0 && g < gap) { gap = g; vl = q.v; } const gch = o.opp ? 644.25 : 635.75, dr = o.opp ? 647.75 : 632.25; if (Math.abs(q.r - gch) < 1.9) { if (d > 0) gG = Math.min(gG, g); else gGa = Math.min(gGa, g - Math.max(0, q.v - o.vit) * 4); } if (Math.abs(q.r - dr) < 2.2) { if (d > 0) gD = Math.min(gD, g); else gDa = Math.min(gDa, g - Math.max(0, q.v - o.vit) * 3); }
      if (q.j && q.r < 631 && d > -5 && d < 60 && o.file === 'D') o.courtois = 1.5; }
    const lourd = o.v.genre === 'semi' || o.v.genre === 'camion'; o.courtois = Math.max(0, (o.courtois ?? 0) - dt); o.tch = (o.tch ?? 0) - dt;
    if (o.tch < 0) { if (o.file === 'D' && !lourd && ((gap < 18 + o.vit * 1.7 && vl < v0 - 1.2) || o.courtois) && gG > 34 && gGa > 22) { o.file = 'G'; o.tch = 5; } else if (o.file === 'G' && gD > 55 && gDa > 14 && !o.courtois) { o.file = 'D'; o.tch = 5; } }
    const rc = o.opp ? (o.file === 'D' ? 647.75 : 644.25) : (o.file === 'D' ? 632.25 : 635.75), dr = borne((rc - o.r) * .9, -1.15, 1.15); o.r += dr * dt; o.cg = Math.abs(rc - o.r) > .5 ? o.file : o.tch > 4 ? o.file : null; if (o.courtois && o.file === 'D') v0 -= 2;
    const ss = 4 + Math.max(0, o.vit * 1.7 + o.vit * (o.vit - vl) / 3.8), a = borne(1.3 * (1 - (o.vit / v0) ** 4 - (gap < 1e8 ? (ss / Math.max(gap, .5)) ** 2 : 0)), -8, 1.3); o.freine = a < -1; o.dur = a; if (!o.coup) o.vit = Math.max(0, o.vit + a * dt); o.u += o.vit / R * dt; const th = o.opp ? o.u : -o.u; o.x = o.r * Math.cos(th); o.z = -o.r * Math.sin(th); o.a = o.opp ? th : th + Math.PI; o.a += (o.opp ? -1 : 1) * Math.atan2(dr, Math.max(o.vit, 5)) * (o.opp ? 1 : 1); o.br = 0; o.devantMoi = 0;
  }
  semerAr(o, i, um) { const opp = i % 13 > 7; const base = opp ? -um.u : um.u, d = (alea() < .5 ? -1 : 1) * (170 + alea() * 260) / 634; const u = base + (opp ? Math.abs(d) * (alea() < .5 ? 1 : -1) : d); const lourd = o.v.genre === 'semi' || o.v.genre === 'camion', file = lourd || alea() < .75 ? 'D' : 'G', r = opp ? (file === 'D' ? 647.75 : 644.25) : (file === 'D' ? 632.25 : 635.75); if (this.ar.some(q => !q.libre && q.opp === opp && Math.abs(q.r - r) < 2 && Math.abs(ecart(q.u - u)) * 634 < 45)) return; Object.assign(o, { libre: false, opp, u, r, file, vit: o.cible * .95, tch: 2, courtois: 0 }); o.v.g.visible = true; }
  // ------------------------------------------------ piétons
  semerG(g, moi, t) {
    const pl = this.res.plan; if (g.i % 2 === 0 || this.gensPP) for (let k = 0; k < 6; k++) { const pp = pl.pp[alea() * pl.pp.length | 0], dx = pp.c[0] - moi.x, dz = pp.c[1] - moi.z, d = Math.hypot(dx, dz); if (d > 95 || d < 24) continue; const dev = (-Math.sin(moi.a) * dx - Math.cos(moi.a) * dz) / d; if (dev < .1 && alea() < .8) continue; if (this.gens.some(q => !q.libre && q.pp === pp && q !== g) && alea() < .7) continue; const sens = alea() < .5 ? 1 : -1; Object.assign(g, { libre: false, mode: 'vient', pp, sens, cd: this.dehors(pp) || (alea() < .5 ? 1 : -1), u: -sens * (pp.w + 1.5), w: 5 + alea() * 6, dec: (alea() - .5) * 1.8, v: 1.15 + alea() * .45, tp: 0, presse: false }); g.p.g.visible = true; return; }
    const A = this.la ??= Object.values(this.res.aretes).filter(e => e.id !== 'K' && e.sens === 2); for (let k = 0; k < 6; k++) { const e = A[alea() * A.length | 0], s = 16 + alea() * (e.L - 32), c = alea() < .5 ? -1 : 1, p = e.a(s), dx = p.x - moi.x, dz = p.z - moi.z, d = Math.hypot(dx, dz); if (d < 28 || d > 100) continue; Object.assign(g, { libre: false, mode: 'flane', pp: null, e, s, c, sens: alea() < .5 ? 1 : -1, lat: 3.5 + (e.park[c > 0 ? 1 : 0] ? 2.2 : 0) + 1.9 + alea() * 1.2, v: 1.0 + alea() * .5 }); g.p.g.visible = true; return; }
  }
  // le geste qui va avec l'allure : les pieds avancent de la longueur du pas
  bouger(g, va, dt, geste) { const p = g.p, d = Math.hypot((g.x ?? 0) - this.cx, (g.z ?? 0) - this.cz); p.niveau?.(d); if (d > 120) return; if (!p.geste) { g.ph += va * dt / 1.35; return p.pose(g.ph); } const n = geste ?? (va > 2.2 ? 'course' : va > .1 ? 'marche' : g.i % 5 === 3 ? 'telephone' : 'debout'); g.ph += va > .1 ? va * dt / p.cycle(n) : dt * .22; if (n !== g.nG) { g.nA = g.nG; g.nG = n; g.fo = 0; } g.fo = Math.min(1, (g.fo ?? 1) + dt * 4); if (g.fo < 1 && g.nA) p.geste(g.nA, g.ph, n, g.fo); else p.geste(n, g.ph); }
  // du passage, on vient et on repart côté rue, jamais par le milieu du carrefour
  dehors(pp) { const n = pp.n && this.res.noeuds[pp.n]; if (!n) return 0; const q = pp.d[0] * (pp.c[0] - n.x) + pp.d[1] * (pp.c[1] - n.z); return Math.abs(q) < 2 ? 0 : Math.sign(q); }
  marcher(g, dt, moi) {
    let x, z, a, va = g.v; const pp = g.pp, y = .14;
    if (g.mode === 'flane') { g.s += g.sens * g.v * dt; if (g.s < 14 || g.s > g.e.L - 14) g.sens *= -1, g.s = borne(g.s, 14, g.e.L - 14); const p = g.e.a(g.s, this.tm3 ??= {}); x = p.x + Math.cos(p.a) * g.lat * g.c; z = p.z - Math.sin(p.a) * g.lat * g.c; a = p.a + (g.sens < 0 ? Math.PI : 0); }
    else {
      const P = (u, w) => [pp.c[0] + pp.r[0] * u + pp.d[0] * w, pp.c[1] + pp.r[1] * u + pp.d[1] * w], cap = (dx, dz) => Math.atan2(-dx, -dz); let w = 0;
      if (g.mode === 'vient') { g.w -= g.v * dt; if (g.w <= 0) { g.w = 0; g.mode = 'attend'; g.tp = 0; } [x, z] = P(g.u, g.cd * g.w + g.dec); a = cap(-pp.d[0] * g.cd, -pp.d[1] * g.cd); }
      else if (g.mode === 'attend') { g.tp += dt; va = 0; [x, z] = P(g.u, g.dec); a = cap(pp.r[0] * g.sens, pp.r[1] * g.sens); g.presse = true; let ok = g.tp > .7; const n = pp.n && this.res.noeuds[pp.n]; if (n?.reg === 'feu') { const t = this.res.t % 40, nord = pp.e[0] === 'C', u = nord ? (t + 20) % 40 : t; ok = ok && u > 18.6 && u < 33; g.presse = false; }
        if (ok && moi) { const dx = moi.x - pp.c[0], dz = moi.z - pp.c[1], al = Math.abs(dx * pp.d[0] + dz * pp.d[1]) - 3.6, la = Math.abs(dx * pp.r[0] + dz * pp.r[1]); if (la < 7.5 && al < (moi.av > .8 ? 1.2 : -.1) || moi.seg?.lien && moi.av > 1.6 && Math.hypot(dx, dz) < 5 + moi.av * 2.4 && moi.seg.n === pp.n && !(la < 5 && moi.seg.entree.e === pp.e)) ok = false; else if (la < 9 && moi.av > .8 && al > -3 && al / moi.av < 3.1 && (dx * pp.d[0] + dz * pp.d[1]) * (-Math.sin(moi.a) * pp.d[0] - Math.cos(moi.a) * pp.d[1]) < 0) { ok = false; g.vuMoi = 1; } }
        if (ok) for (const o of this.ia) if (!o.libre) { const dx = o.x - pp.c[0], dz = o.z - pp.c[1], al = Math.abs(dx * pp.d[0] + dz * pp.d[1]) - o.L / 2 - 1.5; if (Math.abs(dx * pp.r[0] + dz * pp.r[1]) < 5 && (al < 0 || o.vit > 2 && al / o.vit < 2)) { ok = false; break; } } if (ok) g.mode = 'traverse'; }
      else if (g.mode === 'traverse') { if (moi) { const [px, pz] = P(g.u + g.sens * .9, g.dec), dx = px - moi.x, dz = pz - moi.z, s = Math.sin(moi.a), c = Math.cos(moi.a), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < moi.l / 2 + .5 && lz > -moi.L / 2 + .5 && lz < moi.L / 2 + .5) va = 0; } g.u += g.sens * va * 1.12 * dt; [x, z] = P(g.u, g.dec); a = cap(pp.r[0] * g.sens, pp.r[1] * g.sens); if (g.u * g.sens > pp.w + 1.6) { g.mode = 'part'; g.w = 0; g.presse = false; } }
      else { g.w += g.v * dt; if (g.w > 26) { g.w = 26; va = 0; } [x, z] = P(g.u, g.cd * g.w + g.dec); a = cap(pp.d[0] * g.cd, pp.d[1] * g.cd); }
      const bord = Math.abs(g.u) - pp.w; g.y = borne(.14 * borne((bord + .15) / .3), 0, .14);
    }
    // sur le trottoir, on s'écarte d'une voiture qui passe trop près, au pas
    g.ex = (g.ex ?? 0) * Math.max(0, 1 - dt * 1.5); g.ez = (g.ez ?? 0) * Math.max(0, 1 - dt * 1.5); x += g.ex; z += g.ez;
    if (moi && g.mode !== 'traverse' && moi.av < 6.5) { const dx = x - moi.x, dz = z - moi.z, s = Math.sin(moi.a), c = Math.cos(moi.a), lx = dx * c - dz * s, lz = dx * s + dz * c, mx = moi.l / 2 + .6 - Math.abs(lx), mz = moi.L / 2 + .7 - Math.abs(lz); if (mx > 0 && mz > 0) { const q = mx < mz + .8 ? [Math.sign(lx) * mx, 0] : [0, Math.sign(lz) * mz], ux = q[0] * c + q[1] * s, uz = -q[0] * s + q[1] * c; g.ex += ux; g.ez += uz; x += ux; z += uz; } }
    g.x = x; g.z = z; this.bouger(g, va, dt); g.a = g.a === undefined ? a : g.a + ecart(a - g.a) * Math.min(1, dt * 8); g.p.g.position.set(x, g.mode === 'flane' ? .14 : g.y ?? y, z); g.p.g.rotation.y = g.a + (va ? 0 : 0);
  }
  maj(dt, moi, cam, { ville = 14, gens = 14, autoroute = 12 } = {}) {
    this.res.t += dt; this.cx = cam.x; this.cz = cam.z; const r = Math.hypot(moi.x, moi.z), mont = moi.x > 470 && Math.abs(moi.z) < 60 || moi.x > 690 && Math.abs(moi.z) < 480 && moi.x < 1700, surAr = r > 560 && r < 700 && !(moi.yv > 3), pres = r < 600 || mont; if (mont) ville = Math.min(ville, 6); const m = this.moi = moi.seg ? { joueur: 1, seg: moi.seg, s: moi.s, vit: moi.av, L: moi.L, lien: moi.lien, att: moi.arret } : null; this.indexer();
    let nb = 0; for (const o of this.ia) { if (o.scene) { o.devantMoi = 0; o.scene(o, dt, moi); continue; } if (!o.libre && (Math.hypot(o.x - moi.x, o.z - moi.z) > 240 || nb >= ville * this.dense)) { o.libre = true; o.v.g.visible = false; } if (o.libre) { if (pres && nb < ville * this.dense && alea() < dt * 5) this.semer(o, moi); if (o.libre) continue; } nb++; o.devantMoi = 0; this.conduire(o, dt, moi); }
    const um = { u: this.ur(moi.x, moi.z), r }; nb = 0; for (let i = 0; i < this.ar.length; i++) { const o = this.ar[i]; if (!o.libre) { const d = Math.hypot(o.x - moi.x, o.z - moi.z); if ((d > 520 && o.x !== undefined) || r < 430 || r > 1100) { o.libre = true; o.v.g.visible = false; } } if (o.libre) { if (r > 470 && r < 1000 && nb < autoroute && alea() < dt * 6) this.semerAr(o, i, um); if (o.libre) continue; } nb++; if (o.coup) o.coup(dt); this.rouleAr(o, dt, surAr ? moi : null, surAr && r < 640 ? um : null); }
    nb = 0; for (const g of this.gens) { if (g.scene) { g.scene(dt, moi); continue; } if (!g.libre) { const d = Math.hypot((g.x ?? moi.x) - moi.x, (g.z ?? moi.z) - moi.z); if (d > 120 || nb >= gens || g.mode === 'part' && g.w >= 26 && d > 40) { g.libre = true; g.p.g.visible = false; g.x = undefined; } } if (g.libre) { if (nb < gens && r < 330 && alea() < dt * 4) { g.a = undefined; this.semerG(g, moi); } if (g.libre) continue; } nb++; this.marcher(g, dt, moi); }
    for (const o of [...this.ia, ...this.ar]) if (!o.libre) { const g = o.v.g, d = Math.hypot(o.x - cam.x, o.z - cam.z); o.y = hauteur(o.x, o.z, o); o.pe = o.x > 190 && o.x < 400 || o.x > 440 ? pente(o.x, o.z, o.a, o) : 0; g.position.set(o.x, o.y, o.z); g.rotation.set(Math.atan(o.pe), o.a, 0, 'YXZ'); o.v.niveau(d); o.v.rouler(o.vit * dt, o.br); o.d = d; }
  }
  lampes(L, monde, sombre, phase) { for (const o of [...this.ia, ...this.ar]) if (!o.libre && o.d < 420) L.vehicule(o.v, o.x, o.z, o.a, { phares: sombre || o.v.genre === 'moto', stop: o.freine || o.vit < .1, cg: o.cg, phase, y: o.y, pente: o.pe }, monde, o.d); }
}
export const boiteIA = o => boiteV(o.x, o.z, o.a, o.L, o.l);
