'use client';
import { useBanque, useEtat } from '../lib/usage.js';
import Insigne from './Insigne.jsx';
import Lancer from './Lancer.jsx';
import Titre from './Titre.jsx';
import ReglageVoix from './ReglageVoix.jsx';
export default function Examens() {
  const { etat } = useEtat(), B = useBanque(), mieux = n => Math.max(-1, ...etat.sess.filter(s => s.type === 'examen' && s.titre === `Examen blanc ${n}`).map(s => s.ok));
  return <div className="page"><Titre intro="Comme le jour J : pas de correction pendant l’épreuve, tout à la fin. Mets-toi au calme, compte 14 minutes.">Examens blancs</Titre>
    <ul className="regles"><li><b>40</b> questions</li><li><b>20 s</b> chacune</li><li><b>35</b> pour réussir</li></ul>
    <ReglageVoix />
    <div className="examens">{Array.from({ length: 12 }, (_, i) => { const b = mieux(i + 1); return <Lancer key={i} type="examen" args={{ n: i + 1 }} aria-label={`Examen blanc ${i + 1}, ${b >= 0 ? `meilleur score ${b} sur 40` : 'à faire'}`} className={b >= 35 ? 'ok' : b >= 0 ? 'ko' : ''}><b>{i + 1}</b><span>{b >= 0 ? `${b} / 40` : 'À faire'}</span></Lancer>; })}</div>
    <div className="defis seul"><div className="defi"><Insigne n="examen" /><div><h2>Examen surprise</h2><p>40 questions tirées au hasard{B ? ` dans les ${B.TOUTES.length} de la banque` : ''}. Autant que tu veux.</p></div><Lancer type="examen">Tirer</Lancer></div></div></div>;
}
