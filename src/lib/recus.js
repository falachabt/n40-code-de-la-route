// Les défis qui m'attendent : ceux qu'un ami vient de me proposer, et ceux que j'ai acceptés sans avoir fini. La pastille et le panneau d'ouverture en vivent.
// Le serveur gratuit compte les appels : jamais sans compte, jamais page cachée, jamais plus d'un toutes les 30 secondes (sauf juste après un geste).
import { useSyncExternalStore } from 'react';
import { api } from './compte.js';
const DEPART = { lu: false, nombre: 0, recus: [], a_jouer: [] }, PAUSE = 30_000, CLE = 'n40-defis-plus-tard';
let S = DEPART, dernier = -PAUSE, course = null; const ecoute = new Set(), poser = o => { S = o; ecoute.forEach(f => f()); };
export const useRecus = () => useSyncExternalStore(f => { ecoute.add(f); return () => ecoute.delete(f); }, () => S, () => DEPART);
export const viderRecus = () => { dernier = -PAUSE; poser(DEPART); };
export function relireRecus(force = false) {
  if (course) return course; if (document.visibilityState !== 'visible' || (!force && performance.now() - dernier < PAUSE - 500)) return Promise.resolve();
  dernier = performance.now(); return course = api.recus().then(r => poser({ lu: true, ...r }), () => poser({ ...S, lu: true })).finally(() => { course = null; });
}
// « Plus tard » : ce défi-là ne remonte plus tout seul, la pastille reste.
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) ?? []; } catch { return []; } };
export const remis = id => lire().includes(id), remettre = id => { try { localStorage.setItem(CLE, JSON.stringify([...lire().filter(x => x !== id), id].slice(-30))); } catch { /* sans stockage */ } };
// Un seul panneau à la fois, et jamais deux à la suite.
let montre = -Infinity; export const libre = () => performance.now() - montre > 180_000 && !document.querySelector('dialog[open]'), panneauMontre = () => { montre = performance.now(); };
// Un défi à ouvrir tout de suite (l'ami m'a défié pendant que je le défiais).
let ouvrir = null; export const surOuverture = f => { ouvrir = f; return () => { if (ouvrir === f) ouvrir = null; }; }, ouvrirRecu = d => { ouvrir?.(d); return !!ouvrir; };
