import Link from 'next/link';
import { meta, Donnees, fil, SITE } from '../../../lib/seo.jsx';
import { lienPanneau } from '../../../lib/adresses.js';
import Ico from '../../../composants/Ico.jsx';
import Lancer from '../../../composants/Lancer.jsx';
import Panneau from '../../../composants/Panneau.jsx';
import QuizPanneaux from '../../../vitrine/QuizPanneaux.jsx';
import { poser, CATALOGUE, COMPTE } from '../../../vitrine/questions.js';
import { partage } from '../../../vitrine/partage.js';
import { typo } from '../../../vitrine/typo.js';

const chemin = '/test-panneaux-code-de-la-route', description = `Teste-toi sur les panneaux du code de la route : 10 panneaux tout de suite, ${COMPTE.panneaux} en tout, avec la réponse expliquée. Gratuit, sans compte.`;
export const metadata = partage(meta({ titre: 'Test des panneaux du code de la route, gratuit', description, chemin }), 'panneaux', 'Des panneaux du code de la route');
const DIX = ['B6d', 'A18', 'AB2', 'C18', 'B25', 'A21', 'B0', 'C107', 'AK17', 'M9v'];
const FORMES = [[['A1a', 'A15b', 'A24'], 'Triangle bordé de rouge', 'Danger. Il est placé environ 150 mètres avant hors agglomération, et 50 mètres avant en ville.'], [['B1', 'B3', 'B14'], 'Rond rouge', 'Interdiction. Elle commence au panneau.'], [['B21b', 'B22a', 'B25'], 'Rond bleu', 'Obligation. Je dois le faire.'], [['C1a', 'C20a', 'C107'], 'Carré bleu', 'Indication. Une information utile pour conduire.'], [['AK5', 'AK30', 'KD22D'], 'Fond jaune', 'Temporaire. Il l’emporte sur le panneau habituel.']];
const PAIRES = [['B6a1', 'B6d', 'Une barre : je peux m’arrêter un instant, pas stationner. Deux barres : ni l’un ni l’autre.'], ['B1', 'B0', 'La barre blanche m’interdit ce sens. Le rond vide interdit la route à tout véhicule, dans les deux sens.'], ['A13b', 'C20a', 'Le triangle annonce le passage. Le carré bleu est au passage : c’est là que je cède.'], ['AB1', 'AB2', 'La croix : je cède à droite. La flèche : je suis prioritaire, à la prochaine intersection seulement.'], ['B15', 'C18', 'Je regarde la flèche de mon côté. Rouge, j’attends. Blanche, je passe avec prudence.']];
export default function Page() {
  const P = new Map(CATALOGUE.map(c => [c[0], c])), questions = DIX.map(c => poser('P' + c, { code: c, nom: P.get(c)[2], quoi: P.get(c)[3], lien: lienPanneau(c) }));
  return <>
    <Donnees d={{ '@context': 'https://schema.org', '@graph': [fil([['N40', '/'], ['Test des panneaux', chemin]]), { '@type': 'Quiz', name: 'Test des panneaux du code de la route', url: SITE + chemin, inLanguage: 'fr', isAccessibleForFree: true, about: 'Panneaux de signalisation routière', description }] }} />
    <section className="v-bloc v-haut"><QuizPanneaux questions={questions} codes={CATALOGUE.map(c => c[0])}><h1>Test des panneaux</h1></QuizPanneaux></section>
    <section className="v-bloc"><div className="v-titre"><h2>La forme donne déjà la moitié de la réponse</h2><p>Avant même de lire le dessin, tu sais ce que le panneau attend de toi.</p></div>
      <ul className="v-formes">{FORMES.map(([C, t, x]) => <li key={t}><span>{C.map(c => <Panneau key={c} code={c} decrire />)}</span><h3>{t}</h3><p>{typo(x)}</p></li>)}</ul></section>
    <section className="v-bloc"><div className="v-titre seul"><h2>Cinq paires à ne pas mélanger</h2></div>
      <ul className="v-paires">{PAIRES.map(([a, b, x]) => <li key={a}>{[a, b].map(c => <Link key={c} href={lienPanneau(c)}><Panneau code={c} deco /><span>{typo(P.get(c)[2])}</span></Link>)}<p>{typo(x)}</p></li>)}</ul></section>
    <section className="v-bloc v-fin"><h2>Et maintenant, 60 secondes chrono</h2><div className="rang"><Lancer type="chrono">Contre la montre <Ico n="fleche" /></Lancer><Link className="pan blanc" href="/panneaux">Voir les {COMPTE.panneaux} panneaux</Link></div></section>
  </>;
}
