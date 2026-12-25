// Les badges de « Conduire ». À part de ceux du code : ils se comptent sur les situations réussies, avec la boîte choisie.
import * as E from './etat.js';
import { jouables, reussie } from './conduite.js';

export const BADGES_CONDUITE = {
  'c-une': ['1', 'Première situation réussie'], 'c-cinquante': ['50', '50 situations réussies'], 'c-tout': ['A', 'Tout le programme'],
  'c-prise': ['Clé', 'Prise en main'], 'c-ville': ['Stop', 'Signalisation et priorités'], 'c-manoeuvres': ['R', 'Manœuvres'],
  'c-meteo': ['0 °C', 'Météo et nuit'], 'c-examen': ['31', 'Examens pratiques'], 'c-defis': ['Top', 'Défis de conduite']
};
/* [fait, but] pour chacun. L'automatique a moins de situations : le but suit la boîte. Ce qui a été réussi avant l'arrivée des badges compte. */
export function avancementConduite(S = E.etat) {
  const compte = id => { const L = jouables(S.reg, id); return [L.filter(s => reussie(S, s.id)).length, L.length]; }, [fait, but] = compte();
  return { 'c-une': [fait, 1], 'c-cinquante': [fait, 50], 'c-tout': [fait, but], ...Object.fromEntries(['prise', 'ville', 'manoeuvres', 'meteo', 'examen', 'defis'].map(m => ['c-' + m, compte(m)])) };
}
export const garderBadges = () => { for (const [k, [n, but]] of Object.entries(avancementConduite())) if (n >= but) E.badge(k); };
/* Un badge gagné avec une boîte le reste avec l'autre : on garde avant de changer. */
export function choisirBoite(boite) { garderBadges(); E.regler({ boite }); }
