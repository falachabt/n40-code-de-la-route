import Link from 'next/link';
import { notFound } from 'next/navigation';
import CATALOGUE, { FAMILLES } from '../../../../moteur/data/catalogue.js';
import Panneau from '../../../../composants/Panneau.jsx';
export const dynamicParams = false;
export const generateStaticParams = () => CATALOGUE.map(c => ({ code: c[0] }));
const trouver = async params => { const { code } = await params; return CATALOGUE.find(c => c[0] === code); };
export async function generateMetadata({ params }) { const c = await trouver(params); return c ? { title: `Panneau ${c[0]} : ${c[2]}`, description: c[3] || FAMILLES[c[1]][1], alternates: { canonical: `/panneaux/${c[0]}` } } : {}; }
export default async function Page({ params }) {
  const c = await trouver(params); if (!c) notFound(); const voisins = CATALOGUE.filter(x => x[1] === c[1] && x !== c).slice(0, 12);
  return <div className="page un-panneau"><p className="fil-retour"><Link href="/panneaux">Tous les panneaux</Link></p><div className="deux"><div className="panneaux n1"><i><Panneau code={c[0]} decrire presse /></i></div><div><h1>{c[2]}</h1><p className="intro">{c[3] || FAMILLES[c[1]][1]}</p><p className="doux">{FAMILLES[c[1]][0]}. Code officiel : {c[0]}</p></div></div>
    <section className="famille"><h2>Dans la même famille</h2><ul className="grille">{voisins.map(v => <li key={v[0]}><Link href={`/panneaux/${v[0]}`}><i><Panneau code={v[0]} deco /></i><span>{v[2]}</span></Link></li>)}</ul></section></div>;
}
