'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { lancer } from '../lib/series.js';
/* Bouton qui prépare une série puis ouvre le lecteur. */
export function useLancer() {
  const r = useRouter(), [occupe, setOccupe] = useState(false), [panne, setPanne] = useState(false);
  return { occupe, panne, lancer: async (type, args) => { if (occupe) return; setOccupe(true); setPanne(false); try { await lancer(r, type, args); } catch { setPanne(true); } setOccupe(false); } };
}
export default function Lancer({ type, args, className = 'pan', disabled, children, ...reste }) {
  const L = useLancer();
  return <button type="button" className={className} disabled={disabled} aria-busy={L.occupe || undefined} onClick={() => L.lancer(type, args)} {...reste}>{L.panne ? 'Pas de réseau. Réessayer' : children}</button>;
}
