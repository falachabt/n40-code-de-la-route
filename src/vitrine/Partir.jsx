'use client';
import Link from 'next/link';
import Ico from '../composants/Ico.jsx';
import { useEtat } from '../lib/usage.js';
/* Vers l'application. Quelqu'un qui a déjà commencé retrouve sa route. */
export default function Partir({ className = 'pan', texte = 'Commencer gratuitement', deja = 'Reprendre ma route', fleche = true }) {
  const { pret, etat } = useEtat(), connu = pret && (Object.keys(etat.lecons).length > 0 || Object.keys(etat.jours).length > 0);
  return <Link className={className} href="/route">{connu ? deja : texte}{fleche && <Ico n="fleche" />}</Link>;
}
