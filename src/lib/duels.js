import { ETAPES } from '../moteur/data/cours.js';
import { api } from './compte.js';
export const THEMES = [['mixte', 'Tous les thèmes'], ...ETAPES.map(e => [e.id, e.titre])];
export const MODES = { direct: ['En direct', 'Vous répondez en même temps'], differe: ['Chacun son tour', 'Chacun joue quand il veut, sous 7 jours'] };
export const nomThemeDuel = t => THEMES.find(x => x[0] === t)?.[1] ?? t;
export const creer = async (r, o) => { const { defi } = await api.creerDefi(o); r.push('/duel/' + defi.id); };
export const lienDefi = code => `${location.origin}/defi/${code}`;
export function resume(d) {                               // une ligne pour la liste
  const x = d.adversaire?.pseudo ?? 'ton ami';
  if (d.statut === 'attente') return 'En attente de réponse';
  if (d.statut === 'refuse') return 'Invitation refusée'; if (d.statut === 'annule') return 'Annulé'; if (d.statut === 'expire') return 'Invitation expirée';
  if (d.statut === 'termine') return { gagne: 'Gagné', perdu: 'Perdu', egalite: 'Égalité', sans_vainqueur: 'Sans vainqueur' }[d.issue] + (d.autre.score != null ? `, ${d.moi.score}\u00a0à\u00a0${d.autre.score}` : '');
  if (d.mode === 'direct') return 'Prêt à jouer en direct';
  return d.moi.fini ? `Au tour de ${x}` : d.moi.repondu ? 'À finir' : 'À toi de jouer';
}
export const vivant = d => ['attente', 'accepte', 'en_cours'].includes(d.statut);
