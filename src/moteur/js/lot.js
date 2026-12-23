// Assemble beaucoup de petites formes colorées en un seul maillage : une ville entière coûte un seul dessin au téléphone.
import * as T from '../vendor/three.module.min.js';

export const mv = {
  mat: new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 }),
  verni: new T.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .12 }),
  plat: new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })
};
const C = new T.Color(), O = new T.Object3D(), V = new T.Vector3(), N3 = new T.Matrix3(), ID = new T.Matrix4();
const P = {}, prim = (k, f) => P[k] ??= f();
export const cube = () => prim('cube', () => new T.BoxGeometry(1, 1, 1));
export const tube = (s = 10, h = 1) => prim('tube' + s + h, () => new T.CylinderGeometry(h, 1, 1, s));
export const bille = (d = 1) => prim('bille' + d, () => new T.IcosahedronGeometry(1, d));
export const boule = (s = 12) => prim('boule' + s, () => new T.SphereGeometry(1, s, s * .7 | 0));
export const toitGeo = () => prim('toit', () => { const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, 1); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); g.rotateY(Math.PI / 2); return g; });

export class Lot {
  constructor(base) { this.p = []; this.n = []; this.c = []; this.i = []; this.base = base ?? ID; }
  // Ajoute une géométrie transformée, d'une seule couleur (ou avec ses propres couleurs).
  geo(g, M, couleur, vari = 0) {
    const a = g.attributes.position, b = g.attributes.normal, k = g.attributes.color, d = this.p.length / 3; N3.getNormalMatrix(M);
    if (couleur != null) C.set(couleur);
    for (let i = 0; i < a.count; i++) {
      V.fromBufferAttribute(a, i).applyMatrix4(M); this.p.push(V.x, V.y, V.z); V.fromBufferAttribute(b, i).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z);
      if (couleur == null && k) this.c.push(k.getX(i), k.getY(i), k.getZ(i)); else { const f = vari ? 1 + vari * (((Math.floor(i / 3) * 7919) % 13) / 6 - 1) : 1; this.c.push(C.r * f, C.g * f, C.b * f); }
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(d + g.index.getX(i)); else for (let i = 0; i < a.count; i++) this.i.push(d + i);
    return this;
  }
  mis(g, c, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0, vari = 0) { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix(); return this.geo(g, O.matrix.premultiply(this.base), c, vari); }
  b(c, x, y, z, l, h, p, ry = 0, rx = 0, rz = 0) { return this.mis(cube(), c, x, y, z, l, h, p, ry, rx, rz); }          // boîte
  q(c, x, y, z, l, h, ry = 0) { return this.mis(prim('plan', () => new T.PlaneGeometry(1, 1)), c, x, y, z, l, h, 1, ry); }                                  // plaque verticale
  t(c, x, y, z, r, h, s = 10, haut = 1, rx = 0, rz = 0) { return this.mis(tube(s, haut), c, x, y, z, r, h, r, 0, rx, rz); }  // cylindre
  s(c, x, y, z, rx, ry = rx, rz = rx, s = 12) { return this.mis(boule(s), c, x, y, z, rx, ry, rz); }                       // boule
  f(c, x, y, z, r, ry = r, rz = r, a = 0, vari = .07) { return this.mis(bille(1), c, x, y, z, r, ry, rz, a, 0, 0, vari); }  // feuillage
  vide() { return !this.p.length; }
  maille(matiere = mv.mat, ombre = true) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1));
    const o = new T.Mesh(g, matiere); o.castShadow = ombre; o.receiveShadow = true; return o;
  }
}
// Réduit un objet fait de dizaines de pièces à deux ou trois maillages. Les pièces animées et lumineuses restent à part.
export function compacter(g) {
  if (g.isMesh || g.userData.compact) return g; g.userData.compact = 1; g.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(g.matrixWorld).invert(), garde = new Set(g.userData.blinks ?? []), M = new T.Matrix4(), L = { mat: new Lot(), verni: new Lot() }, retirer = [];
  g.traverse(o => { if (!o.isMesh || garde.has(o) || !o.material.isMeshStandardMaterial || o.material.map || o.material.vertexColors || o.material.side) return; M.multiplyMatrices(inv, o.matrixWorld); const l = o.material.roughness < .5 ? L.verni : L.mat; l.geo(o.geometry, M, o.material.color.getHex()); retirer.push(o); });
  for (const o of retirer) o.removeFromParent(); for (const k in L) if (!L[k].vide()) g.add(L[k].maille(mv[k])); return g;
}
