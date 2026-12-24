'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { aRevoir } from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { COMPTES, useCompte } from '../lib/compte.js';
import { useRecus } from '../lib/recus.js';
import Ico from './Ico.jsx';
import Portrait from './Portrait.jsx';

const NAV = [['/route', 'Route', 'route'], ['/cours', 'Cours', 'cours'], ['/conduire', 'Conduire', 'volant'], ['/series', 'Séries', 'series'], ['/examens', 'Examens', 'examens'], ['/defis', 'Défis', 'defis'], ['/panneaux', 'Panneaux', 'panneaux'], ['/progres', 'Progrès', 'progres']];
export default function Entete() {
  const ici = usePathname(), tete = useRef(null), { pret, etat } = useEtat(), revoir = pret && Object.keys(etat.q).some(aRevoir), { moi } = useCompte(), recus = useRecus().nombre;
  const actif = h => h === '/route' ? ici === '/route' : ici.startsWith(h) || (h === '/cours' && ici === '/distance-arret') || (h === '/defis' && (ici.startsWith('/ami/') || ici.startsWith('/defi/')));
  useEffect(() => {                                      // la barre de filtres se colle juste sous l'en-tête, quelle que soit la taille du texte
    const t = tete.current, o = new ResizeObserver(() => { if (t.offsetHeight) document.documentElement.style.setProperty('--haut', t.offsetHeight + 'px'); }); o.observe(t); return () => o.disconnect();
  }, []);
  const lien = ([h, nom, i]) => <Link key={h} href={h} aria-current={actif(h) ? 'page' : undefined}><Ico n={i} />{i === 'series' && revoir && <i className="pastille" />}{i === 'defis' && recus > 0 && <i className="pastille nombre">{recus > 9 ? '9+' : recus}</i>}<span>{nom}{i === 'series' && revoir && <span className="sr">, des erreurs à revoir</span>}{i === 'defis' && recus > 0 && <span className="sr"> t’attendent</span>}</span></Link>;
  return <>
    <header id="tete" ref={tete}>
      <Link className="logo" href="/route" aria-label="N40, accueil"><span>N&nbsp;40</span></Link>
      <nav className="large" aria-label="Navigation principale">{NAV.map(lien)}</nav>
      <nav className="mobile-haut" aria-label="Panneaux et progrès">{NAV.slice(6).map(lien)}</nav>
      <Link className="profil" href="/compte" aria-current={ici === '/compte' ? 'page' : undefined} aria-label={moi ? `Profil de ${moi.pseudo}` : COMPTES ? 'Se connecter, profil et réglages' : 'Profil et réglages'}><Portrait moi={moi} />{!moi && COMPTES && <span>Se connecter</span>}</Link>
    </header>
    <nav className="onglets" aria-label="Navigation principale">{NAV.slice(0, 6).map(lien)}</nav>
  </>;
}
