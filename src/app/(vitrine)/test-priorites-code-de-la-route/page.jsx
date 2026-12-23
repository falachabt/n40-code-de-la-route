import Link from 'next/link';
import { meta, Donnees, fil, SITE } from '../../../lib/seo.jsx';
import { lienLecon } from '../../../lib/adresses.js';
import Jeu from '../../../vitrine/Jeu.jsx';
import Photo from '../../../vitrine/Photo.jsx';
import { carrefour } from '../../../vitrine/questions.js';
import { partage } from '../../../vitrine/partage.js';
import { typo } from '../../../vitrine/typo.js';

const chemin = '/test-priorites-code-de-la-route', description = 'Priorité à droite, stop, cédez-le-passage, feu : 8 carrefours en 3D pour savoir qui passe en premier. Tu réponds, puis les véhicules passent dans l’ordre.';
export const metadata = partage(meta({ titre: 'Test des priorités : qui passe en premier ?', description, chemin }), 'priorites', 'Un carrefour vu du volant');
const CARREFOURS = ['K10', 'K14', 'K3', 'K16', 'K44', 'K17', 'K11', 'K39'];
const REGLES = [['agentPasse', 'L’agent', 'Il l’emporte sur tout. S’il me fait signe de passer au rouge, je passe avec prudence.'], ['feuGauche', 'Le feu', 'Il l’emporte sur les panneaux. Au vert, si je tourne à gauche, je laisse passer ceux d’en face.'], ['stopVoit', 'Le panneau', 'Stop : je m’arrête toujours. Cédez-le-passage : je laisse passer, et je m’arrête si nécessaire.'], ['droite1', 'La priorité à droite', 'Pas d’agent, pas de feu, pas de panneau : je laisse passer ce qui vient de ma droite, vélos compris.']];
export default function Page() {
  return <>
    <Donnees d={{ '@context': 'https://schema.org', '@graph': [fil([['N40', '/'], ['Test des priorités', chemin]]), { '@type': 'Quiz', name: 'Test des priorités du code de la route', url: SITE + chemin, inLanguage: 'fr', isAccessibleForFree: true, about: 'Règles de priorité aux intersections', description }] }} />
    <section className="v-haut v-large"><div className="v-bloc"><div className="v-titre"><h1>Test des priorités&nbsp;: qui passe en premier&nbsp;?</h1><p>8 carrefours, vus de ta place de conducteur. Tu réponds, puis tout le monde passe dans le bon ordre.</p></div></div>
      <Jeu questions={CARREFOURS.map((id, i) => carrefour(id, i ? '' : 'Vu du volant : un carrefour sans panneau, un camion vert arrive de la droite et une voiture jaune arrive en face.'))} fin="Le carrefour suivant est toujours différent." suite={{ type: 'croix', texte: '10 autres carrefours' }} /></section>
    <section className="v-bloc"><div className="v-titre"><h2>Qui commande, dans l’ordre</h2><p>Je cherche le premier de la liste. S’il est là, je n’écoute pas les suivants.</p></div>
      <ol className="v-regles">{REGLES.map(([s, t, x]) => <li key={t}><Photo nom={s} /><h3>{t}</h3><p>{typo(x)}</p></li>)}</ol></section>
    <section className="v-bloc v-deux"><div><h2>Le rond-point, c’est à part</h2></div><div className="v-texte"><p>Avec un cédez-le-passage à l’entrée, je laisse passer ceux qui tournent déjà, donc ceux qui arrivent de ma gauche. C’est le carrefour à sens giratoire, annoncé par un triangle avec trois flèches.</p><p>Sans panneau à l’entrée, la priorité à droite revient : ce sont ceux qui tournent qui me laissent entrer.</p><p><Link href={lienLecon('L3')}>La leçon sur les priorités</Link> et <Link href={lienLecon('L5')}>celle sur les giratoires</Link> reprennent tout, avec des scènes en 3D.</p></div></section>
  </>;
}
