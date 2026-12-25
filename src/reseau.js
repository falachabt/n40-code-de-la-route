// Le réseau : voies, trajets dans les carrefours, règles de passage, itinéraires.
export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ecart = a => Math.atan2(Math.sin(a), Math.cos(a));
class Fil { constructor(P, plus) { this.P = P; this.x0 = Math.min(...P.map(p => p[0])) - 8; this.x1 = Math.max(...P.map(p => p[0])) + 8; this.z0 = Math.min(...P.map(p => p[1])) - 8; this.z1 = Math.max(...P.map(p => p[1])) + 8; const s = this.s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.L = s.at(-1); Object.assign(this, plus); }
  a(s, o = {}) { const S = this.s, n = S.length; let i = borne(Math.floor(s / this.L * (n - 1)), 0, n - 2) | 0; while (i > 0 && S[i] > s) i--; while (i < n - 2 && S[i + 1] < s) i++; const p = this.P[i], q = this.P[i + 1], l = S[i + 1] - S[i] || 1, t = (s - S[i]) / l; o.x = p[0] + (q[0] - p[0]) * t; o.z = p[1] + (q[1] - p[1]) * t; const j = Math.min(n - 2, i + 1), r = this.P[j + 1], w = borne(t); const a0 = Math.atan2(-(q[0] - p[0]), -(q[1] - p[1])), a1 = Math.atan2(-(r[0] - this.P[j][0]), -(r[1] - this.P[j][1])); o.a = a0 + ecart(a1 - a0) * (j > i ? w * .5 : 0); return o; }
  pres(x, z) { let b = 1e9, bs = 0, bl = 0; for (let i = 0; i < this.P.length - 1; i++) { const p = this.P[i], q = this.P[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz || 1e-6, t = borne(((x - p[0]) * dx + (z - p[1]) * dz) / l2), ex = x - p[0] - dx * t, ez = z - p[1] - dz * t, d = ex * ex + ez * ez; if (d < b) { b = d; bs = this.s[i] + Math.sqrt(l2) * t; bl = (dx * ez - dz * ex) / Math.sqrt(l2); } } return { d: Math.sqrt(b), s: bs, lat: bl }; } }   // lat > 0 : à droite du sens
const NOMS_BRAS = {};
export class Reseau {
  constructor(plan) {
    this.plan = plan; this.voies = {}; for (const v of plan.voies) this.voies[v.id] = new Fil(v.P, { id: v.id, e: v.e, sens: v.sens, de: v.de, vers: v.vers, v: v.v, voie: 1, suite: [] });
    this.liens = plan.liens.map((l, i) => { const f = new Fil(l.P, { id: i, n: l.n, de: l.de, vers: l.vers, mv: l.mv, se: l.se, lien: 1, conf: new Map() }); this.voies[l.de].suite.push(f); f.sortie = this.voies[l.vers]; f.entree = this.voies[l.de]; return f; });
    for (const [a, b, a0, a1, b0, b1] of plan.conf) { const A = this.liens[a], B = this.liens[b]; A.conf.set(B, [A.s[a0], A.s[a1], B.s[b0], B.s[b1]]); B.conf.set(A, [B.s[b0], B.s[b1], A.s[a0], A.s[a1]]); }
    this.aretes = {}; for (const e of plan.aretes) this.aretes[e.id] = new Fil(e.P, { id: e.id, a0: e.a, b: e.b, sens: e.sens, v: e.v, park: e.park, nom: e.nom, axc: plan.axc.filter(q => q[0] === e.id).map(q => [q[1], q[2]]) });
    this.noeuds = plan.noeuds; this.t = 0; for (const p of plan.pp) { p.L = p.w; } const f = this.fondu = {};
    // angle d'arrivée de chaque voie
    for (const id in this.voies) { const v = this.voies[id]; v.angFin = v.a(v.L).a; v.angDeb = v.a(0).a; }
    const r = plan.ar; this.ar = { ...r, entree: new Fil(r.entree, { id: 'entree' }), sortie: new Fil(r.sortie, { id: 'sortie' }) };
  }
  // 0 rouge, 1 jaune, 2 vert ; cycle de 40 s
  /* ce que montre la lampe : la même chose, sauf quand un agent règle la circulation */
  lampe(n, e) { const A = this.axe; return A?.n === n && A.agent ? e[0] === A.ax ? A.lampe : 2 - A.lampe : this.feu(n, e); }
  feu(n, e) { const A = this.axe; if (A?.n === n) return e[0] === A.ax ? A.f : A.autre; const pa = this.panne?.[n]; if (pa) return pa === 'panne' ? this.t % 1 < .5 ? 1 : 3 : { rouge: 0, jaune: 1, vert: 2 }[pa] ?? 0; const t = this.t % 40, nord = e[0] === 'C'; const u = nord ? (t + 20) % 40 : t; return u < 15 ? 2 : u < 18 ? 1 : 0; }
  regime(v) { const n = this.noeuds[v.vers]; if (n.reg === 'gir') return 'gir'; if (n.reg === 'feu') return this.panne?.[v.vers] === 'panne' ? 'droite' : 'feu'; if (n.reg === 'droite') return 'droite'; return n.cede.includes(v.e) ? n.reg === 'stop' ? 'stop' : 'cede' : 'prio'; }
  // a doit-il céder à b ? (deux trajets du même carrefour)
  cede(a, b) {
    if (a === b || a.de === b.de) return false; const c = a.conf.get(b); if (!c) return false; const ra = this.regime(a.entree), rb = this.regime(b.entree);
    if (ra === 'gir') return false; const da = ecart(b.entree.angFin - a.entree.angFin), face = Math.abs(da) > 2.4, droite = da > .8 && da < 2.4;       // il vient de ma droite
    if (ra === 'feu') { const fa = this.feu(a.n, a.entree.e), fb = this.feu(b.n, b.entree.e); if (fb === 0) return false; return face && a.mv === 'G' && b.mv !== 'G'; }
    const bas = r => r === 'stop' || r === 'cede'; if (bas(ra) !== bas(rb)) return bas(ra); if (face) return a.mv === 'G' && b.mv !== 'G'; return droite;
  }
  choisir(v, hasard = Math.random()) { let L = v.suite.filter(l => l.mv !== 'U' || v.vers === 'G2'); if (this.axe?.agent && this.axe.n === v.vers) L = L.filter(l => l.mv === 'T'); if (this.evite) { const Q = L.filter(l => l.sortie !== this.evite); if (Q.length) L = Q; } const P = L.map(l => l.mv === 'T' ? 1.6 : 1); let t = P.reduce((a, b) => a + b, 0) * hasard; for (let i = 0; i < L.length; i++) { t -= P[i]; if (t <= 0) return L[i]; } return L.at(-1); }
  // voie la plus proche dans le bon sens
  situer(x, z, a) { let b = null, bd = 1e9; const voir = f => { if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) return; const q = f.pres(x, z); if (q.d < 7) { const c = Math.abs(ecart(f.a(q.s).a - a)), k = q.d + c * 2.2; if (k < bd) { bd = k; b = { f, ...q, da: c }; } } }; for (const id in this.voies) voir(this.voies[id]); for (const l of this.liens) voir(l); return b; }
  arete(x, z) { let b = null, bd = 1e9; for (const id in this.aretes) { const f = this.aretes[id], q = f.pres(x, z); if (q.d < bd) { bd = q.d; b = { f, ...q }; } } return b; }
  // plus court chemin de voie en voie
  chemin(de, vers) { if (de === vers) return [de]; const D = new Map([[de, 0]]), p = new Map(), F = [de]; while (F.length) { F.sort((a, b) => D.get(a) - D.get(b)); const v = F.shift(); if (v === vers) break; for (const l of v.suite) { if (l.mv === 'U' && v.vers !== 'G2') continue; const w = l.sortie, d = D.get(v) + l.L + w.L + (l.mv === 'G' ? 12 : 0); if (d < (D.get(w) ?? 1e9)) { D.set(w, d); p.set(w, l); if (!F.includes(w)) F.push(w); } } } if (!p.has(vers)) return null; const R = [vers]; let v = vers; while (v !== de) { const l = p.get(v); R.unshift(l); v = l.entree; R.unshift(v); } return R; }
}
