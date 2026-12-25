// Les trajets proposés et l'itinéraire à suivre.
export const TRAJETS = [
  { id: 'ville', t: 'Premier tour de ville', d: 'Priorité à droite, sens unique, feux, stop et giratoire.', m: '3 min', dep: ['W1+', 22], et: ['N1+', 'F+', 'A1-', 'C1S-', 'S1+', 'C2S+', 'A3+', 'N3-', 'N2-'], fin: 34, heure: 'jour', meteo: 'sec', ia: 13, gens: 10 },
  { id: 'ecole', t: 'La sortie de l’école', d: 'Zone 30, piétons partout, passages à surveiller.', m: '2 min', dep: ['A0+', 40], et: ['C1S-', 'S1+', 'C2S+', 'A2-', 'A1-', 'C1S-', 'S1+'], fin: 60, heure: 'jour', meteo: 'sec', ia: 9, gens: 16, ecole: 1 },
  { id: 'autoroute', t: 'L’autoroute', d: 'S’insérer, garder ses distances, dépasser, sortir.', m: '4 min', dep: ['A3+', 34], et: ['K+', 'AR', 'K-'], fin: 120, heure: 'jour', meteo: 'sec', ia: 10, gens: 6 },
  { id: 'neige', t: 'Il neige', d: 'Tout en douceur : le freinage est trois fois plus long.', m: '3 min', dep: ['A3+', 8], et: ['S2-', 'S1-', 'C1S+', 'A0-'], fin: 60, heure: 'jour', meteo: 'neige', ia: 9, gens: 7 },
  { id: 'soiree', t: 'La soirée au bar', d: 'Tu y vas en voiture. Comment tu rentres, c’est toi qui vois.', m: '4 min', dep: ['S2-', 60], et: ['C2S+', 'C2N+', 'N2-', 'N1-', 'C1N-'], fin: 38, heure: 'nuit', meteo: 'sec', ia: 9, gens: 8, bar: 1 }
];
// deux parcours d'examen, entre 30 et 35 minutes ramenées à cinq : ville, campagne, puis ville ou autoroute
export const EXAMENS = { 'examen-1': { et: ['N1+', 'N2+', 'N3+', 'K+', 'K-', 'A3-', 'A2-', 'A1-', 'C1S-', 'S1+', 'C2S+'], fin: 60 }, 'examen-2': { et: ['N1+', 'F+', 'A1-', 'C1S-', 'S1+', 'S2+', 'K+', 'AR', 'K-', 'A3-'], fin: 50 } };
export const RETOUR = { dep: ['C1N-', 38], et: ['C1S-', 'W0-'], fin: 90 };
export const LIEUX = { ville: ['A0+', 30], campagne: ['K+', 40], autoroute: ['AR', 0] };
const arc = (P, Q, R) => { const o = []; for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; o.push([u * u * P[0] + 2 * u * t * R[0] + t * t * Q[0], u * u * P[1] + 2 * u * t * R[1] + t * t * Q[1]]); } return o; };
export const anneau = (th0, th1, r0 = 632.25, r1 = r0) => { const o = [], n = Math.max(2, Math.ceil(Math.abs(th1 - th0) / .9)); for (let i = 0; i <= n; i++) { const k = i / n, t = (th0 + (th1 - th0) * k) * Math.PI / 180, r = r0 + (r1 - r0) * k * k * (3 - 2 * k); o.push([r * Math.cos(t), -r * Math.sin(t)]); } return o; };
const NUM = { D: '1re sortie', T: '2e sortie', G: '3e sortie', U: 'demi-tour' };
/* Itinéraire : une ligne, des manœuvres, et les étapes qui restent. */
export class Itineraire {
  constructor(res, de, s0, etapes, fin) {
    this.res = res; const P = this.P = [], M = this.M = [], V = this.voies = []; let L = 0; const pousser = (Q) => { for (const q of Q) { const p = P.at(-1); if (p) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < .05) continue; L += d; } P.push([q[0], q[1], L]); } }; const v0 = res.voies[de]; let v = v0; const bout = (f, a, b) => { const o = []; for (let s = a; s < b; s += 4) { const q = f.a(s); o.push([q.x, q.z]); } const q = f.a(b); o.push([q.x, q.z]); return o; };
    const rue = w => res.aretes[w.e].nom;
    if (v0) pousser(bout(v0, s0, v0.L)); this.et = etapes; etapes.forEach((e, i) => {
      const der = i === etapes.length - 1; if (e === 'AR' || e === 'AR2') { const g = res.noeuds.G2; if (e === 'AR') { M.push({ s: L, ic: 'gir', t: 'Au giratoire, 1re sortie', n: 'Autoroute', cg: 'D' }); pousser(arc([426.5, 1.75], [441.8, 14.5], [439, 4.5])); pousser(res.ar.entree.P); M.push({ s: L, ic: 'ins', t: 'Accélère et insère-toi', n: 'Clignotant à gauche', cg: 'G', th: 1 }); } const t0 = e === 'AR' ? -22 : s0; if (e === 'AR') { pousser(anneau(-22, -31, 628.75, 628.9)); pousser(anneau(-31, -42, 628.9, 632.25)); } pousser(anneau(e === 'AR' ? -42 : t0, -313)); M.push({ s: L, ic: 'sor', t: 'Sors ici', n: 'Sortie 22', cg: 'D' }); pousser(anneau(-313, -322, 632.25, 628.75)); pousser(anneau(-322, -336, 628.75, 628.75)); pousser(res.ar.sortie.P); M.push({ s: L, ic: 'gir', t: 'Au giratoire, 1re sortie', n: 'Centre-ville', cg: 'D' }); pousser(arc([438.2, -14.5], [426.5, -1.75], [435.5, -4])); v = 'G2'; return; }
      const w = res.voies[e]; let ch; if (v === 'G2') ch = [w]; else if (!v) ch = [w]; else ch = res.chemin(v, w)?.slice(1) ?? [w];
      for (const c of ch) { if (c.lien) { const gir = res.noeuds[c.n].reg === 'gir'; const nom = rue(c.sortie); if (gir) M.push({ s: L, ic: 'gir', x: c.mv, t: 'Au giratoire, ' + NUM[c.mv], n: nom, cg: c.mv === 'T' ? null : c.mv === 'U' ? 'G' : c.mv, l: c }); else if (c.mv !== 'T') M.push({ s: L, ic: c.mv, t: c.mv === 'G' ? 'Tourne à gauche' : 'Tourne à droite', n: nom, cg: c.mv, l: c }); pousser(c.P); V.push(c); } else { V.push(c); const f = der && c === w ? fin : c.L; pousser(bout(c, 0, f)); } } v = w; });
    M.push({ s: L, ic: 'fin', t: 'Arrivée', n: 'Gare-toi et arrête-toi' }); this.L = L; this.s = 0; const z = P.at(-1), y = P.at(-3) ?? P[0]; this.fin = { x: z[0], z: z[1], a: Math.atan2(-(z[0] - y[0]), -(z[1] - y[1])) }; this.d = 0;
  }
  suivre(x, z) { const P = this.P; let b = 1e9, bs = this.s; let i = Math.max(0, (this.i ?? 0) - 12); for (const n = Math.min(P.length - 1, (this.i ?? 0) + 45); i < n; i++) { const p = P[i], q = P[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); if (d < b) { b = d; bs = p[2] + (q[2] - p[2]) * t; this.j = i; } } this.i = this.j; this.s = bs; this.d = b; this.pro = this.M.find(m => m.s > bs - 4); return this; }
}
