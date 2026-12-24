import Link from 'next/link';
import { notFound } from 'next/navigation';
import { meta } from '../../../lib/seo.jsx';
import { EDITEUR, MAJ } from '../../../lib/legal.js';
import Contact from '../../../composants/Contact.jsx';
export const metadata = meta({ titre: 'Mentions légales', description: 'Qui édite et qui héberge N40.', chemin: '/mentions-legales', index: false });
export default function Page() {
  if (!EDITEUR) notFound();                              // en attente du nom et du contact de l'éditeur : pas de page avec un trou
  return <div className="texte"><h1>Mentions légales</h1><p className="doux">Mise à jour le {MAJ}.</p>
    <h2>{EDITEUR ? 'Éditeur' : 'Nous contacter'}</h2><Contact />
    <h2>Hébergement du site</h2><p>Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. <a href="https://vercel.com" rel="noopener">vercel.com</a></p>
    <h2>Hébergement des comptes et des défis</h2><p>Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, États-Unis. <a href="https://www.cloudflare.com" rel="noopener">cloudflare.com</a></p>
    <h2>Ce que N40 n’est pas</h2><p>N40 est un outil d’entraînement indépendant. Ce n’est ni une auto-école, ni un site officiel. <Link href="/infos">Sources, images et licences</Link></p>
    <p><Link href="/confidentialite">Confidentialité</Link> · <Link href="/cookies">Cookies</Link></p></div>;
}
