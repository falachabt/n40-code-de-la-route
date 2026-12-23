'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ETAPES, KM_TOTAL } from '../moteur/data/cours.js';
import { km } from '../moteur/js/parcours.js';
import * as E from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { estimation, BADGES } from '../lib/avancement.js';
import { pl, annoncer } from '../lib/textes.js';
import { peutParler } from '../lib/voix.js';
import { COMPTES } from '../lib/compte.js';
import Barres from './Barres.jsx';
export default function Progres() {
  const { pret, etat } = useEtat(), B = useBanque(), [voix, setVoix] = useState(false), [raz, setRaz] = useState(false); useEffect(() => setVoix(peutParler()), []);
  if (!pret || !B) return <div className="page"><div className="titre"><h1>Tes progrès</h1></div><p className="charge">On compte tes kilomètres…</p></div>;
  const X = estimation(B), ex = etat.sess.filter(s => s.type === 'examen').slice(-12), reg = etat.reg, tot = Object.keys(etat.jours).reduce((s, j) => s + E.faitLe(j), 0), suite = E.serieJours();
  const T = Object.fromEntries(ETAPES.map(e => { const L = B.deTheme(e.id); return [e.id, [L.filter(q => E.su(q.id)).length, L.length]]; }));
  const reste = reg.examen ? Math.round((new Date(reg.examen + 'T12:00') - E.plusJours(0)) / 864e5) : null;
  const jours = Array.from({ length: 28 }, (_, i) => { const j = E.jourDe(E.plusJours(i - 27)); return { j, n: E.faitLe(j) }; });
  return <div className="page">
    <div className="titre"><h1>{X.vues < 40 ? 'Tes progrès' : X.score >= 37 ? 'Tu es prêt à passer le code' : X.score >= 35 ? 'Tu y es presque' : 'Continue, ça monte'}</h1></div>
    <div className="but"><p><span>Aujourd’hui</span><span>{E.faitLe(E.jourDe())} / {pl(reg.but, 'réponse')}</span></p><i aria-hidden="true"><i style={{ width: `${Math.min(100, 100 * E.faitLe(E.jourDe()) / reg.but)}%` }} /></i></div>
    <div className="chiffres">
      <div><b>{X.vues < 40 ? '?' : `${X.score} / 40`}</b><span>{X.vues < 40 ? `Réponds à ${40 - X.vues} questions de plus pour voir ton score estimé` : 'score estimé d’après tes réponses'}</span></div>
      <div><b>{km(etat)} km</b><span>sur {KM_TOTAL}</span></div><div><b>{suite}</b><span>{suite > 1 ? 'jours' : 'jour'} de suite</span></div><div><b>{tot}</b><span>{tot > 1 ? 'réponses données' : 'réponse donnée'}</span></div>
      {reste != null && reste >= 0 && <div><b>J-{reste}</b><span>avant ton examen</span></div>}
    </div>
    <div className="deux"><section><h2>Questions réussies par thème</h2><Barres T={T} /></section>
      <section><h2>Examens blancs</h2>{ex.length ? <div className="histo" role="img" aria-label={`Notes : ${ex.map(s => s.ok).join(', ')} sur 40`}>{ex.map(s => <i key={s.id} className={s.ok >= 35 ? 'ok' : ''} style={{ height: `${Math.max(16, 100 * s.ok / 40)}%` }}>{s.ok}</i>)}</div> : <p className="intro">Aucun examen passé. <Link href="/examens">Faire le premier</Link></p>}
        <h2 className="suivant">28 derniers jours</h2><div className="calendrier" role="img" aria-label="Activité des 28 derniers jours">{jours.map(({ j, n }, i) => <i key={j} className={`${n >= reg.but ? 'b' : n ? 'a' : ''} ${i === 27 ? 'auj' : ''}`} title={`${j.split('-').reverse().join('/')} : ${pl(n, 'réponse')}`} />)}</div><p className="petit doux">Bleu foncé : objectif du jour atteint.</p></section></div>
    <section><h2>Badges</h2><ul className="badges">{Object.entries(BADGES).map(([k, [s, n]]) => <li key={k} className={etat.badges[k] ? 'a' : ''}><i aria-hidden="true">{s}</i>{n}<span className="sr">{etat.badges[k] ? ', gagné' : ', à gagner'}</span></li>)}</ul></section>
    <section><h2>Réglages</h2><div className="reglages">
      <label htmlFor="g-date">Date de mon examen<input type="date" id="g-date" value={reg.examen} onChange={ev => E.regler({ examen: /^\d{4}-\d\d-\d\d$/.test(ev.target.value) ? ev.target.value : '' })} /></label>
      <label htmlFor="g-but">Objectif par jour<select id="g-but" value={reg.but} onChange={ev => E.regler({ but: +ev.target.value })}>{[10, 20, 40, 80].map(n => <option key={n} value={n}>{n} réponses</option>)}</select></label>
      {voix && <label className="inter" htmlFor="g-son">Lire les questions à voix haute<input type="checkbox" id="g-son" checked={reg.son} onChange={ev => E.regler({ son: ev.target.checked })} /></label>}
      <p className="doux">Ta progression est enregistrée sur cet appareil.{COMPTES && <> <Link href="/compte">La retrouver sur mes autres appareils</Link></>}</p>
      {raz ? <div><p><b>Tout effacer ?</b> Leçons, notes, badges : c’est définitif.</p><div className="rang"><button className="pan" type="button" onClick={() => { E.toutEffacer(); setRaz(false); scrollTo(0, 0); annoncer('Progression effacée'); }}>Oui, effacer</button><button className="pan blanc" type="button" onClick={() => setRaz(false)}>Non, garder</button></div></div> : <button className="lien" type="button" onClick={() => setRaz(true)}>Effacer toute ma progression</button>}
    </div></section></div>;
}
