import Link from 'next/link';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
import { EDITEUR, MAJ } from '../../../lib/legal.js';
export const metadata = meta({ titre: 'Cookies', description: 'N40 n’utilise que des cookies nécessaires : ni publicité, ni mesure d’audience. La liste complète.', chemin: '/cookies' });
const COOKIES = [
  ['__Host-n40', 'Te garder connecté.', '60 jours sans visite, 30 si tu t’es connecté par code'],
  ['__Host-n40-google', 'Vérifier que le retour de Google vient bien de toi.', '10 minutes au plus'],
  ['__Host-n40-appareil', 'Relier un ordinateur au code qu’il affiche.', '10 minutes au plus'],
];
const MEMOIRE = [
  ['n40-etat', 'Ta progression et tes réglages.'],
  ['n40-jeu-permis, n40-jeu-vue, n40-jeu-boite, n40-jeu-facon, n40-jeu-manette, n40-jeu-pedales, n40-jeu-pouce, n40-jeu-muet, n40-jeu-fluide', 'Tes réglages au volant : permis, vue, boîte de vitesses, touches et pédales, son, qualité de l’image.'],
  ['n40-serie', 'La série en cours, pour la reprendre.'],
  ['n40-bilan', 'Ton dernier résultat.'],
  ['n40-question-du-jour', 'Ne pas te reposer la même question du jour.'],
  ['n40-defis-plus-tard', 'Ne pas te remontrer un défi que tu as remis à plus tard.'],
  ['n40-appareil', 'Un code au hasard, pour ne pas compter deux fois tes réponses entre deux appareils.'],
  ['n40-connecte', 'Savoir que cet appareil est connecté.'],
  ['n40-proprietaire', 'Ne pas mélanger la progression de deux comptes.'],
  ['n40-image-vue', 'Ne plus t’expliquer les petites images des cours une fois que tu en as ouvert une.'],
  ['n40-installer', 'Ne pas te reproposer l’installation si tu as dit non, ou si c’est déjà fait.'],
  ['n40-hors-ligne-1', 'Une seule page, pour te prévenir quand il n’y a pas de réseau.'],
  ['n40-bienvenue', 'Ne montrer l’écran d’arrivée qu’une fois. Effacé quand tu fermes l’onglet.'],
];
export default function Page() {
  return <><Donnees d={fil([['Cookies', '/cookies']])} /><div className="texte"><h1>Cookies</h1><p className="doux">Mise à jour le {MAJ}.</p>
    <p>N40 n’utilise que ce qu’il faut pour marcher. Pas de publicité, pas de mesure d’audience, pas de suivi d’un site à l’autre. C’est pour ça que tu ne vois pas de bandeau : il n’y a rien à accepter ou à refuser.</p>
    <h2>Les cookies</h2><p>Aucun en mode invité. Ils n’arrivent que si tu te connectes.</p>
    <ul>{COOKIES.map(([n, but, duree]) => <li key={n}><b>{n}</b><br />{but} Durée : {duree}.</li>)}</ul>
    <h2>La mémoire de ton navigateur</h2><p>Elle reste sur ton appareil jusqu’à ce que tu l’effaces. Avec un compte, seule ta progression est aussi envoyée à notre serveur.</p>
    <ul>{MEMOIRE.map(([n, but]) => <li key={n}><b>{n}</b><br />{but}</li>)}</ul>
    <h2>Tout effacer</h2><p>Efface les données de ce site dans les réglages de ton navigateur. Sans compte, ta progression disparaît avec. Avec un compte, elle revient à ta prochaine connexion.</p>
    <h2>Chez Google</h2><p>Si tu choisis « Continuer avec Google », tu passes par une page de Google, qui utilise ses propres cookies. N40 n’en charge aucun.</p>
    <h2>Si ça change</h2><p>Le jour où N40 voudrait un cookie qui n’est pas nécessaire, on te demandera d’abord, avec un bouton pour refuser aussi simple que celui pour accepter.</p>
    <p><Link href="/confidentialite">Confidentialité</Link>{EDITEUR && <> · <Link href="/mentions-legales">Mentions légales</Link></>}</p></div></>;
}
