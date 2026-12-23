import Link from 'next/link';
import { meta, Donnees, SITE } from '../../lib/seo.jsx';
import { ARRIVEE, LECONS } from '../../moteur/data/cours.js';
import { lienPanneau } from '../../lib/adresses.js';
import Ico from '../../composants/Ico.jsx';
import Jeu from '../../vitrine/Jeu.jsx';
import Partir from '../../vitrine/Partir.jsx';
import Descendre from '../../vitrine/Descendre.jsx';
import Ecran from '../../vitrine/Ecran.jsx';
import Photo from '../../vitrine/Photo.jsx';
import Mur from '../../vitrine/Mur.jsx';
import Examens from '../../vitrine/Examens.jsx';
import { etapes } from '../../vitrine/etapes.js';
import { poser, COMPTE, CATALOGUE } from '../../vitrine/questions.js';
import { partage } from '../../vitrine/partage.js';

const description = `Révise le code de la route gratuitement, sans compte et sans limite : ${LECONS.length} leçons, des examens blancs de 40 questions, ${COMPTE.panneaux} panneaux et des situations en 3D vues du volant.`;
export const metadata = partage(meta({ absolu: 'Code de la route gratuit, en 3D et sans compte · N40', description, chemin: '/' }), 'accueil', 'Vue du volant : une voiture rouge arrive de droite à un carrefour');

const QUESTIONS = () => [
  poser('L3.147w5e5', { scene: 'croisement', alt: 'Vu du volant, en ville : à un croisement sans panneau, une voiture rouge arrive de la droite.' }),
  poser('U1.1jnpmkq', { scene: 'passage', alt: 'Vu du volant, en ville : une personne traverse sur le passage piéton.' })
];
const ECRANS = [
  ['route', 'Ta route', `De Strasbourg à ${ARRIVEE}, une borne par leçon. Tu sais toujours où reprendre.`, 'La route de N40 : les leçons sont des bornes le long d’une route, les deux premières sont validées'],
  ['correction', 'Chaque réponse expliquée', 'Tu vois tout de suite pourquoi, avec l’article du Code de la route.', 'Une question corrigée : un agent fait signe de passer au feu rouge, la bonne réponse est expliquée'],
  ['defis', 'Des défis', 'Contre la montre, sans faute, ou à deux avec un ami.', 'La liste des défis : défi du jour, question du jour, sans faute, contre la montre, carrefours en 3D']
];
const MUR = ['A1a', 'A2b', 'A3', 'A7', 'A13a', 'A15b', 'A16', 'A21', 'AB1', 'AB2', 'AB3a', 'AB25', 'AB4', 'B0', 'B1', 'B2c', 'B3', 'B6a1', 'B6d', 'B9b', 'B12', 'B14', 'B15', 'B16', 'B21b', 'B21a1', 'B22a', 'B25', 'B26', 'B27a', 'B31', 'AB6', 'AB7', 'B54', 'C1a', 'C12', 'C13a', 'C18', 'C20a', 'C107', 'C207', 'CE15h', 'AK5', 'AK22', 'KD22D'];
export default function Page() {
  const P = new Map(CATALOGUE.map(c => [c[0], c])), panneaux = MUR.map(c => ({ code: c, nom: P.get(c)[2], quoi: P.get(c)[3], lien: lienPanneau(c) }));
  return <>
    <Donnees d={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebSite', '@id': SITE + '/#site', name: 'N40', url: SITE, inLanguage: 'fr', description },
      { '@type': 'WebApplication', name: 'N40, code de la route', url: SITE, applicationCategory: 'EducationalApplication', operatingSystem: 'Web', inLanguage: 'fr', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' } }] }} />
    <section className="v-une"><div className="v-une-in">
      <div className="v-mots"><h1>Code de la route gratuit</h1><p>Des leçons courtes, des situations vues du volant et des examens blancs. Sans compte, sans limite.</p><Partir /></div>
      <Photo nom="passage" forme="grande" vite alt="Vu du volant, en ville : une personne traverse sur un passage piéton" className="v-visuel" />
      <Descendre vers="#essai">Découvrir</Descendre></div></section>
    <section className="v-bloc v-essai" id="essai"><div className="v-titre"><h2>Essaie une question</h2><p>C’est toi qui conduis. Touche ta réponse, la correction arrive aussitôt.</p></div>
      <Jeu questions={QUESTIONS()} fin="Tes réponses comptent déjà dans ta progression." suite={{ type: 'serie', texte: '10 autres questions' }} /></section>
    <section className="v-bloc"><div className="v-titre"><h2>L’application, telle qu’elle est</h2><p>Sur ton téléphone ou ton ordinateur, sans rien installer.</p></div>
      <ul className="v-ecrans">{ECRANS.map(([n, t, x, alt]) => <li key={n}><Ecran nom={n} alt={alt} /><h3>{t}</h3><p>{x}</p></li>)}</ul></section>
    <section className="v-bloc"><div className="v-titre"><h2>Les 10 thèmes de l’examen</h2><p>{LECONS.length} leçons courtes, chacune suivie de 5 questions. Une ville par thème.</p></div>
      <ul className="v-villes">{etapes().map(e => <li key={e.id}><Link href={e.lien}><span className="eb">{e.ville}</span><span><b>{e.titre}</b><small>{e.n} leçons</small></span><Ico n="chevron" /></Link></li>)}</ul></section>
    <section className="v-bloc"><div className="v-titre"><h2>{COMPTE.panneaux} panneaux à reconnaître</h2><p>Touche celui que tu ne connais pas.</p></div><Mur panneaux={panneaux} total={COMPTE.panneaux} /></section>
    <section className="v-bloc v-exam"><div><h2>12 examens blancs</h2><p>40 questions, 20 secondes chacune, la correction à la fin. Il faut 35 bonnes réponses, comme le jour J.</p><p className="v-petit"><Link href="/examen-blanc-code-de-la-route">Comment est fait un examen blanc</Link></p></div><Examens /></section>
    <section className="v-bloc v-fin"><h2>Prends la route</h2><p>Première étape&nbsp;: Strasbourg, lire les panneaux.</p><div className="rang"><Partir /><Link className="pan blanc" href="/passer-le-code-de-la-route">Comment passer le code</Link></div></section>
  </>;
}
