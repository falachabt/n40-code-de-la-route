import Link from 'next/link';
import { meta, Donnees, fil } from '../../../lib/seo.jsx';
import Ico from '../../../composants/Ico.jsx';
import Lancer from '../../../composants/Lancer.jsx';
import Photo from '../../../vitrine/Photo.jsx';
import { etapes } from '../../../vitrine/etapes.js';
import { poser } from '../../../vitrine/questions.js';
import { partage } from '../../../vitrine/partage.js';
import { typo } from '../../../vitrine/typo.js';

const chemin = '/test-code-de-la-route-par-theme', description = 'Travaille le code de la route par thème : circulation, conducteur, route, usagers, premiers secours, mécanique… 10 thèmes, des séries de 10 questions corrigées, gratuites.';
export const metadata = partage(meta({ titre: 'Test du code de la route par thème, gratuit', description, chemin }), 'themes', 'Une route de N40 vue du volant');
const EXEMPLES = { L: 'L4.82towc', C: 'C3.12bzdqh', R: 'R4.aj7k92', U: 'U1.1hc4vzf', D: 'D1.17fv964', A: 'A1.17vqfer', P: 'P2.17gyq7n', M: 'M2.s4ig55', S: 'S2.m3zmv5', E: 'E1.1hc3dpt' };
export default function Page() {
  return <>
    <Donnees d={{ '@context': 'https://schema.org', ...fil([['N40', '/'], ['Test par thème', chemin]]) }} />
    <section className="v-bloc v-haut"><div className="v-titre"><h1>Test du code de la route par thème</h1><p>Les 10 thèmes de l’examen. Choisis le plus faible, réponds à 10 questions, lis chaque correction. Les questions ratées reviennent plus souvent.</p></div>
      <ul className="v-themes">{etapes().map((e, i) => { const q = poser(EXEMPLES[e.id]); return <li key={e.id}><Photo nom={e.scene} vite={i < 1} />
        <div><h2>{e.titre}</h2><p className="v-lecons">{e.lecons.map(l => <Link key={l.lien} href={l.lien}>{typo(l.titre)}</Link>)}</p>
          <details><summary>{typo(q.q)}<Ico n="chevron" /></summary><div><ul>{q.rep.map(r => <li key={r.t} className={r.ok ? 'v' : ''}>{typo(r.t)}</li>)}</ul><p>{typo(q.x)}</p></div></details></div>
        <Lancer type="serie" args={{ t: e.id }} className="pan blanc">10 questions</Lancer></li>; })}</ul></section>
    <section className="v-bloc v-fin"><h2>Tous les thèmes d’un coup</h2><div className="rang"><Lancer type="serie">Série mélangée <Ico n="fleche" /></Lancer><Link className="pan blanc" href="/examen-blanc-code-de-la-route">Examen blanc</Link></div></section>
  </>;
}
