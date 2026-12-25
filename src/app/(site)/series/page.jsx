import Link from 'next/link';
import Series from '../../../composants/Series.jsx';
import { meta, Donnees, fil } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Questions du code de la route gratuites, corrigées', description: 'Entraîne-toi gratuitement au code de la route : séries de 10 questions corrigées une par une sur les 10 thèmes de l’examen, sans compte et sans limite. Tes erreurs reviennent au bon moment.', chemin: '/series' });
export default function Page() {
  return <><Donnees d={fil([['Questions gratuites', '/series']])} /><Donnees d={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
    { '@type': 'Question', name: 'Les questions du code de la route sont-elles gratuites sur N40 ?', acceptedAnswer: { '@type': 'Answer', text: 'Oui. Les séries de questions, les examens blancs et les leçons sont gratuits, sans compte et sans limite de questions par jour.' } },
    { '@type': 'Question', name: 'Combien de questions faut-il réussir à l’examen du code ?', acceptedAnswer: { '@type': 'Answer', text: 'L’examen officiel compte 40 questions. Il faut au moins 35 bonnes réponses, donc 5 fautes maximum.' } },
    { '@type': 'Question', name: 'Par où commencer pour réviser le code de la route ?', acceptedAnswer: { '@type': 'Answer', text: 'Par une série mélangée pour situer ton niveau, puis les séries par thème sur tes points faibles, et un examen blanc chronométré quand tu approches des 35 bonnes réponses.' } },
  ] }} />
  <Series />
  <div className="page">
    <h2>Des questions gratuites, corrigées une par une</h2>
    <p>Chaque série compte 10 questions du code de la route, dans les conditions de l’examen : une photo ou une scène, des réponses à choisir, et la correction expliquée tout de suite après, pas à la fin. Quand tu rates une question, elle revient après 1, 3, 7 puis 16 jours, jusqu’à ce qu’elle soit acquise. C’est la répétition espacée, la méthode qui fait retenir les règles durablement plutôt que de les bachoter la veille.</p>
    <p>Les questions couvrent les 10 thèmes officiels : circulation routière, conducteur, route, autres usagers, réglementation, premiers secours, prendre et quitter son véhicule, mécanique, sécurité et environnement. Tu peux travailler un thème précis, par exemple les priorités ou les panneaux, ou mélanger tout comme le jour de l’épreuve.</p>
    <h2>Comment progresser jusqu’aux 35 bonnes réponses</h2>
    <p>L’examen officiel, c’est 40 questions et 35 bonnes réponses minimum. Le chemin le plus court : une première série mélangée pour situer ton niveau, puis les <Link href="/test-code-de-la-route-par-theme">questions par thème</Link> sur tes points faibles, en relisant la <Link href="/cours">leçon correspondante</Link> quand une règle t’échappe. Quand tes séries tournent autour de 8 ou 9 sur 10, passe à l’<Link href="/examen-blanc-code-de-la-route">examen blanc chronométré</Link>, 40 questions en 20 secondes chacune, comme le jour J.</p>
    <p>Tout est gratuit et sans compte : pas d’inscription, pas de limite de questions par jour, pas de série bloquée derrière un paiement. Ta progression reste dans ton navigateur, et tu peux créer un compte plus tard si tu veux la retrouver sur un autre appareil. Et quand les questions deviennent faciles, le <Link href="/conduire">simulateur de conduite</Link> te met au volant des mêmes situations, priorités, giratoires et feux compris.</p>
  </div></>;
}
