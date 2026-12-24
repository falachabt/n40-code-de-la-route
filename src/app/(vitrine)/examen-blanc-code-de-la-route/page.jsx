import Link from 'next/link';
import { NB_EXAMENS } from '../../../lib/examens.js';
import { meta, Donnees, fil, SITE } from '../../../lib/seo.jsx';
import { nomTheme } from '../../../lib/avancement.js';
import Lancer from '../../../composants/Lancer.jsx';
import Ecran from '../../../vitrine/Ecran.jsx';
import Examens from '../../../vitrine/Examens.jsx';
import { REPARTITION, COMPTE } from '../../../vitrine/questions.js';
import { partage } from '../../../vitrine/partage.js';

const chemin = '/examen-blanc-code-de-la-route', description = `Passe un examen blanc du code de la route gratuit, sans compte : 40 questions, 20 secondes chacune, correction à la fin. ${NB_EXAMENS} examens et des tirages au hasard.`;
export const metadata = partage(meta({ titre: 'Examen blanc du code de la route gratuit, 40 questions', description, chemin }), 'examen', 'Une question d’examen blanc sur N40');
export default function Page() {
  return <>
    <Donnees d={{ '@context': 'https://schema.org', '@graph': [fil([['N40', '/'], ['Examen blanc', chemin]]), { '@type': 'Quiz', name: 'Examen blanc du code de la route', url: SITE + chemin, inLanguage: 'fr', isAccessibleForFree: true, educationalUse: 'examen blanc', about: 'Code de la route, permis B', description }] }} />
    <section className="v-bloc v-haut v-exam"><div><h1>Examen blanc du code de la route</h1><p className="v-chapo">40 questions, 20 secondes chacune, comme si tu y étais. La correction arrive à la fin, question par question. C’est gratuit et sans compte.</p>
      <div className="rang"><Lancer type="examen" args={{ n: 1 }}>Commencer l’examen 1</Lancer><a className="v-lien" href="#choisir">En choisir un autre</a></div></div>
      <div className="v-seul"><Ecran nom="examen" vite alt="Une question d’examen blanc sur N40 : la scène vue du volant, le temps qui reste, les réponses A et B" /></div></section>
    <section className="v-bloc v-deux" id="choisir"><div><h2>{NB_EXAMENS} examens, puis le hasard</h2><p>Les {NB_EXAMENS} sont toujours les mêmes, pour comparer avec un ami. L’examen surprise tire 40 questions dans une banque de {COMPTE.questions}.</p></div>
      <div><Examens /><Lancer type="examen" className="pan blanc large">Tirer un examen surprise</Lancer></div></section>
    <section className="v-bloc v-deux"><div><h2>Où vont les 40 questions</h2><p>Les 10 thèmes de l’examen y passent tous. Le nombre de questions par thème est un choix de N40 : la circulation pèse le plus lourd, parce que c’est là qu’il y a le plus de règles.</p></div>
      <ul className="v-bandes">{Object.entries(REPARTITION).map(([t, n]) => <li key={t}><span>{nomTheme(t)}</span><i style={{ '--n': n }} aria-hidden="true" /><b>{n}</b></li>)}</ul></section>
    <section className="v-bloc v-deux"><div><h2>Quand es-tu prêt ?</h2></div><div className="v-texte"><p>Il faut 35 bonnes réponses sur 40, donc 5 erreurs au plus. Vise 35 sur plusieurs examens différents : refaire dix fois le même apprend surtout ses réponses.</p><p>Après chaque examen, regarde le thème le plus faible et travaille-le avec un <Link href="/test-code-de-la-route-par-theme">test par thème</Link>. Quand c’est régulier, <Link href="/passer-le-code-de-la-route">réserve ta place à l’examen</Link>.</p></div></section>
  </>;
}
