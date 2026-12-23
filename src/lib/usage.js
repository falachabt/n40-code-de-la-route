'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import * as E from './etat.js';

/* « pret » reste faux au rendu serveur et au premier rendu du navigateur : rien de personnel n'est affiché trop tôt. */
export function useEtat() {
  const v = useSyncExternalStore(E.abonner, E.laVersion, () => 0);
  return { pret: v > 0, etat: E.etat };
}

/* La banque de questions n'est chargée que sur les écrans qui s'en servent. */
let banque, promesse;
export const chargerBanque = () => promesse ??= import('../moteur/js/banque.js').then(b => banque = b, e => { promesse = null; throw e; });
export function useBanque() {
  const [b, poser] = useState(banque ?? null);
  useEffect(() => { let la = true; if (!b) chargerBanque().then(x => la && poser(x)).catch(() => { }); return () => { la = false; }; }, [b]);
  return b;
}
