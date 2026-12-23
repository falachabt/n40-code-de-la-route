import Link from 'next/link';
import { notFound } from 'next/navigation';
import CATALOGUE, { FAMILLES } from '../../../../moteur/data/catalogue.js';
import { LECONS } from '../../../../moteur/data/cours.js';
import Panneau from '../../../../composants/Panneau.jsx';
import Lancer from '../../../../composants/Lancer.jsx';
import Ico from '../../../../composants/Ico.jsx';
import { SLUG_PANNEAU, lienLecon, lienPanneau } from '../../../../lib/adresses.js';
import { typo } from '../../../../lib/textes.js';
import { meta, fil, Donnees } from '../../../../lib/seo.jsx';
export const dynamicParams = false;
export const generateStaticParams = () => CATALOGUE.map(c => ({ panneau: SLUG_PANNEAU[c[0]] }));
const trouver = async params => { const { panneau } = await params; return CATALOGUE.find(c => SLUG_PANNEAU[c[0]] === panneau); };
export async function generateMetadata({ params }) { const c = await trouver(params); return c ? meta({ titre: `Panneau ${c[0]} : ${c[2].charAt(0).toLowerCase() + c[2].slice(1)}`, description: `Que veut dire le panneau ${c[0]} ? ${c[2]}. ${c[3] || ''} ${FAMILLES[c[1]][1]}`, chemin: lienPanneau(c[0]) }) : {}; }
export default async function Page({ params }) {
  const c = await trouver(params); if (!c) notFound(); const [famille, regle] = FAMILLES[c[1]], freres = CATALOGUE.filter(x => x[1] === c[1]), i = freres.indexOf(c), voisins = [...freres.slice(i + 1), ...freres.slice(0, i)].slice(0, 12);
  const lecons = LECONS.filter(l => l.cartes.some(([, , v]) => v.startsWith('p:') && v.slice(2).split(' ').includes(c[0])));
  return <div className="page un-panneau"><Donnees d={fil([['Panneaux', '/panneaux'], [c[2], lienPanneau(c[0])]])} />
    <nav className="fil-retour" aria-label="Fil d’Ariane"><Link href="/panneaux">Tous les panneaux</Link> <span aria-hidden="true">/</span> <span>{famille}</span></nav>
    <div className="deux"><div className="panneaux n1"><i><Panneau code={c[0]} decrire presse /></i></div>
      <div><h1>{typo(c[2])}</h1>{c[3] && <><h2>Ce que je fais</h2><p className="grand-texte">{typo(c[3])}</p></>}<h2>Sa famille : {famille.toLowerCase()}</h2><p className="grand-texte">{typo(regle)}</p><p className="doux">Code officiel : {c[0]}</p>
        <div className="rang"><Lancer type="panneaux" args={{ codes: freres.map(x => x[0]) }}>M’interroger sur cette famille <Ico n="fleche" /></Lancer></div>
        {lecons.length > 0 && <p>Expliqué dans {lecons.map((l, k) => <span key={l.id}>{k > 0 && ', '}<Link href={lienLecon(l.id)}>{l.titre}</Link></span>)}.</p>}</div></div>
    <section className="famille"><h2>Dans la même famille</h2><ul className="grille">{voisins.map(v => <li key={v[0]}><Link href={lienPanneau(v[0])}><i><Panneau code={v[0]} deco /></i><span>{typo(v[2])}</span></Link></li>)}</ul></section></div>;
}
