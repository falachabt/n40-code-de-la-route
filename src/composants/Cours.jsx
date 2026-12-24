'use client';
import Link from 'next/link';
import { ETAPES, LECONS } from '../moteur/data/cours.js';
import { lienLecon } from '../lib/adresses.js';
import { useEtat } from '../lib/usage.js';
import { typo } from '../lib/textes.js';
import Ico from './Ico.jsx';
import Titre from './Titre.jsx';
export default function Cours() {
  const { etat } = useEtat(), faites = LECONS.filter(l => etat.lecons[l.id]).length;
  return <div className="page"><Titre intro={`${LECONS.length} leçons courtes, avec les panneaux et les situations en 3D. Un mini-quiz valide chacune.`} extra={<span className="compte selon-etat">{faites} / {LECONS.length}</span>}>Les cours</Titre>
    <div className="themes">{ETAPES.map(e => <section key={e.id}><h2>{e.titre} <small>{e.lecons.filter(l => etat.lecons[l.id]).length} sur {e.lecons.length}</small></h2>
      <ul className="lecons liste-g">{e.lecons.map(l => { const ok = etat.lecons[l.id]; return <li key={l.id}><Link href={lienLecon(l.id)} className={ok ? 'ok' : ''}><em>{l.id}</em><span>{typo(l.titre)}</span>{ok ? <><Ico n="coche" className="coche" /><span className="sr">validée</span></> : <Ico n="chevron" className="chev" />}</Link></li>; })}</ul></section>)}
      <section><h2>Pour s’exercer</h2><ul className="lecons liste-g"><li><Link href="/distance-arret"><em><Ico n="progres" /></em><span>Distance d’arrêt selon la vitesse</span><Ico n="chevron" className="chev" /></Link></li></ul></section></div></div>;
}
