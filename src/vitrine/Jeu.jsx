'use client';
import { useEffect, useRef, useState } from 'react';
import Ico from '../composants/Ico.jsx';
import Lancer from '../composants/Lancer.jsx';
import { noter } from '../lib/etat.js';
import { annoncer } from '../lib/textes.js';
import Direct from './Direct.jsx';
import Photo from './Photo.jsx';
import { typo } from './typo.js';

/* Quelques vraies questions, présentées comme dans l'application : la scène, l'énoncé, les réponses, la correction.
   questions : [{ id, scene, spec, q, rep: [{ t, ok }], x, ref, alt }]. Sans « spec », l'image reste fixe. */
export default function Jeu({ questions, fin, suite, vite }) {
  const [i, setI] = useState(0), [choix, setChoix] = useState(null), [bons, setBons] = useState(0), bouton = useRef(null), enonce = useRef(null), tout = useRef(null), joue = useRef(false);
  const n = questions.length, fini = i >= n, Q = questions[Math.min(i, n - 1)], juste = choix != null && Q.rep[choix].ok;
  const repondre = k => { if (choix != null) return; const ok = Q.rep[k].ok; joue.current = true; setChoix(k); if (ok) setBons(b => b + 1); noter(Q.id, ok); annoncer((ok ? 'Bonne réponse. ' : 'Mauvaise réponse. ') + Q.x); };
  const avancer = () => { setChoix(null); setI(x => x + 1); };
  useEffect(() => {
    if (!joue.current) return; (choix != null ? bouton : enonce).current?.focus({ preventScroll: true });
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (choix != null) bouton.current?.scrollIntoView({ block: 'nearest', behavior }); else if (tout.current.getBoundingClientRect().top < 60) tout.current.scrollIntoView({ block: 'start', behavior });
  }, [choix, i]);
  return <div className="v-jeu" ref={tout}>
    <div className="v-vue">
      {questions.slice(0, Math.min(n, i + (choix != null ? 2 : 1))).map((q, k) => <Photo key={q.id} nom={q.scene} vite={vite && k === 0} alt={k === 0 ? q.alt : ''} className={'v-photo' + (k === Math.min(i, n - 1) ? ' la' : '')} />)}
      {Q.spec && <Direct spec={Q.spec} revele={choix != null} />}
    </div>
    <div className="v-carte">
      {fini ? <><p className="enonce" tabIndex={-1} ref={enonce}>{bons} sur {n}. {bons === n ? 'Bien joué.' : 'Tu sais déjà quoi revoir.'}</p><p className="v-fini">{fin}</p>
        <div className="v-actions">{suite.type ? <Lancer type={suite.type} args={suite.args} className="pan large">{suite.texte} <Ico n="fleche" /></Lancer> : null}<button type="button" className="pan blanc large" onClick={() => { setI(0); setBons(0); }}>Rejouer</button></div></>
        : <><div className="v-ou"><div className="avance" aria-hidden="true"><i style={{ width: `${100 * (i + (choix != null ? 1 : 0)) / n}%` }} /></div><span className="num">{i + 1} / {n}</span></div>
          <p className="enonce" tabIndex={-1} ref={enonce}>{typo(Q.q)}</p>
          <div className="reponses">{Q.rep.map((r, k) => <button key={r.t} type="button" disabled={choix != null} className={choix == null ? '' : r.ok ? 'ok' : k === choix ? 'ko' : ''} onClick={() => repondre(k)}><b>{'ABCD'[k]}</b><span>{typo(r.t)}</span>{choix != null && (r.ok || k === choix) && <em>{r.ok ? 'Bonne' : 'Fausse'}</em>}</button>)}</div>
          {choix != null && <><div className={'correction' + (juste ? '' : ' faux')}><h3>{juste ? 'Bonne réponse' : 'Ce n’est pas ça'}</h3><p>{typo(Q.x)}</p>{Q.ref && <small>Code de la route, {Q.ref}.</small>}</div>
            <button type="button" className="pan large" ref={bouton} onClick={avancer}>{i + 1 < n ? 'Question suivante' : 'Voir mon score'} <Ico n="fleche" /></button></>}</>}
    </div>
  </div>;
}
