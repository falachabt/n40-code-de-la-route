import Link from 'next/link';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
import { EDITEUR, FAIT, MAJ } from '../../../lib/legal.js';
import Contact from '../../../composants/Contact.jsx';
export const metadata = meta({ titre: 'Confidentialité', description: 'Ce que N40 garde de toi : rien sans compte, le strict minimum avec un compte, et comment tout récupérer ou tout effacer.', chemin: '/confidentialite' });
export default function Page() {
  return <><Donnees d={fil([['Confidentialité', '/confidentialite']])} /><div className="texte"><h1>Confidentialité</h1><p className="doux">Mise à jour le {MAJ}.</p>
    <p><b>En bref.</b> Sans compte, ta progression reste sur ton appareil. Avec un compte, on garde le minimum pour te retrouver et te faire jouer à deux. Pas de publicité, pas de mesure d’audience, rien n’est vendu.</p>

    <h2>Sans compte</h2><p>Tu peux tout faire en invité, sauf les défis à deux. Tes réponses et tes réglages restent dans ton navigateur : ils ne nous sont pas envoyés.</p>

    <h2>Avec un compte</h2><p>Le compte est facultatif. Il sert à retrouver ta progression sur tes appareils et à jouer à deux. On garde :</p>
    <ul>
      <li><b>Ton identifiant Google</b>, une suite de chiffres, pour te reconnaître à ta prochaine visite.</li>
      <li><b>Ton pseudo</b>. Au départ c’est ton prénom Google : tu peux le changer. Tes adversaires et tes amis le voient.</li>
      <li><b>L’adresse de ta photo Google</b>. Tes amis la voient, un adversaire de passage non.{FAIT.photo && ' Tu peux la masquer dans ton profil.'}</li>
      <li><b>Ta progression</b> : réponses, leçons, scores, badges, réglages, et la date de ton examen si tu l’as notée.</li>
      <li><b>Tes défis et tes amis</b> : questions, réponses, résultats, et la liste des personnes que tu as retirées ou bloquées. On devient amis en terminant un défi ensemble.</li>
      <li><b>Tes appareils connectés</b>, par exemple « Chrome sur Windows », et le jour de leur dernière visite.</li>
    </ul>
    <p>Google nous transmet ton nom et ta photo. Ton nom de famille n’est pas gardé, et on ne demande pas ton adresse e-mail.</p>

    <h2>Pourquoi on a le droit de le faire</h2>
    <p>Pour le compte, la progression et les défis : c’est nécessaire pour te rendre le service que tu demandes. Pour protéger le site contre les abus et les pannes : c’est notre intérêt légitime. Aucune décision automatique n’est prise sur toi.</p>

    <h2>Combien de temps</h2>
    <ul>
      <li>Compte, pseudo, progression, amis : tant que ton compte existe.{FAIT.inactifs && ' Sans visite pendant 2 ans, le compte est effacé.'}</li>
      <li>Connexion : 60 jours sans visite, ou 30 jours pour un appareil connecté par code.</li>
      <li>Questions et réponses d’un défi : 90 jours. Le résultat reste dans l’historique jusqu’à la suppression des deux comptes.</li>
      <li>Compte supprimé : effacé tout de suite. Une copie de secours technique disparaît en 7 jours.</li>
      <li>Messages d’erreur du serveur : 7 jours au plus.</li>
    </ul>

    <h2>Qui y a accès</h2>
    <p>Nous, et trois entreprises qui font marcher le site :</p>
    <ul>
      <li><b>Cloudflare</b> garde les comptes, la progression et les défis. La base est installée en Europe de l’Ouest.</li>
      <li><b>Vercel</b> affiche le site et fait passer les échanges avec le serveur.</li>
      <li><b>Google</b>, seulement si tu te connectes avec Google.</li>
    </ul>
    <p>Comme tout hébergeur, Cloudflare et Vercel voient l’adresse IP des visiteurs pour afficher et protéger le site. Ce sont des entreprises américaines : des données peuvent être traitées aux États-Unis. Cloudflare et Vercel déclarent respecter l’accord entre l’Europe et les États-Unis (Data Privacy Framework).</p>

    <p>Si tu allumes la voix, certaines questions sont lues par la voix de ton navigateur. Selon le navigateur, le texte de la question peut passer par son éditeur. Tes réponses, jamais.</p>

    <h2>Si tu as moins de 15 ans</h2><p>Demande l’accord d’un parent avant de créer un compte. Un parent peut aussi nous demander de supprimer le compte de son enfant. Le mode invité marche sans compte.</p>

    <h2>Tes droits</h2>
    <ul>
      <li><b>Voir et récupérer tes données</b> : {FAIT.export ? 'Profil, « Télécharger mes données ».' : 'demande-les-nous, avec le contact plus bas.'}</li>
      <li><b>Corriger</b> : change ton pseudo dans ton profil.</li>
      <li><b>Déconnecter un appareil</b> : Profil, « Mes appareils ».</li>
      <li><b>Effacer</b> : Profil, « Supprimer mon compte », depuis un appareil connecté avec Google. Un adversaire garde le résultat de votre défi, contre « Joueur supprimé ». Sans compte : « Effacer toute ma progression ».</li>
      <li><b>T’opposer ou limiter</b> l’usage de tes données : écris-nous.</li>
    </ul>
    <p>On répond en un mois au plus. Si la réponse ne te va pas, tu peux écrire à la CNIL : <a href="https://www.cnil.fr/fr/plaintes" rel="noopener">cnil.fr/fr/plaintes</a>.</p>

    <h2>{EDITEUR ? 'Qui est responsable' : 'Nous contacter'}</h2>{EDITEUR ? <p>L’éditeur de N40. Son nom et son adresse e-mail sont dans les <Link href="/mentions-legales">mentions légales</Link>.</p> : <Contact />}
    <p><Link href="/cookies">Cookies</Link>{EDITEUR && <> · <Link href="/mentions-legales">Mentions légales</Link></>}</p></div></>;
}
