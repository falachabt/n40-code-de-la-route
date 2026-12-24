import { ETAPES } from '../moteur/data/cours.js';
import { api } from './compte.js';
import { jourDe, plusJours } from './etat.js';
import { ouvrirRecu, relireRecus } from './recus.js';
export const THEMES = [['mixte', 'Tous les thèmes'], ...ETAPES.map(e => [e.id, e.titre])];
export const MODES = { direct: ['En direct', 'Vous répondez en même temps'], differe: ['Chacun son tour', 'Chacun joue quand il veut, sous 7 jours'] };
export const nomThemeDuel = t => THEMES.find(x => x[0] === t)?.[1] ?? t;
// Lance un défi, par lien ou à un ami. S'il m'avait défié entre-temps, on répond au sien au lieu d'en croiser deux.
export async function defier(r, o, avant = () => { }) { const { defi, existant } = await api.creerDefi(o); relireRecus(true); avant(); if (!(existant && defi.role === 'invite' && ouvrirRecu(defi))) r.push('/duel/' + defi.id); }
export const quand = t => { const j = jourDe(new Date(t)); return j === jourDe() ? 'aujourd’hui' : j === jourDe(plusJours(-1)) ? 'hier' : 'le ' + new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); };
export const lienDefi = code => `${location.origin}/defi/${code}`;
export const issue = d => d.statut === 'termine' && ({ gagne: 'Gagné', perdu: 'Perdu', egalite: 'Égalité', sans_vainqueur: 'Sans vainqueur' })[d.issue] || null;
export const score = d => d.statut === 'termine' && d.autre.score != null ? `${d.moi.score}\u00a0à\u00a0${d.autre.score}` : null;
export function resume(d) {                               // où en est la partie
  const x = d.adversaire?.pseudo ?? 'ton ami';
  if (d.statut === 'attente') return d.role === 'invite' ? 'À toi de répondre' : 'En attente de réponse';
  if (d.statut === 'refuse') return 'Invitation refusée'; if (d.statut === 'annule') return 'Annulé'; if (d.statut === 'expire') return 'Invitation expirée';
  if (d.mode === 'direct') return 'Prêt à jouer en direct';
  return d.moi.fini ? `Au tour de ${x}` : d.moi.repondu ? 'À finir' : 'À toi de jouer';
}
export const vivant = d => ['attente', 'accepte', 'en_cours'].includes(d.statut);
