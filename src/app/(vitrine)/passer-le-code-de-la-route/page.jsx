import Link from 'next/link';
import { meta, Donnees, fil } from '../../../lib/seo.jsx';
import Partir from '../../../vitrine/Partir.jsx';
import { partage } from '../../../vitrine/partage.js';

const chemin = '/passer-le-code-de-la-route', description = 'Comment passer le code de la route : numéro NEPH, réservation à 30 €, papiers à apporter, déroulement de l’examen, résultat et validité. Vérifié sur Service-public.';
export const metadata = partage(meta({ titre: 'Passer le code de la route : inscription, prix, déroulement', description, chemin }), 'passer', 'Les étapes pour passer le code de la route');
const SP = 'https://www.service-public.gouv.fr/particuliers/vosdroits/F33694', LP = 'https://www.laposte.fr/particulier/tous-les-services/conseils-pratiques/passer-le-code-de-la-route';
export default function Page() {
  return <>
    <Donnees d={{ '@context': 'https://schema.org', ...fil([['N40', '/'], ['Passer le code', chemin]]) }} />
    <section className="v-bloc v-haut v-passer"><div><h1>Passer le code de la route</h1><p className="v-chapo">De ton inscription à ton résultat, avec ou sans auto-école. Commence par le numéro NEPH&nbsp;: il peut se faire attendre plusieurs semaines.</p></div>
      <div className="direction v-infos"><h2>L’examen officiel</h2><dl><div><dt>Questions</dt><dd>40</dd></div><div><dt>Pour réussir</dt><dd>35</dd></div><div><dt>Durée</dt><dd>30 min</dd></div><div><dt>Prix du passage</dt><dd>30 €</dd></div><div><dt>Résultat valable</dt><dd>5 ans</dd></div><div><dt>Dès l’âge de</dt><dd>16 ans</dd></div></dl><p>15 ans en conduite accompagnée.</p></div></section>
    <section className="v-bloc"><h2 className="sr">Les étapes</h2><ol className="v-voie">
      <li><h3>Demande ton numéro NEPH</h3><p>C’est ton numéro de candidat, il sert pour tout le permis. Ton auto-école peut le demander. Sinon, tu le fais en ligne sur le site de France Titres (ANTS). La Poste annonce environ 6 semaines d’attente.</p><p className="v-papiers"><b>À préparer</b> Pièce d’identité, justificatif de domicile de moins de 6 mois, photo-signature numérique, et l’ASSR ou l’ASR si tu as moins de 21 ans.</p></li>
      <li><h3>Révise pendant ce temps</h3><p>Suis les leçons dans l’ordre, puis enchaîne les <Link href="/examen-blanc-code-de-la-route">examens blancs</Link> jusqu’à dépasser 35 régulièrement.</p></li>
      <li><h3>Réserve ta place</h3><p>30 € par passage, au même prix partout. Tu choisis l’un des organismes agréés&nbsp;: La Poste, SGS, Dekra, Pearson Vue ou Bureau Veritas. Ton auto-école peut aussi réserver pour toi.</p></li>
      <li><h3>Le jour J</h3><p>Apporte ta convocation et ta pièce d’identité, l’originale. À La Poste, on te demande d’arriver 15 minutes avant. Tu réponds à 40 questions en 30 minutes.</p></li>
      <li><h3>Le résultat</h3><p>Il arrive par mail ou par courrier. La Poste l’annonce entre 24 et 72 heures après la session, hors week-ends et jours fériés. Avec 35 bonnes réponses ou plus, ton code est valable 5 ans. En dessous, tu repaies 30 € et tu repasses.</p></li>
    </ol>
      <p className="v-sources">Informations vérifiées le 23 décembre 2026 sur <a href={SP} rel="noopener">Service-public</a> et, pour la durée, les délais et l’heure d’arrivée, sur <a href={LP} rel="noopener">La Poste</a>. N40 n’inscrit personne à l’examen et n’est lié à aucun de ces organismes.</p></section>
    <section className="v-bloc v-fin"><h2>Commence à réviser</h2><div className="rang"><Partir texte="Première leçon" /><Link className="pan blanc" href="/test-panneaux-code-de-la-route">Test des panneaux</Link></div></section>
  </>;
}
