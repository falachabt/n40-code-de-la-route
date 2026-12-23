'use client';
import { useEffect, useState } from 'react';
import { useEtat } from '../lib/usage.js';
import QuestionDuJour, { questionFaite, questionProposee, proposer } from './QuestionDuJour.jsx';
import Insigne from './Insigne.jsx';
import Tiroir from './Tiroir.jsx';

/* La question du jour monte du bas de l'écran à l'ouverture du site, une fois par jour au plus.
   Jamais pour qui arrive d'un autre site (une recherche, par exemple) : il vient chercher autre chose. */
const vientDAilleurs = () => { try { return document.referrer && new URL(document.referrer).origin !== location.origin; } catch { return false; } };
export default function Feuille() {
  const { pret } = useEtat(), [ouverte, setOuverte] = useState(false);
  useEffect(() => { if (!pret || questionProposee() || questionFaite() || vientDAilleurs()) return; const t = setTimeout(() => { if (document.querySelector('dialog[open]')) return; proposer(); setOuverte(true); }, 900); return () => clearTimeout(t); }, [pret]);
  return ouverte ? <Tiroir titre="Question du jour" insigne={<Insigne n="question" petit />} fermer={() => setOuverte(false)}>{fermer => <QuestionDuJour fermer={fermer} />}</Tiroir> : null;
}
