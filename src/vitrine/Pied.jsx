import Link from 'next/link';
import { EDITEUR } from '../lib/legal.js';
import { PAGES } from './pages.js';
export default function Pied() {
  return <footer className="v-pied"><div className="v-pied-in">
    <div><span className="logo"><span>N&nbsp;40</span></span><p>Un outil d’entraînement indépendant. Ce n’est ni une auto-école, ni un site officiel.</p></div>
    <nav aria-label="S’entraîner"><b>S’entraîner</b>{PAGES.slice(0, 4).map(p => <Link key={p.chemin} href={p.chemin}>{p.court}</Link>)}</nav>
    <nav aria-label="Apprendre"><b>Apprendre</b><Link href="/cours">Les cours</Link><Link href="/panneaux">Tous les panneaux</Link><Link href="/distance-arret">Distance d’arrêt</Link><Link href="/passer-le-code-de-la-route">Passer le code</Link></nav>
    <nav aria-label="N40"><b>N40</b><Link href="/route">Mon parcours</Link><Link href="/infos">Sources et limites</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/cookies">Cookies</Link>{EDITEUR && <Link href="/mentions-legales">Mentions légales</Link>}</nav>
  </div></footer>;
}
