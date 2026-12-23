// Ce que la progression veut dire : score estimé, badges.
import { ETAPES } from '../moteur/data/cours.js';
import { nbPeages, peageFait, leconFaite } from '../moteur/js/parcours.js';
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
export function verifierBadges() {
  const S = E.etat, etapes = ETAPES.filter(e => peageFait(S, e) && e.lecons.every(l => leconFaite(S, l))).length;
  const rep = Object.values(S.jours).reduce((s, j) => s + Object.values(j).reduce((a, b) => a + b, 0), 0), ex = S.sess.filter(s => s.type === 'examen'), R = S.rec;
  const T = {
    depart: Object.keys(S.lecons).length, peage: nbPeages(S) > 0, etape: etapes >= 1, moitie: etapes >= 5, mer: etapes === ETAPES.length, cent: rep >= 100, mille: rep >= 1000,
    semaine: E.serieJours() >= 7, examen: ex.some(s => s.ok >= 35), parfait: ex.some(s => s.ok === 40), trois: ex.length > 2 && ex.slice(-3).every(s => s.ok >= 35),
    faute: R.faute >= 20, vite: R.chrono >= 25, croix: R.croix >= 10
  };
  return Object.keys(T).filter(k => T[k] && E.badge(k)).map(k => BADGES[k][1]);
}
