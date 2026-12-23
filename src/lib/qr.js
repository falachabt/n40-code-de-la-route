/* Code QR dessiné dans la page, sans service extérieur. Octets, correction M, versions 4 à 6 : jusqu'à 106 caractères, assez pour nos liens. */
const V = { 4: [32, 2, 18, 26], 5: [43, 2, 24, 30], 6: [27, 4, 16, 34] };              // données par bloc, blocs, correction par bloc, centre du repère d'alignement
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const fois = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
function correction(d, n) {
  let g = [1]; for (let i = 0; i < n; i++) { const h = [...g, 0]; g.forEach((c, k) => { h[k + 1] ^= fois(c, EXP[i]); }); g = h; }
  const r = [...d, ...Array(n).fill(0)]; for (let i = 0; i < d.length; i++) { const c = r[i]; if (c) g.forEach((x, k) => { r[i + k] ^= fois(x, c); }); } return r.slice(d.length);
}
const MASQUES = [(l, c) => (l + c) % 2, l => l % 2, (l, c) => c % 3, (l, c) => (l + c) % 3, (l, c) => ((l >> 1) + Math.floor(c / 3)) % 2, (l, c) => l * c % 2 + l * c % 3, (l, c) => (l * c % 2 + l * c % 3) % 2, (l, c) => ((l + c) % 2 + l * c % 3) % 2];
function penalite(M) {
  const n = M.length; let p = 0, noirs = 0;
  for (const G of [M, M[0].map((_, i) => M.map(l => l[i]))]) for (const L of G) {
    let k = 1; for (let i = 1; i <= n; i++) if (i < n && L[i] === L[i - 1]) k++; else { if (k > 4) p += k - 2; k = 1; }
    const s = L.join(''); for (const m of ['10111010000', '00001011101']) for (let i = s.indexOf(m); i >= 0; i = s.indexOf(m, i + 1)) p += 40;
  }
  for (let l = 0; l < n; l++) for (let c = 0; c < n; c++) { noirs += M[l][c]; if (l && c && M[l][c] === M[l - 1][c] && M[l][c] === M[l][c - 1] && M[l][c] === M[l - 1][c - 1]) p += 3; }
  return p + 10 * Math.floor(Math.abs(noirs * 20 / (n * n) - 10));
}
export function qr(texte) {
  const o = [...new TextEncoder().encode(texte)], v = Object.keys(V).find(v => V[v][0] * V[v][1] - 2 >= o.length); if (!v) return null;
  const [parBloc, blocs, ec, al] = V[v], n = 17 + 4 * v, total = parBloc * blocs;
  let b = '0100' + o.length.toString(2).padStart(8, '0') + o.map(x => x.toString(2).padStart(8, '0')).join('') + '0000'; b = b.padEnd(Math.ceil(b.length / 8) * 8, '0');
  const D = b.match(/.{8}/g).slice(0, total).map(x => parseInt(x, 2)); for (let i = 0; D.length < total; i++) D.push(i % 2 ? 17 : 236);
  const B = Array.from({ length: blocs }, (_, i) => D.slice(i * parBloc, (i + 1) * parBloc)), C = B.map(x => correction(x, ec)), suite = [];
  for (let i = 0; i < parBloc; i++) for (const x of B) suite.push(x[i]); for (let i = 0; i < ec; i++) for (const x of C) suite.push(x[i]);
  const bits = suite.map(x => x.toString(2).padStart(8, '0')).join('') + '0000000';
  const F = Array.from({ length: n }, () => Array(n).fill(null)), poser = (l, c, x) => { if (l >= 0 && c >= 0 && l < n && c < n) F[l][c] = x ? 1 : 0; };
  for (const [l, c] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); poser(l + i, c + j, d !== 2 && d < 4); }
  for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) poser(al + i, al + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  for (let i = 8; i < n - 8; i++) { poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }
  const format = (M, m) => { let r = m << 10; for (let i = 14; i > 9; i--) if (r >> i & 1) r ^= 0x537 << i - 10; const f = (m << 10 | r) ^ 0x5412, x = i => f >> i & 1;       // correction M : 00
    for (let i = 0; i < 6; i++) M[i][8] = x(i); M[7][8] = x(6); M[8][8] = x(7); M[8][7] = x(8); for (let i = 9; i < 15; i++) M[8][14 - i] = x(i);
    for (let i = 0; i < 8; i++) M[8][n - 1 - i] = x(i); for (let i = 8; i < 15; i++) M[n - 15 + i][8] = x(i); M[n - 8][8] = 1; };
  format(F, 0); let meilleur = null, min = Infinity;
  for (let m = 0; m < 8; m++) {
    const M = F.map(l => [...l]); let k = 0;
    for (let c = n - 1, monte = true; c > 0; c -= 2, monte = !monte) { if (c === 6) c--; for (let i = 0; i < n; i++) { const l = monte ? n - 1 - i : i; for (const x of [c, c - 1]) if (F[l][x] === null) M[l][x] = +(bits[k++] ?? 0) ^ (MASQUES[m](l, x) === 0 ? 1 : 0); } }
    format(M, m); const p = penalite(M); if (p < min) { min = p; meilleur = M; }
  }
  return { n, d: meilleur.map((L, l) => L.map((x, c) => x ? `M${c} ${l}h1v1h-1z` : '').join('')).join('') };
}
