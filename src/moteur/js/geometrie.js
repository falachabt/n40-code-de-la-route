// Fichier produit par scripts/contenu.mjs à partir de scene.js.
const V = 3.5;
const DIR = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
const droite = ([x, z]) => [-z, x];
const neg = ([x, z]) => [-x, -z];
const sortie = (bras, mv) => { const h = neg(DIR[bras]); const s = mv === 'D' ? droite(h) : mv === 'G' ? neg(droite(h)) : h; return Object.keys(DIR).find(k => DIR[k][0] === s[0] && DIR[k][1] === s[1]); };
function trajectoire(bras, mv, depuis = 10, jusque = 42) {
  const d = DIR[bras], h = neg(d), r = droite(h), s = DIR[sortie(bras, mv)], rs = droite(s), o = V / 2, k = 5.6, P = [];
  const ligne = (a, b, n) => { for (let i = 0; i < n; i++) { const t = i / n; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } };
  const pt = (v, l, dd, ll) => [v[0] * dd + l[0] * ll, v[1] * dd + l[1] * ll];
  const A = pt(d, r, depuis, o), B = pt(d, r, Math.min(k, depuis), o), C = pt(s, rs, k, o), D = pt(s, rs, jusque, o);
  ligne(A, B, 12);
  if (mv === 'T') ligne(B, C, 14); else { const c = [d[0] ? C[0] * 0 + r[0] * o + s[0] * 0 + rs[0] * o : r[0] * o + rs[0] * o, r[1] * o + rs[1] * o]; for (let i = 0; i < 18; i++) { const t = i / 18, u = 1 - t; P.push([u * u * B[0] + 2 * u * t * c[0] + t * t * C[0], u * u * B[1] + 2 * u * t * c[1] + t * t * C[1]]); } }
  ligne(C, D, 30); P.push(D); return P;
}
function alea(g) { let a = g >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export { alea, trajectoire, sortie };
