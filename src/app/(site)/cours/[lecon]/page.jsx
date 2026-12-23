import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ETAPES, LECONS } from '../../../../moteur/data/cours.js';
import CATALOGUE from '../../../../moteur/data/catalogue.js';
import Lecon from '../../../../composants/Lecon.jsx';
import Panneau from '../../../../composants/Panneau.jsx';
import Ico from '../../../../composants/Ico.jsx';
import { SLUG_LECON, lienLecon, lienPanneau } from '../../../../lib/adresses.js';
import { meta, fil, Donnees, SITE } from '../../../../lib/seo.jsx';
export const dynamicParams = false;
export const generateStaticParams = () => LECONS.map(l => ({ lecon: SLUG_LECON[l.id] }));
const trouver = async params => { const { lecon } = await params; return LECONS.find(l => SLUG_LECON[l.id] === lecon); };
export async function generateMetadata({ params }) { const l = await trouver(params); return l ? meta({ titre: `${l.titre} : leçon de code de la route`, description: `${l.retenir.join(' ')} ${l.cartes[0][1]}`, chemin: lienLecon(l.id) }) : {}; }
export default async function Page({ params }) {
  const l = await trouver(params); if (!l) notFound(); const e = ETAPES.find(e => e.id === l.theme), i = LECONS.indexOf(l), avant = LECONS[i - 1], apres = LECONS[i + 1];
  const vus = [...new Set(l.cartes.flatMap(([, , v]) => v.startsWith('p:') ? v.slice(2).split(' ') : []))].map(c => CATALOGUE.find(x => x[0] === c)).filter(Boolean);
  return <><Donnees d={fil([['Cours', '/cours'], [l.titre, lienLecon(l.id)]])} />
    <Donnees d={{ '@context': 'https://schema.org', '@type': 'LearningResource', name: l.titre, about: `Code de la route, permis B : ${e.titre}`, description: l.retenir.join(' '), learningResourceType: 'Leçon', educationalLevel: 'Débutant', inLanguage: 'fr', isAccessibleForFree: true, url: SITE + lienLecon(l.id) }} />
    <Lecon id={l.id} />
    <div className="lecon suites">
      {vus.length > 0 && <section><h2>Les panneaux de cette leçon</h2><ul className="grille">{vus.map(c => <li key={c[0]}><Link href={lienPanneau(c[0])}><i><Panneau code={c[0]} deco /></i><span>{c[2]}</span></Link></li>)}</ul></section>}
      <nav className="voisines" aria-label="Leçons voisines">{avant && <Link href={lienLecon(avant.id)} rel="prev"><Ico n="retour" /><span><small>Leçon précédente</small>{avant.titre}</span></Link>}{apres && <Link href={lienLecon(apres.id)} rel="next" className="apres"><span><small>Leçon suivante</small>{apres.titre}</span><Ico n="fleche" /></Link>}</nav>
    </div></>;
}
