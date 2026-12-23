'use client';
import { useEffect, useRef, useState } from 'react';
import { charger, notionDe } from './carte.js';
import './details.css';

/* Le petit lien sous l'explication. Il ne rend rien si la question n'a pas de détail. La fenêtre et la 3D n'arrivent qu'au clic. */
export default function PlusDeDetails({ q }) {
  const cible = notionDe(q), [etat, setEtat] = useState(''), [vue, setVue] = useState(null), la = useRef(true);
  useEffect(() => { la.current = true; return () => { la.current = false; }; }, []);
  if (!cible) return null;
  const ouvrir = async () => {
    if (etat === 'charge') return; setEtat('charge');
    try { const [F, N, C] = await Promise.all([import('./Fenetre.jsx'), charger(cible.n), q.gen ? import('./carrefour.js') : null]); if (!la.current) return; const propre = C ? C.filmDe(q) : N.panneau?.(cible.film?.[0] === '=' ? cible.film.slice(1) : q.pan ? q.id.slice(1) : ''); setVue({ F: F.default, N: propre ? { ...N, films: { question: propre, ...N.films } } : N, film: propre ? 'question' : cible.film }); setEtat(''); }
    catch { if (la.current) setEtat('panne'); }
  };
  return <>
    <button type="button" className="det-plus" onClick={ouvrir} aria-haspopup="dialog" aria-busy={etat === 'charge' || undefined}>Plus de détails<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
    {etat === 'panne' && <span className="det-panne" role="alert">Le détail n’a pas pu se charger. Vérifie ta connexion, puis touche à nouveau.</span>}
    {vue && <vue.F notion={vue.N} depart={vue.film} fermer={() => setVue(null)} />}
  </>;
}
