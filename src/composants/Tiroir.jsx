'use client';
import { useEffect, useRef } from 'react';
import Ico from './Ico.jsx';
/* Le panneau du site : il monte du bas sur téléphone, s'ouvre au centre sur ordinateur. Échap, le fond, la croix ou un geste vers le bas le ferment.
   « fermer » est appelé une fois l'animation finie. `children` peut être une fonction : elle reçoit de quoi fermer. */
let figes = 0;
const id = t => 'tiroir-' + t.toLowerCase().replace(/[^a-z]+/g, '-');
export default function Tiroir({ titre, fermer: fini, className = '', insigne, children }) {
  const d = useRef(null), geste = useRef(null);
  useEffect(() => { d.current.showModal(); (d.current.querySelector('[data-focus]') ?? d.current).focus(); figes++; document.documentElement.classList.add('fige'); return () => { if (!--figes) document.documentElement.classList.remove('fige'); }; }, []);
  const fermer = () => { const e = d.current; if (!e || e.dataset.sort) return; e.dataset.sort = 1; const partir = () => { e.close(); fini(); };                 // close() rend le clavier au bouton qui a ouvert
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return partir(); const bas = innerWidth < 760, a = e.animate(bas ? { transform: 'translateY(100%)' } : { opacity: 0, transform: 'scale(.97)' }, { duration: 200, easing: 'ease-in', fill: 'forwards' }); a.onfinish = partir; };
  // Glisser l'en-tête vers le bas ferme le panneau ; un petit geste le laisse revenir.
  const prendre = ev => { if (innerWidth >= 760 || ev.target.closest('button')) return; geste.current = { y: ev.clientY, t: performance.now() }; ev.currentTarget.setPointerCapture(ev.pointerId); };
  const tirer = ev => { const g = geste.current; if (!g) return; g.d = Math.max(0, ev.clientY - g.y); d.current.style.transition = 'none'; d.current.style.transform = g.d ? `translateY(${g.d}px)` : ''; };
  const lacher = () => { const g = geste.current; geste.current = null; if (!g?.d) return; d.current.style.transition = ''; if (g.d > 110 || g.d / (performance.now() - g.t) > .5) fermer(); else d.current.style.transform = ''; };
  return <dialog className={'feuille ' + className} ref={d} tabIndex={-1} aria-labelledby={id(titre)} onCancel={ev => { ev.preventDefault(); ev.stopPropagation(); fermer(); }} onClick={ev => { ev.stopPropagation(); if (ev.target === d.current) fermer(); }}>
    <header onPointerDown={prendre} onPointerMove={tirer} onPointerUp={lacher} onPointerCancel={lacher}><i aria-hidden="true" />{insigne}<h2 id={id(titre)}>{titre}</h2><button type="button" onClick={fermer} aria-label="Fermer"><Ico n="fermer" /></button></header>
    <div className="feuille-corps">{typeof children === 'function' ? children(fermer) : children}</div>
  </dialog>;
}
