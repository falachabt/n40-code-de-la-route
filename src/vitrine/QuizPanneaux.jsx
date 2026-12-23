'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Ico from '../composants/Ico.jsx';
import Lancer from '../composants/Lancer.jsx';
import Panneau from '../composants/Panneau.jsx';
import { noter } from '../lib/etat.js';
import { annoncer } from '../lib/textes.js';
import { typo } from './typo.js';
/* Dix panneaux d'affilée, sans quitter la page. questions : [{ id, code, q, rep, x, nom, lien }] */
export default function QuizPanneaux({ questions, codes, children }) {
  const [i, setI] = useState(0), [choix, setChoix] = useState(null), [rates, setRates] = useState([]), suite = useRef(null), titre = useRef(null), joue = useRef(false), Q = questions[i], n = questions.length;
  const repondre = k => { if (choix != null) return; joue.current = true; const ok = Q.rep[k].ok; setChoix(k); if (!ok) setRates(r => [...r, Q]); noter(Q.id, ok); annoncer((ok ? 'Bonne réponse. ' : 'Mauvaise réponse. ') + Q.x); };
  useEffect(() => { if (joue.current) (choix != null ? suite : titre).current?.focus({ preventScroll: true }); }, [choix, i]);
  return <div className="v-quiz">
    <div className="v-scene-p">{Q ? <Panneau key={Q.code} code={Q.code} presse /> : <p className="v-score"><b>{n - rates.length}</b> sur {n}</p>}{Q && <span className="v-num">{i + 1} / {n}</span>}</div>
    <div className="v-cote">{children}
      {Q ? <><p className="v-enonce" tabIndex={-1} ref={titre}>{typo(Q.q)}</p>
        <div className="v-choix">{Q.rep.map((r, k) => <button key={r.t} type="button" aria-disabled={choix != null || undefined} className={choix == null ? '' : r.ok ? 'ok' : k === choix ? 'ko' : 'passe'} onClick={() => repondre(k)}>{typo(r.t)}</button>)}</div>
        <div className="v-suivre">{choix != null && <><p>{typo(Q.quoi || (Q.rep[choix].ok ? 'C’est bien ça.' : 'La bonne réponse est en vert.'))}</p><button type="button" className="pan" ref={suite} onClick={() => { setChoix(null); setI(i + 1); }}>{i + 1 < n ? 'Suivant' : 'Mon score'} <Ico n="fleche" /></button></>}</div></>
        : <div className="v-bilan"><p className="v-enonce" tabIndex={-1} ref={titre}>{rates.length ? 'À revoir :' : 'Tous reconnus.'}</p>
          {rates.length > 0 && <ul>{rates.map(r => <li key={r.code}><Link href={r.lien}><Panneau code={r.code} deco /><span>{typo(r.nom)}</span></Link></li>)}</ul>}
          <div className="rang"><Lancer type="panneaux" args={{ codes }}>10 autres panneaux <Ico n="fleche" /></Lancer><button type="button" className="pan blanc" onClick={() => { setI(0); setRates([]); }}>Refaire</button></div></div>}
    </div>
  </div>;
}
