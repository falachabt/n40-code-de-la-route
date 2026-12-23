'use client';
import Link from 'next/link';
import Ico from '../composants/Ico.jsx';
import { useEtat } from '../lib/usage.js';
/* Vers le parcours : « Reprendre » pour quelqu'un qui a déjà commencé. */
export default function Partir({ className = 'pan', texte = 'Commencer', fleche = true }) {
  const { pret, etat } = useEtat(), deja = pret && (Object.keys(etat.lecons).length > 0 || Object.keys(etat.jours).length > 0);
  return <Link className={className} href="/route">{deja ? 'Reprendre' : texte}{fleche && <Ico n="fleche" />}</Link>;
}
