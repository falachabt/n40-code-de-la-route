import Link from 'next/link';
import { meta, Donnees, SITE } from '../../lib/seo.jsx';
import { ARRIVEE, KM_TOTAL, LECONS } from '../../moteur/data/cours.js';
import { lienPanneau } from '../../lib/adresses.js';
import Ico from '../../composants/Ico.jsx';
import Jeu from '../../vitrine/Jeu.jsx';
import Partir from '../../vitrine/Partir.jsx';
import Etapes from '../../vitrine/Etapes.jsx';
import Mur from '../../vitrine/Mur.jsx';
import Examens from '../../vitrine/Examens.jsx';
import { etapes } from '../../vitrine/etapes.js';
import { surScene, COMPTE, CATALOGUE } from '../../vitrine/questions.js';
import { partage } from '../../vitrine/partage.js';

const description = `Révise le code de la route gratuitement, sans compte et sans limite : ${LECONS.length} leçons, des examens blancs de 40 questions, ${COMPTE.panneaux} panneaux et des situations en 3D vues du volant.`;
export const metadata = partage(meta({ absolu: 'Code de la route gratuit, en 3D et sans compte · N40', description, chemin: '/' }), 'accueil', 'Vue du volant : une voiture rouge arrive de droite à un carrefour');

const QUESTIONS = () => [
  surScene('L3.147w5e5', 'droite1', 'Vu du volant, en ville : à un carrefour sans panneau, une voiture rouge arrive de la droite.', { ordre: [['E'], ['S']], mvS: 'T' }),
  surScene('L6.txby4e', 'autoPluie', 'Vu du volant : une autoroute sous la pluie.'),
  surScene('R2.x3olee', 'campNuit', 'Vu du volant : une route de campagne déserte, la nuit.'),
  surScene('L4.82towc', 'agentPasse', 'Vu du volant : un agent règle la circulation à un carrefour, le feu est rouge.')
];
const MUR = ['A1a', 'A2b', 'A3', 'A7', 'A13a', 'A15b', 'A16', 'A21', 'AB1', 'AB2', 'AB3a', 'AB25', 'AB4', 'B0', 'B1', 'B2c', 'B3', 'B6a1', 'B6d', 'B9b', 'B12', 'B14', 'B15', 'B16', 'B21b', 'B21a1', 'B22a', 'B25', 'B26', 'B27a', 'B31', 'AB6', 'AB7', 'B54', 'C1a', 'C12', 'C13a', 'C18', 'C20a', 'C107', 'C207', 'CE15h', 'AK5', 'AK22', 'KD22D'];
export default function Page() {
  const P = new Map(CATALOGUE.map(c => [c[0], c])), panneaux = MUR.map(c => ({ code: c, nom: P.get(c)[2], quoi: P.get(c)[3], lien: lienPanneau(c) }));
  return <>
    <Donnees d={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebSite', '@id': SITE + '/#site', name: 'N40', url: SITE, inLanguage: 'fr', description },
      { '@type': 'WebApplication', name: 'N40, code de la route', url: SITE, applicationCategory: 'EducationalApplication', operatingSystem: 'Web', inLanguage: 'fr', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' } }] }} />
    <Jeu questions={QUESTIONS()} fin="Tes réponses comptent déjà dans ta progression." suite={{ type: 'serie', texte: '10 autres questions' }} className="v-une">
      <div className="v-portique"><div className="direction v-panneau"><h1>Code de la route gratuit</h1><p>Sans compte, sans limite.</p><Partir /></div></div>
    </Jeu>
    <section className="v-bloc v-route"><div className="v-titre"><h2>De Strasbourg à {ARRIVEE}, {KM_TOTAL.toLocaleString('fr-FR')}&nbsp;km de code</h2><p>Les 10 thèmes de l’examen deviennent 10 étapes. {LECONS.length} leçons courtes, chacune suivie de 5 questions.</p></div>
      <Etapes etapes={etapes()} arrivee={ARRIVEE} total={KM_TOTAL} /></section>
    <section className="v-bloc"><div className="v-titre seul"><h2>{COMPTE.panneaux} panneaux. Tu en connais combien&nbsp;?</h2></div><Mur panneaux={panneaux} total={COMPTE.panneaux} /></section>
    <section className="v-bloc v-exam"><div><h2>Choisis un examen blanc et pars</h2><p>40 questions, 20 secondes chacune, la correction à la fin. Il faut 35 bonnes réponses, comme le jour J.</p><Examens /><p className="v-petit"><Link href="/examen-blanc-code-de-la-route">Comment est fait un examen blanc</Link></p></div>
      <img className="v-tel" src="/vitrine/ecran-examen.webp" width="780" height="1380" alt="Une question d’examen blanc sur N40, avec la scène 3D, le temps qui reste et les réponses" loading="lazy" decoding="async" /></section>
  </>;
}
