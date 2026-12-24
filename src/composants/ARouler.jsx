'use client';
import Link from 'next/link';
import { useEtat } from '../lib/usage.js';
import { deLecon, lienVolant, recent } from '../lib/conduite.js';
import { lienLecon, SLUG_LECON } from '../lib/adresses.js';
import { typo } from '../lib/textes.js';
import Ico from './Ico.jsx';
/* « À toi de rouler » : la situation qui pratique cette leçon. Si l'élève arrive ici après une faute au volant, il reprend là où il en était. */
export default function ARouler({ id, className = 'pan blanc' }) {
  const { pret, etat } = useEtat(), r = pret ? recent(etat, SLUG_LECON[id]) : null, L = deLecon(id), s = r ?? L.find(x => !etat.conduite.s?.[x.id]?.r) ?? L[0];
  return s ? <Link className={className} href={lienVolant(s, etat.reg.facon, lienLecon(id))}><Ico n="volant" />{r ? 'Reprendre' : 'À toi de rouler'} : {typo(s.titre)}</Link> : null;
}
