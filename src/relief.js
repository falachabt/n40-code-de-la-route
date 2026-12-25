import { T } from './fichiers.js';
import { U } from './lumiere.js';
// Le relief : une côte sur la route de campagne K, montée à 11 %, plateau, descente. Partout ailleurs le sol est plat.
const X0 = 200, L = 92, C = 18, PLAT = 8, P = .11, Z0 = -8, ZI = 17, ZE = 40;
const rampe = t => t <= 0 ? 0 : t < C ? t * t / (2 * C) : t < L - C ? t - C / 2 : t < L ? L - C - (L - t) ** 2 / (2 * C) : L - C;
const X1 = X0 + L + PLAT, X2 = X1 + L; export const COTE = { x0: X0, haut: X0 + L, bas: X1, x1: X2, pente: P };
/* Le relief au-delà de l'autoroute : une grille de hauteurs (monde/relief.bin), lue ici et par la carte graphique. */
let GR = null; export function poserRelief(q, H) { if (!q) { GR = null; return; } GR = { ...q, H, x1: q.x0 + (q.nx - 1) * q.pas, z0: -q.y0 - (q.ny - 1) * q.pas, z1: -q.y0 }; const t = new T.DataTexture(H, q.nx, q.ny, T.RedFormat, T.FloatType); t.internalFormat = 'R32F'; t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; U.tRelief.value = t; }
function grille(x, z) { const g = GR; if (!g || x <= g.x0 || x >= g.x1 || z <= g.z0 || z >= g.z1) return 0; const u = (x - g.x0) / g.pas, v = (-z - g.y0) / g.pas, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * g.nx + i, H = g.H; return (H[o] * (1 - a) + H[o + 1] * a) * (1 - b) + (H[o + g.nx] * (1 - a) + H[o + g.nx + 1] * a) * b; }
/* o : la voiture (ou une hauteur déjà connue). Sert sur le pont : on est dessus, ou dessous sur l'autoroute. */
export function hauteur(x, z, o) { const n = typeof o === 'number', c = o && !n; if (c && Math.abs(x - (o.xv ?? x)) + Math.abs(z - (o.zv ?? z)) > 40) o.yv = undefined; if (c) { o.xv = x; o.zv = z; } if (x < X2 || !GR) { const y = cote(x, z); if (c) o.yv = y; return y; } const p = GR.pont; let y = grille(x, z); if (x > p[0] && x < p[1] && Math.abs(z) < p[2] && o !== undefined && (n ? o : o.yv ?? (o.seg?.e === 'M0' || o.seg?.sortie?.e === 'M0' || !o.seg && Math.abs(Math.sin(o.a ?? 0)) > .7 ? 9 : 0)) > 3) y = p[3]; if (c) o.yv = y; return y; }
const loinDuRelief = x => x < X0 - 3 || x > X2 + 3 && (!GR || x < GR.x0 - 3);
function cote(x, z) { if (x <= X0 || x >= X2) return 0; const a = Math.abs(z - Z0); if (a >= ZE) return 0; let k = 1; if (a > ZI) { const t = (ZE - a) / (ZE - ZI); k = t * t * (3 - 2 * t); } return P * (x < X1 ? rampe(x - X0) : rampe(X2 - x)) * k; }
/* pente dans la direction a (cap) : positive si ça monte devant */
export function pente(x, z, a, o, d = 1.3) { if (loinDuRelief(x)) return 0; o = typeof o === 'object' ? o?.yv : o; const s = Math.sin(a) * d, c = Math.cos(a) * d; return (hauteur(x - s, z - c, o) - hauteur(x + s, z + c, o)) / (2 * d); }
export const devers = (x, z, a, o, d = .8) => { if (loinDuRelief(x)) return 0; o = typeof o === 'object' ? o?.yv : o; const s = Math.sin(a) * d, c = Math.cos(a) * d; return (hauteur(x + c, z - s, o) - hauteur(x - c, z + s, o)) / (2 * d); };
const f = v => Number(v).toFixed(4);
export const RELIEF = `
float rp(float t){return t<=0.?0.:t<${f(C)}?t*t/${f(2 * C)}:t<${f(L - C)}?t-${f(C / 2)}:t<${f(L)}?${f(L - C)}-(${f(L)}-t)*(${f(L)}-t)/${f(2 * C)}:${f(L - C)};}
float rel(vec2 p){ if(p.x<=${f(X0)}||p.x>=${f(X2)}) return 0.; float a=abs(p.y-(${f(Z0)})); if(a>=${f(ZE)}) return 0.; float t=clamp((${f(ZE)}-a)/${f(ZE - ZI)},0.,1.); return ${f(P)}*(p.x<${f(X1)}?rp(p.x-${f(X0)}):rp(${f(X2)}-p.x))*t*t*(3.-2.*t); }
uniform highp sampler2D tRelief; float relT(vec2 p,float y){ if(p.x<${f(X2)}) return rel(p); if(y>3.&&p.x>609.&&p.x<671.&&abs(p.y)<6.2) return 7.; ivec2 n=textureSize(tRelief,0); vec2 g=(vec2(p.x,-p.y)-vec2(456.,-600.))/2.5; ivec2 i=ivec2(floor(g)); if(i.x<0||i.y<0||i.x>n.x-2||i.y>n.y-2) return 0.; vec2 a=g-vec2(i); return mix(mix(texelFetch(tRelief,i,0).r,texelFetch(tRelief,i+ivec2(1,0),0).r,a.x),mix(texelFetch(tRelief,i+ivec2(0,1),0).r,texelFetch(tRelief,i+ivec2(1,1),0).r,a.x),a.y); }
vec3 reln(vec2 p){ if(p.x<=${f(X0 - 1)}||p.x>=${f(X2 + 1)}) return vec3(0.,1.,0.); return normalize(vec3(rel(p-vec2(1.,0.))-rel(p+vec2(1.,0.)),2.,rel(p-vec2(0.,1.))-rel(p+vec2(0.,1.)))); }
`;
/* découpe les grands triangles du sol qui touchent la côte, pour qu'ils en suivent la forme (même coupe des deux côtés d'une arête : pas de fente) */
export function decouper(pos, ks, idx, max = 7) {
  const P = Array.from(pos), K = Array.from(ks), I = [], M = new Map(); const touche = (a, b, c) => { const X = [P[a * 3], P[b * 3], P[c * 3]], Z = [P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]]; return Math.max(...X) > X0 && Math.min(...X) < X2 && Math.max(...Z) > Z0 - ZE && Math.min(...Z) < Z0 + ZE; };
  const dansA = (a, b) => { const x0 = Math.min(P[a * 3], P[b * 3]), x1 = Math.max(P[a * 3], P[b * 3]), z0 = Math.min(P[a * 3 + 2], P[b * 3 + 2]), z1 = Math.max(P[a * 3 + 2], P[b * 3 + 2]); return x1 > X0 && x0 < X2 && z1 > Z0 - ZE && z0 < Z0 + ZE; };
  const long = (a, b) => dansA(a, b) ? Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 2] - P[b * 3 + 2]) : enVille(a) && enVille(b) ? Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 2] - P[b * 3 + 2]) * max / 32 : 0, enVille = i => Math.abs(P[i * 3]) < 230 && Math.abs(P[i * 3 + 2]) < 170;
  const mil = (a, b) => { const k = a < b ? a * 4e6 + b : b * 4e6 + a; let m = M.get(k); if (m === undefined) { m = P.length / 3; P.push((P[a * 3] + P[b * 3]) / 2, (P[a * 3 + 1] + P[b * 3 + 1]) / 2, (P[a * 3 + 2] + P[b * 3 + 2]) / 2); K.push(K[a]); M.set(k, m); } return m; };
  const F = []; for (let i = 0; i < idx.length; i += 3) F.push([idx[i], idx[i + 1], idx[i + 2]]);
  while (F.length) { const [a, b, c] = F.pop(); if (!touche(a, b, c) && !(enVille(a) && enVille(b) || enVille(b) && enVille(c) || enVille(c) && enVille(a))) { I.push(a, b, c); continue; } const l = [long(a, b), long(b, c), long(c, a)], m = Math.max(...l); if (m <= max) { I.push(a, b, c); continue; } if (l[0] === m) { const q = mil(a, b); F.push([a, q, c], [q, b, c]); } else if (l[1] === m) { const q = mil(b, c); F.push([a, b, q], [a, q, c]); } else { const q = mil(c, a); F.push([a, b, q], [q, b, c]); } }
  // les triangles sans épaisseur ne montrent rien et peuvent laisser un trait à l'écran
  const J = []; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], ar = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), l = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)); if (ar / l > .004) J.push(I[i], I[i + 1], I[i + 2]); else decouper.vides = (decouper.vides ?? 0) + 1; }
  return { p: new Float32Array(P), k: new Uint8Array(K), i: new Uint32Array(J) };
}
