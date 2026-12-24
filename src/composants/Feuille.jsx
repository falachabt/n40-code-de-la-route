'use client';
import { useEffect, useRef, useState } from 'react';
import { COMPTES, useCompte } from '../lib/compte.js';
import { libre, panneauMontre, remis, useRecus } from '../lib/recus.js';
import { useEtat } from '../lib/usage.js';
import QuestionDuJour, { questionFaite, questionProposee, proposer } from './QuestionDuJour.jsx';
import Tiroir from './Tiroir.jsx';

/* La question du jour monte du bas de l'écran à l'ouverture du site, une fois par jour au plus.
   Un défi reçu passe avant, et il n'y a jamais deux panneaux à la suite. Jamais pour qui arrive d'un autre site (une recherche, par exemple) : il vient chercher autre chose. */
const vientDAilleurs = () => { try { return document.referrer && new URL(document.referrer).origin !== location.origin; } catch { return false; } };
export default function Feuille() {
  const { pret } = useEtat(), { etat, moi } = useCompte(), R = useRecus(), [ouverte, setOuverte] = useState(false), t0 = useRef(null);
  const attend = COMPTES && (etat === 'attente' || (moi && !R.lu)), defi = R.recus.some(d => !remis(d.id));
  useEffect(() => { t0.current ??= performance.now(); if (!pret || attend || defi || performance.now() - t0.current > 8000 || questionProposee() || questionFaite() || vientDAilleurs()) return; const t = setTimeout(() => { if (!libre()) return; panneauMontre(); proposer(); setOuverte(true); }, 900); return () => clearTimeout(t); }, [pret, attend, defi]);
  return ouverte ? <Tiroir titre="Question du jour" fermer={() => setOuverte(false)}>{fermer => <QuestionDuJour fermer={fermer} />}</Tiroir> : null;
}
