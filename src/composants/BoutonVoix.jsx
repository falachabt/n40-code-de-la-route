'use client';
import { useEffect, useState } from 'react';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { peutParler } from '../lib/voix.js';
/* Allumé, il lit chaque question toute seule. Le choix est gardé jusqu'à ce que l'élève l'éteigne. */
export default function BoutonVoix() {
  const { pret, etat } = useEtat(), [la, setLa] = useState(false), on = pret && etat.reg.son; useEffect(() => setLa(peutParler()), []);
  return la ? <button type="button" className={'voix' + (on ? ' on' : '')} aria-pressed={on} aria-label="Lire les questions à voix haute" title={on ? 'Voix allumée' : 'Voix éteinte'} onClick={() => E.regler({ son: !on })}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l6 5V4L8 9z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />{on ? <path d="M17 9c2 2 2 4 0 6M20 6c4 4 4 8 0 12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /> : <path d="M17.500 9.500l5 5M22.500 9.500l-5 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}</svg></button> : null;
}
