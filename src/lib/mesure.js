// Examens sur mesure : un nom, des thèmes, un nombre de questions, avec ou sans chrono. Gardés avec la progression, donc sur tous les appareils d'un compte.
// etat.mesure = { id: { n: nom, t: 'LCU', nb: 20, c: 1, ts } } ; un examen supprimé garde { sup: 1, ts } pour que l'effacement suive aussi.
import * as E from './etat.js';
import { nomTheme } from './avancement.js';
export const NOMBRES = [10, 20, 40];
export const miens = etat => Object.entries(etat.mesure ?? {}).filter(([, m]) => !m.sup && m.t).map(([id, m]) => ({ id, ...m })).sort((a, b) => b.ts - a.ts);
export const nomAuto = (t, tous) => !t.length ? '' : t.length === tous ? 'Tous les thèmes' : nomTheme(t[0]) + (t.length > 1 ? ` + ${t.length - 1}` : '');
export const dispo = (B, t) => [...t].reduce((s, x) => s + B.deTheme(x).length, 0);
export const dernier = (etat, id) => etat.sess.findLast?.(s => s.mes === id && !s.rat) ?? null;

/* Autant de questions par thème, à une près. Un thème épuisé laisse sa place aux autres. Jamais deux fois la même question.
   Dans chaque thème : jamais vues et ratées d'abord, puis à revoir, puis le reste. */
export function tirer(B, t, nb) {
  const rang = q => !E.vu(q.id) || E.rate(q.id) ? 0 : E.aRevoir(q.id) ? 1 : 2, T = B.melange([...t]).map(x => B.melange(B.deTheme(x)).sort((a, b) => rang(a) - rang(b))), ids = [];
  for (let i = 0; ids.length < nb && T.some(L => L.length > i); i++) for (const L of T) if (L[i] && ids.length < nb) ids.push(L[i].id);
  return B.melange(ids);
}
