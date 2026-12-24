// Personnes à squelette : 21 os, 13 gestes communs à tous. Même usage que l'ancien Passant : creer(n), pose(t), g.
import { T, modeles, ouvrirGestes } from './fichiers.js';
import { nuanceurs, ombreM, contact } from './vehicules.js';
import { mat } from './monde.js';
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), S = `uniform vec4 uOs[63]; in uvec4 os; in vec4 po; vec3 pl(vec3 v,float w){ vec4 q=vec4(v,w); vec3 r=vec3(0.); for(int k=0;k<4;k++){ int i=int(os[k])*3; r+=po[k]*vec3(dot(uOs[i],q),dot(uOs[i+1],q),dot(uOs[i+2],q)); } return r; }`;
let matP, matO; const matiere = () => { const { VD, FD } = nuanceurs(); return matP ??= mat({ side: T.DoubleSide }, S + VD.replace('vec4(position,1.)', 'vec4(pl(position,1.),1.)').replace('mat3(modelMatrix)*normal', 'mat3(modelMatrix)*pl(normal,0.)'), FD, { uTeinte: { value: V3(1, 1, 1) }, uCouche: { value: 0 }, uFeux: { value: new Array(10).fill(0) }, uOs: { value: new Float32Array(252) } }); };
const matiereO = () => { if (matO) return matO; const m = ombreM(); matO = m.clone(); matO.uniforms = { ...m.uniforms, uOs: { value: new Float32Array(252) } }; matO.vertexShader = S + m.vertexShader.replace('vec4(position,1.)', 'vec4(pl(position,1.),1.)'); return matO; };
let GE; const Q = (a, i, q) => q.set(a[i], a[i + 2], -a[i + 1], a[i + 3]).normalize(), A = new T.Quaternion(), B = new T.Quaternion(), C = new T.Quaternion(), W = V3();
export const NOMS = ['passant0', 'passant1', 'passant2', 'passant3', 'passant4', 'passant5', 'enfant0', 'enfant1', 'agent', 'agente', 'secouriste', 'ouvrier', 'cycliste', 'motard'];
export class Passant {
  static async creer(n) {
    const nom = typeof n === 'number' ? 'passant' + n % 6 : n, p = new Passant(), [M, G] = await Promise.all([modeles(`m/${nom}.bin`), ouvrirGestes('m/gestes.bin')]); GE = G; p.nom = nom; const me = p.me = M[nom].meta; p.k = me.jambe; p.tetes = me.tetes.map(([x, y, z]) => V3(x, z, -y)); p.al = me.aligner.map(a => Q(a, 0, new T.Quaternion())); p.par = G.parents; p.dec = p.tetes.map((h, i) => i ? h.clone().sub(p.tetes[G.parents[i]]).applyQuaternion(p.al[G.parents[i]]) : h.clone());
    p.os = new Float32Array(252); p.G = p.tetes.map(() => new T.Quaternion()); p.X = p.tetes.map(() => V3()); p.g = new T.Group(); const f = (g, m, o) => { const q = new T.Mesh(g, m); q.frustumCulled = false; q.onBeforeRender = (R, S, C, g, m) => { m.uniforms.uOs.value = p.os; m.uniformsNeedUpdate = true; }; if (o) q.renderOrder = 5; p.g.add(q); return q; };
    p.hd = f(M[nom].g, matiere()); p.ld = f(M[nom + '_ld'].g, matiere()); p.o = f(M[nom + '_ld'].g, matiereO(), 1); p.ld.visible = false; p.ct = contact(.25, .25); p.ct.position.y = .03; p.g.add(p.ct); p.geste('marche', 0); return p;
  }
  /* Longueur d'un cycle en mètres : avancer t de distance / cycle pour que les pieds ne glissent pas. */
  cycle(nom = 'marche') { return GE.gestes[this.alias(nom)].pas * this.k; }
  alias(nom) { return nom === 'marche' && this.me.femme ? 'marcheF' : nom; }
  niveau(d) { this.hd.visible = d < 16; this.ld.visible = d >= 16; this.o.visible = d < 60; this.ct.visible = d < 60; }
  pose(t) { this.geste('marche', t); }
  /* geste('marche'|'marcheL'|'course'|'telephone'|'debout'|'stop'|'signe'|'assis'|'pedale'|'moto'|'couche'|'accroupi', t en cycles, mélange vers un autre geste) */
  geste(nom, t, vers, u = 0) {
    const lire = (n, t, k) => { const g = GE.gestes[this.alias(n)], a = (((t % 1) + 1) % 1) * g.n, i = Math.floor(a) % g.n, j = (i + 1) % g.n, f = a - Math.floor(a); return [g, i, j, f]; }, [g, i, j, f] = lire(nom, t), z = u > 0 ? lire(vers, t) : null, { par, os, dec, al, tetes, G, X } = this;
    for (let b = 0; b < 21; b++) {
      Q(g.q, (i * 21 + b) * 4, A).slerp(Q(g.q, (j * 21 + b) * 4, B), f); if (z) { const [g2, i2, j2, f2] = z; Q(g2.q, (i2 * 21 + b) * 4, C).slerp(Q(g2.q, (j2 * 21 + b) * 4, B), f2); A.slerp(C, u); }
      const p = par[b]; if (p < 0) { G[b].copy(A); let x = g.x[i * 3] * (1 - f) + g.x[j * 3] * f, y = g.x[i * 3 + 2] * (1 - f) + g.x[j * 3 + 2] * f; if (z) { const [g2, i2, j2, f2] = z; x += (g2.x[i2 * 3] - x) * u; y += (g2.x[i2 * 3 + 2] - y) * u; } X[b].copy(tetes[0]); X[b].x += x * this.k; X[b].y += y * this.k; } else { G[b].copy(G[p]).multiply(A); X[b].copy(dec[b]).applyQuaternion(G[p]).add(X[p]); }
      C.copy(G[b]).multiply(al[b]); const { x, y, z: zz, w } = C, h = tetes[b], o = b * 12, m = [1 - 2 * (y * y + zz * zz), 2 * (x * y - zz * w), 2 * (x * zz + y * w), 2 * (x * y + zz * w), 1 - 2 * (x * x + zz * zz), 2 * (y * zz - x * w), 2 * (x * zz - y * w), 2 * (y * zz + x * w), 1 - 2 * (x * x + y * y)];
      for (let r = 0; r < 3; r++) { const a = m[r * 3], c = m[r * 3 + 1], e = m[r * 3 + 2]; os[o + r * 4] = a; os[o + r * 4 + 1] = c; os[o + r * 4 + 2] = e; os[o + r * 4 + 3] = X[b].getComponent(r) - (a * h.x + c * h.y + e * h.z); }
    }
  }
  /* Regarder ailleurs, tenir un objet : position d'un os dans le repère de la personne. */
  ou(nom, v = V3()) { return v.copy(this.X[GE.os.indexOf(nom)]); }
}
