'use client';
import { useEffect, useRef, useState } from 'react';
import Ico from '../composants/Ico.jsx';
import Lancer from '../composants/Lancer.jsx';
import { noter } from '../lib/etat.js';
import { annoncer } from '../lib/textes.js';
import Direct from './Direct.jsx';
import Photo from './Photo.jsx';
import { typo } from './typo.js';

/* Le pare-brise et son tableau de bord : de vraies questions, posées sur de vraies scènes.
   questions : [{ id, scene, spec, q, rep: [{ t, ok }], x, alt }] ; enfants : ce qui est suspendu au-dessus de la route. */
export default function Jeu({ questions, children, fin, suite, className = '' }) {
  const [i, setI] = useState(0), [choix, setChoix] = useState(null), [bons, setBons] = useState(0), bouton = useRef(null), enonce = useRef(null), vitre = useRef(null), joue = useRef(false);
  const Q = questions[i], fini = i >= questions.length, vue = Q ?? questions.at(-1), juste = choix != null && Q?.rep[choix].ok;
  const repondre = k => { if (choix != null) return; const ok = Q.rep[k].ok; joue.current = true; setChoix(k); if (ok) setBons(b => b + 1); noter(Q.id, ok); annoncer((ok ? 'Bonne réponse. ' : 'Mauvaise réponse. ') + Q.x); };
  const avancer = () => { setChoix(null); setI(n => n + 1); };
  useEffect(() => {
    if (!joue.current) return; (choix != null ? bouton : enonce).current?.focus({ preventScroll: true });
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (choix != null) bouton.current?.scrollIntoView({ block: 'nearest', behavior }); else if (vitre.current.getBoundingClientRect().top < 60) vitre.current.scrollIntoView({ block: 'start', behavior });
  }, [choix, i]);
  return <div className={'v-jeu ' + className + (!fini && (i > 0 || choix != null) ? ' parti' : '')}>
    <div className="v-vitre" ref={vitre}><div className="v-cadre">
      {questions.slice(0, Math.min(questions.length, i + (choix != null ? 2 : 1))).map((q, k) => <Photo key={q.id} nom={q.scene} forme="pare-brise" vite={k === 0} alt={k === 0 ? q.alt : ''} className={'v-photo' + (k === Math.min(i, questions.length - 1) ? ' la' : '')} />)}
      <Direct spec={vue.spec} revele={choix != null} /></div>
      {children}
    </div>
    <div className="v-bord"><div className="v-bord-in">
      {fini ? <><div className="v-dit"><p className="v-q" tabIndex={-1} ref={enonce}>{bons} sur {questions.length}.</p><p>{fin}</p></div>
        <div className="v-rep">{suite.type ? <Lancer type={suite.type} args={suite.args} className="v-suite">{suite.texte} <Ico n="fleche" /></Lancer> : null}<button type="button" className="v-suite clair" onClick={() => { setI(0); setBons(0); }}>Rejouer</button></div></>
        : <><div className="v-dit"><p className="v-q" tabIndex={-1} ref={enonce}>{typo(Q.q)}</p>{choix != null && <p className="v-x"><b className={juste ? 'v-oui' : 'v-non'}>{juste ? 'Oui.' : 'Non.'}</b> {typo(Q.x)}</p>}</div>
          <div className={'v-rep' + (Q.rep.some(r => r.t.length > 34) ? ' longues' : '') + (Q.rep.length === 3 ? ' trois' : '')}>{Q.rep.map((r, k) => <button key={r.t} type="button" aria-disabled={choix != null || undefined} className={choix == null ? '' : r.ok ? 'ok' : k === choix ? 'ko' : 'passe'} onClick={() => repondre(k)}>{typo(r.t)}</button>)}
            {choix != null && <button type="button" className="v-suite" ref={bouton} onClick={avancer}>{i + 1 < questions.length ? 'Suivante' : 'Voir mon score'} <Ico n="fleche" /></button>}</div></>}
      <span className="v-compteur" aria-hidden="true">{Math.min(i + 1, questions.length)}<i>/</i>{questions.length}</span>
    </div></div>
  </div>;
}
