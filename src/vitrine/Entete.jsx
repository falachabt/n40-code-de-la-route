'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Partir from './Partir.jsx';
import { PAGES } from './pages.js';

const HAUT = [['/cours', 'Cours'], ['/examen-blanc-code-de-la-route', 'Examen blanc'], ['/test-panneaux-code-de-la-route', 'Panneaux'], ['/test-priorites-code-de-la-route', 'Priorités'], ['/passer-le-code-de-la-route', 'Passer le code']];
export default function Entete() {
  const ici = usePathname(), [ouvert, setOuvert] = useState(false), menu = useRef(null);
  useEffect(() => setOuvert(false), [ici]);
  useEffect(() => {
    if (!ouvert) return; const t = e => { if (e.key === 'Escape') { setOuvert(false); menu.current?.focus(); } }; addEventListener('keydown', t); return () => removeEventListener('keydown', t);
  }, [ouvert]);
  return <header className={'v-tete' + (ici === '/' ? ' v-tete-une' : '')}><div className="v-tete-in">
    <Link className="logo" href="/" aria-label="N40, accueil"><span>N&nbsp;40</span></Link>
    <nav className="v-nav" aria-label="Navigation principale">{HAUT.map(([h, n]) => <Link key={h} href={h} aria-current={ici === h ? 'page' : undefined}>{n}</Link>)}</nav>
    <button ref={menu} type="button" className="v-menu" aria-label="Menu" aria-expanded={ouvert} aria-controls="v-tiroir" onClick={() => setOuvert(o => !o)}><i aria-hidden="true" />Menu</button>
    <Partir className="v-partir" texte="Commencer" deja="Ma route" fleche={false} />
  </div>
    <nav id="v-tiroir" className="v-tiroir" aria-label="Toutes les pages" hidden={!ouvert}>{[['/cours', 'Les cours'], ...PAGES.map(p => [p.chemin, p.court]), ['/panneaux', 'Tous les panneaux'], ['/distance-arret', 'Distance d’arrêt']].map(([h, n]) => <Link key={h} href={h} aria-current={ici === h ? 'page' : undefined}>{n}</Link>)}</nav>
  </header>;
}
