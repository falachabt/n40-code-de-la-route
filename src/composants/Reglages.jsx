'use client';
import { useState } from 'react';
import * as E from '../lib/etat.js';
import { useEtat } from '../lib/usage.js';
import { annoncer } from '../lib/textes.js';
import { BOITES } from '../lib/conduite.js';
import { choisirBoite } from '../lib/badgesConduite.js';
import Choix from './Choix.jsx';
import ChoixDate from './ChoixDate.jsx';
import ReglageVoix from './ReglageVoix.jsx';
export default function Reglages({ compte }) {
  const { pret, etat } = useEtat(), [raz, setRaz] = useState(false), reg = etat.reg;
  return <section id="reglages"><h2>Réglages</h2><div className="reglages">
    <ReglageVoix />
    <div className="reglage-voix"><label className="inter" htmlFor="g-anim"><span>Animations<small>Éteintes, les scènes montrent directement le résultat.</small></span><input type="checkbox" id="g-anim" checked={!(pret && reg.calme)} onChange={ev => E.regler({ calme: !ev.target.checked })} /></label></div>
    <ChoixDate titre="Date de mon examen" valeur={reg.examen} onChange={examen => E.regler({ examen })} />
    <Choix titre="Objectif par jour" valeur={reg.but} options={[10, 20, 40, 80].map(n => [n, `${n} réponses`])} onChange={but => E.regler({ but })} />
    <Choix titre="Ma boîte de vitesses" valeur={reg.boite ?? ''} options={[...(reg.boite ? [] : [['', 'À choisir']]), ...Object.entries(BOITES).map(([k, [n]]) => [k, n])]} onChange={boite => choisirBoite(boite || undefined)} />
    {raz ? <div><p><b>Tout effacer ?</b> Leçons, notes, badges : c’est définitif{compte ? ', sur tous tes appareils' : ''}.</p><div className="rang"><button className="pan rouge" type="button" onClick={() => { E.toutEffacer(); setRaz(false); annoncer('Progression effacée'); }}>Oui, effacer</button><button className="pan blanc" type="button" onClick={() => setRaz(false)}>Non, garder</button></div></div> : <button className="lien" type="button" onClick={() => setRaz(true)}>Effacer toute ma progression</button>}
  </div></section>;
}
