// Réunit toutes les questions : banque écrite, reconnaissance de panneaux et carrefours calculés.
import q1 from '../data/q1.js'; import q2 from '../data/q2.js'; import q3 from '../data/q3.js';
import RESSEMBLE, { JAMAIS, PARTOUT, TEXTES } from '../data/ressemble.js'; import EXAMENS, { HORS_EXAMEN } from '../data/examens.js';
import SCENES from '../data/scenes.js'; import CATALOGUE, { FAMILLES } from '../data/catalogue.js';
import { question as carrefour } from './priorite.js'; import { alea } from './geometrie.js';
export { CATALOGUE, FAMILLES, SCENES };

const empreinte = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export const graineDe = s => parseInt(empreinte(String(s)), 36);
import VISUELS from '../../lib/visuels.js';
const TOUT = new Map(), poser = q => { if (VISUELS[q.id]) { q.v0 = q.v; q.v = VISUELS[q.id]; } if (TOUT.has(q.id)) console.warn('identifiant en double', q.id, q.q); TOUT.set(q.id, q); return q; };

for (const D of [q1, q2, q3]) for (const le in D) for (const [q, a, x, v, ref, v0] of D[le])   // v0 garde l'identifiant, donc la progression : l'ancienne image, ou « #ancien » quand l'énoncé a changé
  poser({ id: le + '.' + (v0?.[0] === '#' ? v0.slice(1) : empreinte(q + (v0 ?? v))), t: le[0], le, q, a: a.map(s => s.replace(/^\+/, '')), ok: a.map((s, i) => s[0] === '+' ? i : -1).filter(i => i >= 0), x, v, ref });

// Panneaux : les mauvaises réponses sont d'abord les panneaux qui se ressemblent (data/ressemble.js), puis d'autres de la même famille.
export const parCode = new Map(CATALOGUE.map(c => [c[0], c]));
function panneauQ([code, fam, nom, quoi, groupe]) {
  const al = alea(graineDe(code)), autres = CATALOGUE.filter(c => c[1] === fam && c[0] !== code && !(groupe && c[4] === groupe) && c[2] !== nom && !PARTOUT.includes(c[0]) && !JAMAIS[code]?.includes(c[0]));
  if (autres.length < 3) autres.push(...CATALOGUE.filter(c => c[1] === (fam === 'fin' ? 'interdiction' : 'danger')).slice(0, 6));
  const proches = [...(TEXTES[code] ?? []), ...(RESSEMBLE[code] ?? []).map(c => parCode.get(c)[2])].filter(n => n !== nom).slice(0, 3), faux = [...new Set([...proches, ...autres.map(c => [al(), c[2]]).sort((a, b) => a[0] - b[0]).map(c => c[1])])].slice(0, 3);
  return { id: 'P' + code, t: 'L', le: fam === 'temporaire' ? 'L9' : 'L1', fam, q: fam === 'panonceau' || /^KM/.test(code) ? 'Ce panonceau signifie :' : /^K\d/.test(code) ? 'Sur un chantier, je vois ceci :' : 'Ce panneau signifie :', a: [nom, ...faux], ok: [0], x: nom + '. ' + (quoi || FAMILLES[fam][1]), v: 'p:' + code, ref: 'Arrêté du 24/11/1967', pan: 1 };
}
CATALOGUE.forEach(c => poser(panneauQ(c)));
export const NB_CARREFOURS = 60; for (let i = 1; i <= NB_CARREFOURS; i++) poser(carrefour(i));
export const question = id => TOUT.get(id) ?? (/^K\d+$/.test(id) ? carrefour(+id.slice(1)) : null);
export const TOUTES = [...TOUT.values()], ECRITES = TOUTES.filter(q => !q.gen && !q.pan), PANNEAUX = TOUTES.filter(q => q.pan), CARREFOURS = TOUTES.filter(q => q.gen);
export const deTheme = t => TOUTES.filter(q => q.t === t), deLecon = l => ECRITES.filter(q => q.le === l);

export function melange(L, al = Math.random) { const T = [...L]; for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(al() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } return T; }
// Ordre d'affichage des réponses : mélangé, sauf nombres, oui/non, affirmations suivies de « : oui » ou « : non », et « aucun » qui reste en dernier.
export function ordreReponses(q, graine) {
  const I = q.a.map((_, i) => i); if (q.a.some(r => /^(Oui|Non)\b| : (oui|non)$/.test(r)) || q.a.every(r => /^\d|^[+-]?\d/.test(r))) return I;
  const fin = I.filter(i => /^(À )?[Aa]ucun/.test(q.a[i])); return [...melange(I.filter(i => !fin.includes(i)), alea(graineDe(q.id + graine))), ...fin];
}
/* ---- Examen blanc : 40 questions, 10 thèmes ---- */
export const REPARTITION = { L: 9, C: 5, R: 5, U: 6, D: 3, A: 2, P: 3, M: 3, S: 2, E: 2 };
export const NB_EXAMENS = EXAMENS.length;                // 15 listes fixes, faites par outils/examens.mjs : aucune question ne revient d'un examen à l'autre
export const pourExamen = q => !HORS_EXAMEN.has(q.id) && !/^PM|^PB9[ce]$|^PB4[1-4]$|^PCE/.test(q.id);
const piocher = (L, n, al) => melange(L.filter(pourExamen), al).slice(0, n);
export function examen(numero) {
  if (EXAMENS[numero - 1]) return [...EXAMENS[numero - 1]];
  const al = alea(1000 + numero), qs = [];               // examen surprise : même répartition, tirée au hasard
  for (const t in REPARTITION) {
    if (t !== 'L') qs.push(...piocher(ECRITES.filter(q => q.t === t), REPARTITION[t], al));
    else qs.push(...piocher(ECRITES.filter(q => q.t === 'L'), 5, al), ...piocher(PANNEAUX, 2, al), ...piocher(CARREFOURS, 2, al));
  }
  return melange(qs.map(q => q.id), al);
}
