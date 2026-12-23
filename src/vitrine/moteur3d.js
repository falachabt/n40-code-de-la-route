// Le moteur 3D du site, chargé seulement après un premier geste du visiteur.
import version from '../moteur/version.json';
let moteur;
export const charger3d = () => moteur ??= Promise.all([import('../moteur/js/vue3d.js'), fetch(`/panneaux.json?v=${version.panneaux}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })])
  .then(([m, p]) => { m.donnerPanneaux(p); return m; }, e => { moteur = null; throw e; });
const GESTES = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel', 'scroll'];
let vivant = false; const attente = new Set();
const reveil = () => { if (vivant) return; vivant = true; GESTES.forEach(g => removeEventListener(g, reveil)); attente.forEach(f => f()); attente.clear(); };
/* Appelle f au premier geste, n'importe où dans la page. */
export function auPremierGeste(f) {
  if (vivant) { f(); return () => { }; }
  if (!attente.size) GESTES.forEach(g => addEventListener(g, reveil, { passive: true })); attente.add(f); return () => attente.delete(f);
}
