import Link from 'next/link';
import { PAGES, LEGAL } from './pages.js';
export default function Pied() {
  return <footer className="v-pied"><div className="v-pied-in">
    <nav aria-label="S’entraîner"><b>S’entraîner</b>{PAGES.slice(0, 4).map(p => <Link key={p.chemin} href={p.chemin}>{p.court}</Link>)}</nav>
    <nav aria-label="Apprendre"><b>Apprendre</b><Link href="/conduire">Conduire en 3D</Link><Link href="/series">Questions gratuites</Link><Link href="/defis">Défis</Link><Link href="/question-du-jour">Question du jour</Link><Link href="/cours">Les cours</Link><Link href="/panneaux">Tous les panneaux</Link><Link href="/distance-arret">Distance d’arrêt</Link><Link href="/passer-le-code-de-la-route">Passer le code</Link></nav>
    <nav aria-label="À propos"><b>À propos</b>{LEGAL.map(([h, n]) => <Link key={h} href={h}>{n}</Link>)}</nav>
    <p>N40 est un outil d’entraînement indépendant. Ce n’est ni une auto-école, ni un site officiel.</p>
  </div></footer>;
}
