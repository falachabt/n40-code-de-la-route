'use client';
import { useEffect, useRef, useState } from 'react';
import { useEtat } from '../lib/usage.js';
import QuestionDuJour, { questionFaite, questionProposee, proposer } from './QuestionDuJour.jsx';
import Ico from './Ico.jsx';

/* La question du jour monte du bas de l'écran à l'ouverture du site, une fois par jour au plus.
   Jamais pour qui arrive d'un autre site (une recherche, par exemple) : il vient chercher autre chose. */
const vientDAilleurs = () => { try { return document.referrer && new URL(document.referrer).origin !== location.origin; } catch { return false; } };
export default function Feuille() {
  const { pret } = useEtat(), [ouverte, setOuverte] = useState(false), d = useRef(null), geste = useRef(null);
  useEffect(() => { if (!pret || questionProposee() || questionFaite() || vientDAilleurs()) return; const t = setTimeout(() => { if (document.querySelector('dialog[open]')) return; proposer(); setOuverte(true); }, 900); return () => clearTimeout(t); }, [pret]);
  useEffect(() => { if (!ouverte) return; d.current.showModal(); d.current.focus(); document.documentElement.classList.add('fige'); return () => document.documentElement.classList.remove('fige'); }, [ouverte]);
  const fermer = () => { const e = d.current; if (!e || e.dataset.sort) return; e.dataset.sort = 1; const fin = () => setOuverte(false); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return fin(); const bas = innerWidth < 760, a = e.animate(bas ? { transform: 'translateY(100%)' } : { opacity: 0, transform: 'scale(.97)' }, { duration: 200, easing: 'ease-in', fill: 'forwards' }); a.onfinish = fin; };
  // Glisser l'en-tête vers le bas ferme la feuille ; un petit geste la laisse revenir.
  const prendre = ev => { if (innerWidth >= 760 || ev.target.closest('button')) return; geste.current = { y: ev.clientY, t: performance.now() }; ev.currentTarget.setPointerCapture(ev.pointerId); };
  const tirer = ev => { const g = geste.current; if (!g) return; g.d = Math.max(0, ev.clientY - g.y); d.current.style.transition = 'none'; d.current.style.transform = g.d ? `translateY(${g.d}px)` : ''; };
  const lacher = () => { const g = geste.current; geste.current = null; if (!g?.d) return; d.current.style.transition = ''; if (g.d > 110 || g.d / (performance.now() - g.t) > .5) fermer(); else d.current.style.transform = ''; };
  if (!ouverte) return null;
  return <dialog className="feuille" ref={d} tabIndex={-1} aria-labelledby="feuille-titre" onCancel={ev => { ev.preventDefault(); fermer(); }} onClick={ev => { if (ev.target === d.current) fermer(); }}>
    <header onPointerDown={prendre} onPointerMove={tirer} onPointerUp={lacher} onPointerCancel={lacher}><i aria-hidden="true" /><h2 id="feuille-titre">Question du jour</h2><button type="button" onClick={fermer} aria-label="Fermer"><Ico n="fermer" /></button></header>
    <div className="feuille-corps"><QuestionDuJour fermer={fermer} /></div>
  </dialog>;
}
