'use client';
import { useState } from 'react';
import { dernier, miens } from '../lib/mesure.js';
import { NB_EXAMENS, note } from '../lib/examens.js';
import { pl } from '../lib/textes.js';
import { useBanque, useEtat } from '../lib/usage.js';
import Lancer from './Lancer.jsx';
import { Liste, Rangee } from './Liste.jsx';
import Titre from './Titre.jsx';
import Mesure from './Mesure.jsx';
import ReglageVoix from './ReglageVoix.jsx';
import Tiroir from './Tiroir.jsx';
export default function Examens() {
  const { etat } = useEtat(), B = useBanque(), [ouvert, setOuvert] = useState(null), [pret, setPret] = useState(null);
  return <div className="page"><Titre intro="Comme le jour J : pas de correction pendant l’épreuve, tout à la fin. Mets-toi au calme, compte 14 minutes.">Examens blancs</Titre>
    <ReglageVoix />
    <div className="examens">{Array.from({ length: NB_EXAMENS }, (_, i) => { const { mieux: b, change } = note(B, etat, i + 1); return <button type="button" key={i} onClick={() => setPret({ n: i + 1 })} aria-label={`Examen blanc ${i + 1}, ${b != null ? `meilleur score ${b} sur 40` : change ? 'nouvelles questions, à refaire' : 'à faire'}`} className={b >= 35 ? 'ok' : b != null ? 'ko' : ''}><b>{i + 1}</b><span>{b != null ? `${b} / 40` : change ? 'Nouveau' : 'À faire'}</span></button>; })}</div>
    <Liste titre="À ta façon" className="large2"><Rangee ico="reglages" titre="Créer un examen" note="Tes thèmes, 10 à 40 questions" disabled={!B} onClick={() => setOuvert({})} />
      <Rangee ico="series" titre="Examen surprise" onClick={() => setPret({ surprise: true })} note={`40 questions au hasard${B ? ` parmi ${B.TOUTES.length}` : ''}`} />
      {B && miens(etat).map(m => { const d = dernier(etat, m.id); return <Rangee key={m.id} ico="examens" titre={m.n} note={`${pl(m.t.length, 'thème')}, ${m.nb} questions${m.c ? '' : ', sans chrono'}`} valeur={d ? `${d.ok} / ${d.n}` : null} onClick={() => setOuvert({ m })} />; })}</Liste>
    {pret && <Tiroir titre={pret.surprise ? 'Examen surprise' : `Examen blanc ${pret.n}`} className="etroite" fermer={() => setPret(null)}><p className="intro">Comme le jour J : pas de correction pendant l’épreuve, tout à la fin. Mets-toi au calme, compte 14 minutes.</p><ul className="regles"><li><b>40</b> questions</li><li><b>20 s</b> chacune</li><li><b>35</b> pour réussir</li></ul><Lancer type="examen" args={pret.surprise ? {} : { n: pret.n }} className="pan large" data-focus>Commencer</Lancer></Tiroir>}
    {ouvert && <Tiroir titre={ouvert.m ? ouvert.m.n : 'Créer un examen'} className="etroite" fermer={() => setOuvert(null)}>{fermer => <Mesure B={B} m={ouvert.m} fermer={fermer} />}</Tiroir>}</div>;
}
