// Les examens blancs numérotés. Leur nombre vient de la banque (chiffres.json, écrit par scripts/contenu.mjs).
// Une note ne vaut que pour la composition qui l'a donnée : si les questions d'un examen changent, sa case repart à zéro et l'ancienne note reste dans Progrès.
import C from './chiffres.json';
export const NB_EXAMENS = C.examens;
export function composition(ids) { let h = 2166136261; for (const c of ids.join()) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); }
/* Avant le 24 décembre 2026 à 8 h, les notes n'avaient pas d'empreinte : elles viennent de ces douze compositions. */
const ORIGINE = ['k2mfky', '1964rf9', '4ghsai', 'z6sjd7', 'qgkjb', '1oswzj0', 'xwe0je', '1vr1wdo', '9jdo0o', 'z56cfv', '53equ0', '1akb26x'];

/* { mieux, change } : la meilleure note de cet examen tel qu'il est aujourd'hui, ou null ; change : déjà passé, mais avec d'autres questions. */
export function note(B, etat, n) {
  const S = etat.sess.filter(s => s.type === 'examen' && s.titre === `Examen blanc ${n}`); if (!B || !S.length) return { mieux: null, change: false };
  const c = composition(B.examen(n)), L = S.filter(s => (s.c ?? ORIGINE[n - 1]) === c); return { mieux: L.length ? Math.max(...L.map(s => s.ok)) : null, change: !L.length };
}
