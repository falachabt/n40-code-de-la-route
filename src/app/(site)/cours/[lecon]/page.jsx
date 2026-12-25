import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ETAPES, LECONS } from '../../../../moteur/data/cours.js';
import CATALOGUE from '../../../../moteur/data/catalogue.js';
import Lecon from '../../../../composants/Lecon.jsx';
import Panneau from '../../../../composants/Panneau.jsx';
import Ico from '../../../../composants/Ico.jsx';
import { SLUG_LECON, lienLecon, lienPanneau } from '../../../../lib/adresses.js';
import { meta, fil, Donnees, SITE } from '../../../../lib/seo.jsx';
import { TITRE_SEO, PILIER } from '../../../../lib/seo-lecons.js';
export const dynamicParams = false;
export const generateStaticParams = () => LECONS.map(l => ({ lecon: SLUG_LECON[l.id] }));
const trouver = async params => { const { lecon } = await params; return LECONS.find(l => SLUG_LECON[l.id] === lecon); };
export async function generateMetadata({ params }) { const l = await trouver(params); return l ? meta({ titre: TITRE_SEO[l.id] ?? `${l.titre} : leçon de code de la route`, description: `${l.retenir.join(' ')} ${l.cartes[0][1]}`, chemin: lienLecon(l.id) }) : {}; }
export default async function Page({ params }) {
  const l = await trouver(params); if (!l) notFound(); const e = ETAPES.find(e => e.id === l.theme), i = LECONS.indexOf(l), avant = LECONS[i - 1], apres = LECONS[i + 1];
  const vus = [...new Set(l.cartes.flatMap(([, , v]) => v.startsWith('p:') ? v.slice(2).split(' ') : []))].map(c => CATALOGUE.find(x => x[0] === c)).filter(Boolean);
  return <><Donnees d={fil([['Cours', '/cours'], [l.titre, lienLecon(l.id)]])} />
    <Donnees d={{ '@context': 'https://schema.org', '@type': 'LearningResource', name: l.titre, about: `Code de la route, permis B : ${e.titre}`, description: l.retenir.join(' '), learningResourceType: 'Leçon', educationalLevel: 'Débutant', inLanguage: 'fr', isAccessibleForFree: true, url: SITE + lienLecon(l.id), author: { '@id': SITE + '/#editeur' }, publisher: { '@id': SITE + '/#editeur' } }} />
    <Lecon id={l.id} />
    <div className="lecon suites">
      {vus.length > 0 && <section><h2>Les panneaux de cette leçon</h2><ul className="grille">{vus.map(c => <li key={c[0]}><Link href={lienPanneau(c[0])}><i><Panneau code={c[0]} deco /></i><span>{c[2]}</span></Link></li>)}</ul></section>}
      <section><h2>Passer de la leçon aux questions</h2><nav className="voisines" aria-label="S’entraîner après la leçon"><Link href="/examen-blanc-code-de-la-route"><span><small>Comme le jour J</small>Examen blanc du code de la route, 40 questions</span></Link><Link href="/series"><span><small>Questions gratuites corrigées</small>Séries de questions par thème</span></Link>{PILIER[l.id] && <Link href={PILIER[l.id][0]}><span><small>Aller plus loin</small>{PILIER[l.id][1]}</span></Link>}</nav></section>
      <nav className="voisines" aria-label="Leçons voisines">{avant && <Link href={lienLecon(avant.id)} rel="prev"><Ico n="retour" /><span><small>Leçon précédente</small>{avant.titre}</span></Link>}{apres && <Link href={lienLecon(apres.id)} rel="next" className="apres"><span><small>Leçon suivante</small>{apres.titre}</span><Ico n="fleche" /></Link>}</nav>
    </div></>;
}
