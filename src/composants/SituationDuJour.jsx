'use client';
import { useEffect, useState } from 'react';
import { jourDe, noter } from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { annoncer } from '../lib/textes.js';
import Visuel from './Visuel.jsx';

/* La situation du jour, jouable dès l'accueil. */
export default function SituationDuJour() {
  const B = useBanque(), { pret } = useEtat(), [q, setQ] = useState(null), [choix, setChoix] = useState(null);
  useEffect(() => {
    if (!B || !pret) return; let k = B.graineDe('situation' + jourDe()) % 9000 + 200, x; do { x = B.question('K' + k++); } while (x.ok.length !== 1 || x.v.v.length < 2);
    setQ({ ...x, v: { ...x.v, cam: 'drone' }, ordre: B.ordreReponses(x, 0) });
  }, [B, pret]);
  if (!q) return <div className="jour"><div className="visuel"><div className="scene" /><div className="attente3d" aria-hidden="true"><i /></div></div><p>Je suis en bleu. Qui passe ?</p><div className="choix" aria-hidden="true"><button disabled>…</button><button disabled>…</button></div></div>;
  const juste = choix === q.ok[0];
  const jouer = r => { if (choix != null) return; setChoix(r); noter(q.id, r === q.ok[0]); annoncer((r === q.ok[0] ? 'Bien vu. ' : 'Raté. ') + q.x); };
  return <div className="jour"><Visuel v={q.v} revele={choix != null} /><p>Je suis en bleu. {q.q}</p>
    <div className="choix">{q.ordre.map(r => <button type="button" key={r} aria-disabled={choix != null || undefined} className={choix == null ? '' : r === q.ok[0] ? 'ok' : r === choix ? 'ko' : ''} onClick={() => jouer(r)}>{q.a[r]}</button>)}</div>
    {choix != null && <p className={juste ? 'bonne' : 'mauvaise'}>{juste ? 'Bien vu. ' : 'Raté. '}{q.x}</p>}</div>;
}
