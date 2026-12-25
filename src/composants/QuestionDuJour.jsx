'use client';
import { useEffect, useRef, useState } from 'react';
import { jourDe, noter } from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { annoncer, typo } from '../lib/textes.js';
import Gras from './Gras.jsx';
import Visuel from './Visuel.jsx';
import PlusDeDetails from '../details/PlusDeDetails.jsx';
import Lancer from './Lancer.jsx';

const CLE = 'n40-question-du-jour';
const lire = () => { try { const s = JSON.parse(localStorage.getItem(CLE)); return s?.j === jourDe() ? s : { j: jourDe() }; } catch { return { j: jourDe() }; } };
const ecrire = o => { try { localStorage.setItem(CLE, JSON.stringify({ ...lire(), ...o })); } catch { /* sans stockage, on rejoue */ } };
export const questionFaite = () => { const s = lire(); return s.r != null ? s : null; };
export const questionProposee = () => !!lire().vue, proposer = () => ecrire({ vue: 1 });

/* Un carrefour par jour, le même pour tous : une seule question de priorité, puis l'ordre de passage. */
export default function QuestionDuJour({ fermer }) {
  const B = useBanque(), { pret } = useEtat(), [q, setQ] = useState(null), [choix, setChoix] = useState(null), suite = useRef(null), joue = useRef(false);
  useEffect(() => { if (choix != null && joue.current) suite.current.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [choix]);
  useEffect(() => {
    if (!B || !pret || q) return; let k = B.graineDe('situation' + jourDe()) % 9000 + 200, x; do { x = B.question('K' + k++); } while (x.ok.length !== 1 || x.v.v.length < 2);
    setQ({ ...x, v: { ...x.v, cam: 'drone' }, ordre: B.ordreReponses(x, 0) }); setChoix(questionFaite()?.r ?? null);
  }, [B, pret, q]);
  const jouer = r => { if (choix != null) return; const ok = r === q.ok[0]; joue.current = true; setChoix(r); ecrire({ r, ok }); noter(q.id, ok); annoncer((ok ? 'Bien vu. ' : 'Raté. ') + q.x); };
  const juste = q && choix === q.ok[0];
  return <div className="question du-jour">{q ? <Visuel v={q.v} enonce={q.q} revele={choix != null} /> : <div className="visuel"><div className="scene" /><div className="attente3d" aria-hidden="true"><i /></div></div>}
    <div><p className="enonce" id="qj-q">Je suis en bleu. {q ? typo(q.q) : 'Qui passe en premier\u00a0?'}</p>
      <div className="reponses" role="group" aria-labelledby="qj-q">{q ? q.ordre.map((r, k) => { const bon = r === q.ok[0], mis = r === choix; return <button key={r} type="button" disabled={choix != null} className={choix == null ? '' : bon ? 'ok' : mis ? 'ko' : ''} onClick={() => jouer(r)}><b>{'ABCD'[k]}</b><span>{typo(q.a[r])}</span>{choix != null && (bon || mis) && <em>{bon ? 'Bonne' : 'Fausse'}</em>}</button>; }) : [0, 1, 2].map(k => <button key={k} type="button" disabled aria-hidden="true"><b>{'ABC'[k]}</b><span>&nbsp;</span></button>)}</div>
      {choix != null && <div className="apres-reponse" ref={suite}><div className={'correction' + (juste ? '' : ' faux')}><h2>{juste ? 'Bien vu' : 'Raté'}</h2><p><Gras carte={q.id}>{q.x}</Gras></p><PlusDeDetails q={q} /></div><div className="actions">{fermer && <button type="button" className="pan large" onClick={fermer}>Continuer ma route</button>}<Lancer type="croix" className={'pan large' + (fermer ? ' blanc' : '')}>10 autres carrefours</Lancer></div></div>}</div></div>;
}
