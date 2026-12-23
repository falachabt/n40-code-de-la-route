'use client';
import { useState } from 'react';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { annoncer } from '../lib/textes.js';
import ReglageVoix from './ReglageVoix.jsx';
export default function Reglages({ compte }) {
  const { pret, etat } = useEtat(), [raz, setRaz] = useState(false), reg = etat.reg;
  return <section id="reglages"><h2>Réglages</h2><div className="reglages">
    <ReglageVoix />
    <div className="reglage-voix"><label className="inter" htmlFor="g-anim"><span>Animations<small>Éteintes, les scènes montrent directement le résultat.</small></span><input type="checkbox" id="g-anim" checked={!(pret && reg.calme)} onChange={ev => E.regler({ calme: !ev.target.checked })} /></label></div>
    <label htmlFor="g-date">Date de mon examen<input type="date" id="g-date" value={reg.examen} onChange={ev => E.regler({ examen: /^\d{4}-\d\d-\d\d$/.test(ev.target.value) ? ev.target.value : '' })} /></label>
    <label htmlFor="g-but">Objectif par jour<select id="g-but" value={reg.but} onChange={ev => E.regler({ but: +ev.target.value })}>{[10, 20, 40, 80].map(n => <option key={n} value={n}>{n} réponses</option>)}</select></label>
    {raz ? <div><p><b>Tout effacer ?</b> Leçons, notes, badges : c’est définitif{compte ? ', sur tous tes appareils' : ''}.</p><div className="rang"><button className="pan rouge" type="button" onClick={() => { E.toutEffacer(); setRaz(false); annoncer('Progression effacée'); }}>Oui, effacer</button><button className="pan blanc" type="button" onClick={() => setRaz(false)}>Non, garder</button></div></div> : <button className="lien" type="button" onClick={() => setRaz(true)}>Effacer toute ma progression</button>}
  </div></section>;
}
