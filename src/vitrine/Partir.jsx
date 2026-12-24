'use client';
import Link from 'next/link';
import { useEtat } from '../lib/usage.js';
/* Vers l'application. Quelqu'un qui a déjà commencé retrouve sa route. */
export default function Partir({ className = 'pan', texte = 'Commencer gratuitement', deja = 'Reprendre ma route' }) {
  const { pret, etat } = useEtat(), connu = pret && (Object.keys(etat.lecons).length > 0 || Object.keys(etat.jours).length > 0);
  return <Link className={className} href="/route">{connu ? deja : texte}</Link>;
}
