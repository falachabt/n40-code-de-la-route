// Les défis de la route, sans écran : où sont les bornes, quelles questions, quels textes. Rien ici ne change js/parcours.js, ni la fusion de js/etat.js.
// Les meilleurs scores vont dans etat.rec (clé `cle` de la borne), que E.record(cle, n) garde au maximum et que la fusion entre appareils connaît déjà.
import { ETAPES } from '../data/cours.js'; import { FAUTES, CHRONOS } from '../data/defis.js'; import { pas, HALTES } from './parcours.js';
export { FAUTES, CHRONOS };
export const OBJECTIF = 10, DUREE_CHRONO = 60, COURT = 170, MAX_CHRONO = 90;   // OBJECTIF : à partir de ce score, la borne est dessinée comme faite
const pl = (n, un, des) => `${n} ${n > 1 ? des : un}`, etapeDe = id => ETAPES.find(e => e.id === id);
export const defi = id => FAUTES.find(d => d.id === id) ?? CHRONOS.find(d => d.id === id) ?? null, estFaute = d => 'taille' in d;
export const meilleur = (etat, d) => etat.rec?.[d.cle] ?? 0, boucle = (etat, d) => estFaute(d) && meilleur(etat, d) >= d.taille;

// Comme pas(etat, e) de js/parcours.js, avec en plus les pas { type: 'faute' | 'chrono', id, titre, fait, defi, score, suite }.
export function pasAvecDefis(etat, e) {
  const L = [], ajouter = d => L.push({ type: estFaute(d) ? 'faute' : 'chrono', id: d.id, titre: estFaute(d) ? `Sans faute à ${e.ville}` : d.titre, fait: meilleur(etat, d) >= OBJECTIF, defi: d, score: meilleur(etat, d), suite: texteBorne(etat, d) });
  const P = pas(etat, e), derniereDe = l => { const i = P.findIndex(p => p.id === l); let j = i; while (P[j + 1]?.type === 'halte') j++; return P[j].id; };
  const places = CHRONOS.filter(c => c.etape === e.id).map(c => [derniereDe(c.apres), c]);
  for (const p of P) { if (p.type === 'peage') ajouter(FAUTES.find(f => f.etape === e.id)); L.push(p); for (const [id, c] of places) if (id === p.id) ajouter(c); }
  return L;
}
// Le défi qui suit juste la borne qu'on vient de finir, s'il n'est pas déjà fait : à proposer en second bouton, jamais à la place de la suite.
export function defiApres(etat, id) { for (const e of ETAPES) { const P = pasAvecDefis(etat, e), i = P.findIndex(p => p.id === id); if (i >= 0) { const s = P[i + 1]; return s?.defi && !s.fait ? s : null; } } return null; }

/* ---- Les questions. B est js/banque.js, passé en paramètre pour ne pas le charger avec la route. ---- */
// Sans faute : toutes les questions écrites du thème de la ville, mélangées, puis celles de la ville suivante, et ainsi de suite jusqu'à refaire le tour. Aucune ne revient.
// paliers : [{ i, etape }], i étant la place de la première question de chaque thème.
export function serieFaute(B, d) {
  const n = ETAPES.findIndex(e => e.id === d.etape), ids = [], paliers = [];
  for (let k = 0; k < ETAPES.length; k++) { const e = ETAPES[(n + k) % ETAPES.length]; paliers.push({ i: ids.length, etape: e.id }); ids.push(...B.melange(B.ECRITES.filter(q => q.t === e.id)).map(q => q.id)); }
  return { ids, paliers };
}
// Question courte qui se comprend sans son image (l'écran ne la montre pas) et n'a qu'une bonne réponse.
const RENVOI = /\b(ce|cet|cette|ces|voiture rouge|ici)\b/i, eclair = q => q.ok.length === 1 && !RENVOI.test(q.q) && q.q.length + q.a.join('').length <= COURT;
export function serieChrono(B, d) {
  const L = d.genre === 'panneaux' ? [...new Set(HALTES.filter(h => d.sur.includes(h.etape)).flatMap(h => h.codes))].filter(c => !c.startsWith('M')).map(c => B.question('P' + c)) : B.ECRITES.filter(q => d.sur.includes(q.t) && eclair(q));
  return B.melange(L).slice(0, MAX_CHRONO).map(q => q.id);
}

/* ---- Les textes ---- */
export const texteBorne = (etat, d) => { const m = meilleur(etat, d); return !m ? (estFaute(d) ? 'Jusqu’à la première erreur' : '60 secondes') : boucle(etat, d) ? `Thème bouclé, record : ${m}` : `Record : ${m}${estFaute(d) ? ' de suite' : ''}`; };
export const regle = d => estFaute(d)
  ? `Les questions s’enchaînent sur « ${etapeDe(d.etape).titre} ». À la première erreur, c’est fini. Si tu réponds juste à tout, on passe au thème suivant.`
  : d.genre === 'panneaux' ? `60 secondes pour reconnaître le plus de panneaux possible : ${d.sujet}.` : `60 secondes pour donner le plus de bonnes réponses possible : ${d.sujet}.`;
// À afficher avant la question i quand elle ouvre un nouveau thème ; rend null le reste du temps.
export function passage(serie, i) { const k = serie.paliers.findIndex(p => p.i === i); return k < 1 ? null : { fini: serie.paliers[k - 1].etape, suivant: serie.paliers[k].etape, titre: `${etapeDe(serie.paliers[k - 1].etape).titre} : sans faute`, texte: `Tu as répondu juste à tout. On continue avec « ${etapeDe(serie.paliers[k].etape).titre} ».` }; }
// n : bonnes réponses ; avant : record avant la partie (à lire avant E.record).
export function resultat(d, n, avant) {
  const nouveau = n > avant, rec = nouveau ? 'Nouveau record.' : `Record : ${avant}.`;
  if (!estFaute(d)) return { note: `${n}`, bon: nouveau || n >= OBJECTIF, phrase: `${d.genre === 'panneaux' ? (n > 1 ? 'panneaux reconnus' : 'panneau reconnu') : (n > 1 ? 'bonnes réponses' : 'bonne réponse')} en 60 secondes. ${rec}` };
  const reste = d.taille - n; return { note: `${n}`, bon: nouveau || n >= OBJECTIF, phrase: `${n > 1 ? 'bonnes réponses' : 'bonne réponse'} de suite. ${rec} ${reste > 0 ? `Encore ${pl(reste, 'question', 'questions')} pour boucler le thème.` : 'Thème bouclé.'}` };
}
