// Compte facultatif : retrouver sa progression sur ses appareils, et jouer à deux. Éteint tant que API_N40 est vide.
import { useSyncExternalStore } from 'react';
import { clientN40 } from './client-api.js';
import * as E from './etat.js';
import { ailleurs } from './demenagement.js';
import { enApplication } from './installer.js';

export const COMPTES = process.env.COMPTES === '1';
// Un serveur muet ne bloque jamais l'écran : au bout de 12 s, on abandonne et le mode invité continue.
export const api = clientN40({ fetch: (u, o) => fetch(u, { ...o, signal: AbortSignal.timeout(12_000) }) });
export const PAR_CODE = COMPTES && typeof api.demanderCode === 'function';                  // appareils et connexion par code : dès que le serveur les propose
const DRAPEAU = 'n40-connecte', PROPRIO = 'n40-proprietaire';
const lire = c => { try { return localStorage.getItem(c); } catch { return null; } }, ecrire = (c, v) => { try { v == null ? localStorage.removeItem(c) : localStorage.setItem(c, v); } catch { /* sans stockage */ } };

const DEPART = { etat: 'attente', moi: null, nuage: '', avis: '' };          // etat : attente | invite | connecte
let S = DEPART; const ecoute = new Set(), poser = o => { S = { ...S, ...o }; ecoute.forEach(f => f()); };
export const useCompte = () => useSyncExternalStore(f => { ecoute.add(f); return () => ecoute.delete(f); }, () => S, () => DEPART);
export const oublierAvis = () => poser({ avis: '' }), direAvis = avis => poser({ avis });

/* ---- Progression : envoyée 10 s après le dernier changement, et quand la page se cache ---- */
let attente, course = null, encore = false, interne = false, sale = false, relu = -Infinity;
const garder = etat => { interne = true; E.adopter(etat); interne = false; };
async function envoyer(quitte) {
  do {
    encore = false; sale = false; clearTimeout(attente); poser({ nuage: 'envoi' });
    // Le serveur ne sait pas encore fusionner « mesure » examen par examen : on relit donc sa copie avant d'envoyer la nôtre, à l'arrivée puis toutes les 5 minutes au plus.
    try { if (!quitte && performance.now() - relu > 300_000) { const s = await api.lireProgression(); relu = performance.now(); if (s?.etat) garder(E.fusion(E.etat, s.etat)); }
      const r = await api.envoyerProgression(E.etat, quitte); garder(E.fusion(E.etat, r.etat)); poser({ nuage: 'ok' }); }
    catch (e) { sale = true; encore = false; if (e.code === 'non_connecte') redevenirInvite('Ta session est terminée. Reconnecte-toi pour retrouver tes appareils.'); else poser({ nuage: 'erreur' }); }
  } while (encore && S.moi);
}
export function synchroniser(quitte = false) {            // un seul envoi à la fois ; un changement pendant l'envoi repart juste après
  if (!S.moi) return Promise.resolve(); if (course) { encore = true; return course; }
  return course = envoyer(quitte).finally(() => { course = null; });
}
function redevenirInvite(avis = '') { relu = -Infinity; ecrire(DRAPEAU, null); poser({ etat: 'invite', moi: null, nuage: '', avis }); }

let parti = false;
export async function demarrerCompte() {
  if (!COMPTES || parti) return; parti = true;
  if (ailleurs()) return poser({ etat: 'invite' });                  // le serveur refuserait : on joue en invité, et la connexion mène à n40code.fr
  E.abonner(() => { if (interne || !S.moi) return; sale = true; clearTimeout(attente); attente = setTimeout(() => synchroniser(), 10_000); });
  addEventListener('online', () => { if (sale) synchroniser(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && sale) synchroniser(true); });
  const u = new URL(location.href), c = u.searchParams.get('connexion'); if (c) { u.searchParams.delete('connexion'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
  const avis = c === 'refusee' ? 'Connexion annulée. Tu peux continuer sans compte.' : c === 'erreur' ? 'La connexion n’a pas marché. Réessaie dans un instant.' : '';
  // Première ouverture de l'application installée sur iPhone : sa mémoire est vide, mais la connexion a pu suivre. On demande une fois au serveur.
  const neuve = enApplication() && !lire('n40-etat') && !lire('n40-installer')?.ok;
  if (c !== 'ok' && !lire(DRAPEAU) && !neuve) return poser({ etat: 'invite', avis });
  await entrer(avis, c === 'ok');
}
/* Ouvre le compte de la session en cours. Sert au retour de Google, à chaque visite, et après une connexion par code. */
export async function entrer(avis = '', saluer = true) {
  try {
    const moi = await api.moi(); if (!moi) return redevenirInvite(avis);
    // Progression d'un autre compte sur cet appareil : on la remplace, on ne la mélange pas.
    const avant = lire(PROPRIO); if (avant && avant !== moi.id) { const r = await api.lireProgression(); garder(E.fusion(r.etat ?? {}, {})); E.garderSerie(null); E.garderBilan(null); }
    ecrire(PROPRIO, moi.id); ecrire(DRAPEAU, '1'); poser({ etat: 'connecte', moi, avis: saluer ? `Bonjour ${moi.pseudo}. Ta progression te suit sur tes appareils.` : '' }); synchroniser();
  } catch { poser({ etat: 'invite', avis: 'Compte injoignable pour l’instant. Tout marche quand même sur cet appareil.' }); }
}
export async function renommer(pseudo) { const moi = await api.renommer(pseudo); poser({ moi }); }
export async function montrerPhoto(v) { const avant = S.moi; poser({ moi: { ...avant, photo_visible: v } }); try { poser({ moi: await api.montrerPhoto(v) }); } catch (e) { poser({ moi: avant }); throw e; } }
const partir = avis => { ecrire(PROPRIO, null); redevenirInvite(avis); garder(E.fusion({}, {})); E.garderSerie(null); E.garderBilan(null); };
export async function envoyerAvantDePartir() { await synchroniser(); if (S.nuage === 'erreur') throw new Error('Ta progression n’est pas encore envoyée. Vérifie ta connexion, puis réessaie.'); }
export async function deconnecter(partout) { await envoyerAvantDePartir(); await api.deconnecter(partout); partir('Tu es déconnecté. Ta progression t’attend dans ton compte.'); }
export async function supprimerCompte() { await api.supprimerCompte(); partir('Ton compte et ses données sont supprimés.'); }
// Cet appareil vient d'être déconnecté depuis la liste des appareils.
export const oublierIci = () => partir('Tu es déconnecté. Ta progression t’attend dans ton compte.');
