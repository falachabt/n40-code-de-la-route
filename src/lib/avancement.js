// Ce que la progression veut dire : score estimé, badges.
import { ETAPES, KM_TOTAL } from '../moteur/data/cours.js';
import { km, nbPeages, peageFait, leconFaite } from '../moteur/js/parcours.js';
import * as E from './etat.js';

export const nomTheme = t => ETAPES.find(e => e.id === t).titre;

// Score probable à l'examen : la réussite de chaque thème, pondérée comme dans un examen blanc.
export function estimation(B) {
  let s = 0, vues = 0;
  for (const t in B.REPARTITION) { const L = B.deTheme(t).filter(q => E.vu(q.id)), k = L.filter(q => E.su(q.id)).length; vues += L.length; s += B.REPARTITION[t] * (k + 3) / (L.length + 7); }
  return { score: Math.round(s), vues };
}

export const BADGES = {
  depart: ['1', 'Première leçon'], peage: ['P', 'Premier péage'], etape: ['75', 'Première étape'], moitie: ['5', 'Cinq étapes'], mer: ['km', 'Arrivée à Arcachon'],
  cent: ['100', '100 réponses'], mille: ['1000', '1 000 réponses'], semaine: ['7 j', '7 jours de suite'], examen: ['35', 'Examen réussi'], parfait: ['40', 'Sans une faute'],
  trois: ['×3', '3 examens réussis de suite'], faute: ['20', '20 bonnes réponses de suite'], vite: ['25', '25 panneaux en 60 s'], croix: ['10', '10 carrefours sur 10']
};
/* Où en est chaque badge : [fait, but]. Une seule source : le badge se gagne quand fait atteint but, et la page Progrès remplit l'anneau d'autant.
   Pour les examens, l'enchaînement et les jeux, c'est le meilleur résultat ; pour les jours et les examens de suite, la série en cours. */
export function avancement() {
  const S = E.etat, etapes = ETAPES.filter(e => peageFait(S, e) && e.lecons.every(l => leconFaite(S, l))).length, R = S.rec, route = etapes === ETAPES.length ? KM_TOTAL : Math.min(km(S), KM_TOTAL - 1);
  const rep = Object.values(S.jours).reduce((s, j) => s + Object.values(j).reduce((a, b) => a + b, 0), 0), ex = S.sess.filter(s => s.type === 'examen'), note = Math.max(0, ...ex.map(s => s.ok)), rate = ex.findLastIndex(s => s.ok < 35);
  return {
    depart: [Object.keys(S.lecons).length, 1], peage: [nbPeages(S), 1], etape: [etapes, 1], moitie: [etapes, 5], mer: [route, KM_TOTAL], cent: [rep, 100], mille: [rep, 1000],
    semaine: [E.serieJours(), 7], examen: [note, 35], parfait: [note, 40], trois: [ex.length - 1 - rate, 3], faute: [R.faute ?? 0, 20], vite: [R.chrono ?? 0, 25], croix: [R.croix ?? 0, 10]
  };
}
export const verifierBadges = () => Object.entries(avancement()).filter(([k, [n, but]]) => n >= but && E.badge(k)).map(([k]) => BADGES[k][1]);
