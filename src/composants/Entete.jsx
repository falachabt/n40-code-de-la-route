'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { aRevoir } from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import Ico from './Ico.jsx';

const NAV = [['/route', 'Route', 'route'], ['/cours', 'Cours', 'cours'], ['/series', 'Séries', 'series'], ['/examens', 'Examens', 'examens'], ['/defis', 'Défis', 'defis'], ['/panneaux', 'Panneaux', 'panneaux'], ['/progres', 'Progrès', 'progres']];
export default function Entete() {
  const ici = usePathname(), tete = useRef(null), { pret, etat } = useEtat(), revoir = pret && Object.keys(etat.q).some(aRevoir);
  const actif = h => h === '/route' ? ici === '/' || ici === '/route' : ici.startsWith(h) || (h === '/cours' && ici === '/distance-arret') || (h === '/defis' && (ici.startsWith('/ami/') || ici.startsWith('/defi/'))) || (h === '/progres' && ici === '/compte');
  useEffect(() => {                                      // la barre de filtres se colle juste sous l'en-tête, quelle que soit la taille du texte
    const t = tete.current, o = new ResizeObserver(() => { if (t.offsetHeight) document.documentElement.style.setProperty('--haut', t.offsetHeight + 'px'); }); o.observe(t); return () => o.disconnect();
  }, []);
  const lien = ([h, nom, i]) => <Link key={h} href={h} aria-current={actif(h) ? 'page' : undefined}><Ico n={i} />{i === 'series' && revoir && <i className="pastille" />}<span>{nom}{i === 'series' && revoir && <span className="sr">, des erreurs à revoir</span>}</span></Link>;
  return <>
    <header id="tete" ref={tete}>
      <Link className="logo" href="/route" aria-label="N40, accueil"><span>N&nbsp;40</span></Link>
      <nav className="large" aria-label="Navigation principale">{NAV.map(lien)}</nav>
      <nav className="mobile-haut" aria-label="Panneaux et progrès">{NAV.slice(5).map(lien)}</nav>
    </header>
    <nav className="onglets" aria-label="Navigation principale">{NAV.slice(0, 5).map(lien)}</nav>
  </>;
}
