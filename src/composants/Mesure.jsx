'use client';
import { useState } from 'react';
import { ETAPES } from '../moteur/data/cours.js';
import * as E from '../lib/etat.js';
import { dispo, NOMBRES, nomAuto } from '../lib/mesure.js';
import { pl } from '../lib/textes.js';
import Ico from './Ico.jsx';
import { useLancer } from './Lancer.jsx';
/* Créer ou reprendre un examen sur mesure. Le même écran sert aux deux. */
export default function Mesure({ B, m, fermer }) {
  const [t, setT] = useState(m ? [...m.t] : []), [nb, setNb] = useState(m?.nb ?? 20), [c, setC] = useState(m ? !!m.c : true), [n, setN] = useState(m?.n ?? ''), [sur, setSur] = useState(false), L = useLancer();
  const tous = ETAPES.length, stock = dispo(B, t), possible = NOMBRES.filter(x => x <= stock), vrai = possible.includes(nb) ? nb : possible.at(-1) ?? 0, auto = nomAuto(ETAPES.map(e => e.id).filter(x => t.includes(x)), tous);
  const cocher = x => setT(T => T.includes(x) ? T.filter(y => y !== x) : [...T, x]);
  const partir = ev => { ev.preventDefault(); if (!vrai) return; const id = m?.id ?? E.nouvelId(), o = { n: n.trim() || auto, t: ETAPES.map(e => e.id).filter(x => t.includes(x)).join(''), nb: vrai, c: c ? 1 : 0 }; E.garderMesure(id, o); L.lancer('mesure', { id }); };
  return <form className="mesure" onSubmit={partir}>
    <div className="tete-liste"><b>Tes thèmes</b><button type="button" className="lien" onClick={() => setT(t.length === tous ? [] : ETAPES.map(e => e.id))}>{t.length === tous ? 'Tout enlever' : 'Tout choisir'}</button></div>
    <fieldset aria-label="Tes thèmes">
      <div className="liste-g">{ETAPES.map(e => <label key={e.id} className="coche-ligne"><input type="checkbox" checked={t.includes(e.id)} onChange={() => cocher(e.id)} /><i aria-hidden="true"><Ico n="coche" /></i><span>{e.titre}</span><small>{B.deTheme(e.id).length}<span className="sr"> questions</span></small></label>)}</div></fieldset>
    <fieldset><legend>Combien de questions ?</legend><div className="rang">{NOMBRES.map(x => <button key={x} type="button" className="puce" aria-pressed={vrai === x} disabled={x > stock && stock > 0} onClick={() => setNb(x)}>{x}</button>)}</div>{t.length > 0 && stock < 40 && <p className="petit doux">{pl(stock, 'question disponible', 'questions disponibles')} : ajoute un thème pour aller jusqu’à 40.</p>}</fieldset>
    <label className="inter" htmlFor="m-chrono"><span>20 secondes par question<small>Coupé, tu prends ton temps.</small></span><input type="checkbox" id="m-chrono" checked={c} onChange={ev => setC(ev.target.checked)} /></label>
    <div><label htmlFor="m-nom">Son nom</label><input type="text" id="m-nom" value={n} maxLength={40} placeholder={auto || 'Mon examen'} autoComplete="off" onChange={ev => setN(ev.target.value)} /><p className="petit doux">Un entraînement : il ne compte pas dans tes examens blancs.</p></div>
    {m && (sur ? <div className="bandeau"><p>Supprimer cet examen ? Tes réponses restent dans ta progression.</p><div className="rang"><button type="button" className="pan rouge" onClick={() => { E.garderMesure(m.id, { sup: 1 }); fermer(); }}>Supprimer</button><button type="button" className="pan blanc" onClick={() => setSur(false)}>Annuler</button></div></div> : <button type="button" className="lien" onClick={() => setSur(true)}>Supprimer cet examen</button>)}
    <div className="pied-feuille"><button className="pan large" disabled={!vrai || L.occupe}>{L.panne ? 'Pas de réseau. Réessayer' : t.length ? `Commencer, ${vrai} questions` : 'Choisis au moins un thème'}</button></div></form>;
}
