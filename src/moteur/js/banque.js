// Réunit toutes les questions : banque écrite, reconnaissance de panneaux et carrefours calculés.
import q1 from '../data/q1.js'; import q2 from '../data/q2.js'; import q3 from '../data/q3.js';
import SCENES from '../data/scenes.js'; import CATALOGUE, { FAMILLES } from '../data/catalogue.js';
import { question as carrefour } from './priorite.js'; import { alea } from './geometrie.js';
export { CATALOGUE, FAMILLES, SCENES };

const empreinte = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export const graineDe = s => parseInt(empreinte(String(s)), 36);
const TOUT = new Map(), poser = q => { if (TOUT.has(q.id)) console.warn('identifiant en double', q.id, q.q); TOUT.set(q.id, q); return q; };

for (const D of [q1, q2, q3]) for (const le in D) for (const [q, a, x, v, ref, v0] of D[le])   // v0 : ancienne image, pour garder l'identifiant et donc la progression
  poser({ id: le + '.' + empreinte(q + (v0 ?? v)), t: le[0], le, q, a: a.map(s => s.replace(/^\+/, '')), ok: a.map((s, i) => s[0] === '+' ? i : -1).filter(i => i >= 0), x, v, ref });

// Panneaux : les mauvaises réponses viennent de la même famille, jamais d'un panneau trop proche.
export const parCode = new Map(CATALOGUE.map(c => [c[0], c]));
function panneauQ([code, fam, nom, quoi, groupe]) {
  const al = alea(graineDe(code)), autres = CATALOGUE.filter(c => c[1] === fam && c[0] !== code && !(groupe && c[4] === groupe) && c[2] !== nom);
  if (autres.length < 3) autres.push(...CATALOGUE.filter(c => c[1] === (fam === 'fin' ? 'interdiction' : 'danger')).slice(0, 6));
  const faux = autres.map(c => [al(), c[2]]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(c => c[1]);
  return { id: 'P' + code, t: 'L', le: fam === 'temporaire' ? 'L9' : 'L1', fam, q: fam === 'panonceau' || /^KM/.test(code) ? 'Ce panonceau signifie :' : /^K\d/.test(code) ? 'Sur un chantier, je vois ceci :' : 'Ce panneau signifie :', a: [nom, ...faux], ok: [0], x: nom + '. ' + (quoi || FAMILLES[fam][1]), v: 'p:' + code, ref: 'Arrêté du 24/11/1967', pan: 1 };
}
CATALOGUE.forEach(c => poser(panneauQ(c)));
export const NB_CARREFOURS = 60; for (let i = 1; i <= NB_CARREFOURS; i++) poser(carrefour(i));
export const question = id => TOUT.get(id) ?? (/^K\d+$/.test(id) ? carrefour(+id.slice(1)) : null);
export const TOUTES = [...TOUT.values()], ECRITES = TOUTES.filter(q => !q.gen && !q.pan), PANNEAUX = TOUTES.filter(q => q.pan), CARREFOURS = TOUTES.filter(q => q.gen);
export const deTheme = t => TOUTES.filter(q => q.t === t), deLecon = l => ECRITES.filter(q => q.le === l);

export function melange(L, al = Math.random) { const T = [...L]; for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(al() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } return T; }
// Ordre d'affichage des réponses : mélangé, sauf nombres, oui/non, et « aucun » qui reste en dernier.
export function ordreReponses(q, graine) {
  const I = q.a.map((_, i) => i); if (q.a.some(r => /^(Oui|Non)\b/.test(r)) || q.a.every(r => /^\d|^[+-]?\d/.test(r))) return I;
  const fin = I.filter(i => /^(À )?[Aa]ucun/.test(q.a[i])); return [...melange(I.filter(i => !fin.includes(i)), alea(graineDe(q.id + graine))), ...fin];
}
/* ---- Examen blanc : 40 questions, 10 thèmes ---- */
export const REPARTITION = { L: 10, C: 5, R: 5, U: 5, D: 3, A: 2, P: 3, M: 3, S: 2, E: 2 };
const pioche = (L, n, tour, al0) => { const M = melange(L, alea(al0)); return Array.from({ length: n }, (_, i) => M[(tour * n + i) % M.length]); };
export function examen(numero) {                         // les 12 examens fixes tournent dans la banque pour éviter les répétitions
  const fixe = numero <= 12, g = fixe ? 40 : 1000 + numero, tour = fixe ? numero - 1 : 0, ids = [];
  for (const t in REPARTITION) {
    if (t !== 'L') ids.push(...pioche(ECRITES.filter(q => q.t === t), REPARTITION[t], tour, g + t.charCodeAt(0)));
    else ids.push(...pioche(ECRITES.filter(q => q.t === 'L'), 6, tour, g), ...pioche(PANNEAUX.filter(q => !/^P(M|B9[ce]|B4[1-4]|CE)/.test(q.id)), 2, tour, g + 1), ...pioche(CARREFOURS, 2, tour, g + 2));
  }
  return melange(ids.map(q => q.id), alea(g * 31 + numero));
}
