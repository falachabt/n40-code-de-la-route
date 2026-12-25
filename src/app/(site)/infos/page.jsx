import { ECRITES, PANNEAUX, CARREFOURS } from '../../../moteur/js/banque.js';
import { LECONS } from '../../../moteur/data/cours.js';
import Link from 'next/link';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Sources et limites', description: 'D’où viennent les règles, les questions et les panneaux de N40, et ce que ce site n’est pas.', chemin: '/infos' });
export default function Page() {
  return <><Donnees d={fil([['Sources et limites', '/infos']])} /><div className="texte"><h1>Sources et limites</h1>
    <p>N40 est un outil d’entraînement indépendant. Ce n’est ni une auto-école, ni un site officiel, et ses questions ne sont pas celles de l’examen officiel, qui restent confidentielles. La route N40 et ses étapes sont imaginaires.</p>
    <h2>D’où viennent les règles</h2><p>Code de la route, Service-public.fr, Sécurité routière, ADEME et ministère de l’Intérieur, consultés le 23 décembre 2026. Chaque correction indique sa référence. Les numéros d’articles n’ont pas tous pu être relus sur Légifrance. Les règles changent : en cas de doute, le texte officiel fait foi.</p>
    <h2>Ce que contient N40</h2><ul><li>{LECONS.length} leçons et {ECRITES.length} questions rédigées, dans les 10 thèmes de l’examen.</li><li>{PANNEAUX.length} questions de reconnaissance de panneaux.</li><li>{CARREFOURS.length} carrefours 3D calculés à partir des règles de priorité, et d’autres à l’infini dans les défis.</li></ul>
    <h2>L’examen officiel</h2><p>40 questions, 35 bonnes réponses au moins, 30 €. Il se passe dans un centre agréé et reste valable 5 ans. La répartition des thèmes dans nos examens blancs est un choix de N40.</p>
    <h2>Images</h2><p>Les panneaux reprennent les dessins officiels, à partir de fichiers du domaine public publiés sur Wikimedia Commons et réunis par les projets @road-signs/fr et @osm-traffic-signs/converter. Une partie des panneaux de chantier et de direction a été redessinée pour N40 : quelques détails peuvent différer des modèles officiels. Les scènes 3D, schémas et voyants sont dessinés pour N40. Moteur 3D : three.js, licence MIT. Police : Overpass, licence OFL.</p>
    <h2>Ta progression</h2><p>Sans compte, elle reste dans ton navigateur, sur ton appareil : si tu effaces les données du navigateur, tu repars de zéro. Avec un compte, elle est aussi gardée sur notre serveur pour te suivre d’un appareil à l’autre. Ni publicité, ni pistage. <Link href="/confidentialite">Tout sur tes données</Link></p></div></>;
}
