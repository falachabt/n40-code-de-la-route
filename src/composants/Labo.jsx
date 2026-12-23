'use client';
import { useState } from 'react';
import Titre from './Titre.jsx';
const A = { sec: 6.9, pluie: 4.3, neige: 1.6 }, R = { net: 1, fatigue: 1.5, tel: 2 };
const Choix = ({ nom, L, v, poser }) => <fieldset><legend>{nom}</legend><div className="rang">{L.map(([k, n]) => <button key={k} className="puce" type="button" aria-pressed={k === v} onClick={() => poser(k)}>{n}</button>)}</div></fieldset>;
export default function Labo() {
  const [v, setV] = useState(50), [sol, setSol] = useState('sec'), [moi, setMoi] = useState('net');
  const m = v / 3.6, r = Math.round(m * R[moi]), f = Math.round(m * m / 2 / A[sol]), T = r + f, max = Math.max(140, T * 1.08), k = 100 / max, autos = Math.round(T / 4.5);
  return <div className="page"><Titre intro="Change la vitesse, la route et le conducteur. Regarde où la voiture s’arrête.">En combien de mètres je m’arrête ?</Titre>
    <div className="labo"><div className="tout">
      <div className="piste"><div className="r" style={{ width: `${r * k}%` }} /><div className="f" style={{ left: `${r * k}%`, width: `${f * k}%` }} />
        {[25, 50, 100, 200, 300, 400].filter(d => d < max * .92).map(d => <div key={d} className="mur" style={{ left: `${d * k}%` }}><span>{d} m</span></div>)}
        <svg viewBox="0 0 64 34" style={{ left: `max(64px, ${T * k}%)` }} aria-hidden="true"><rect x="2" y="3" width="60" height="28" rx="9" fill="#2f6fd0" /><rect x="16" y="6" width="28" height="22" rx="5" fill="#dfeaf8" /><rect x="22" y="6" width="16" height="22" fill="#2f6fd0" /></svg></div>
      <ul className="legende"><li><b>{r} m</b>pendant la réaction</li><li><b>{f} m</b>pendant le freinage</li><li><b>{T} m</b>au total</li></ul>
      <p className="intro" aria-live="polite">{T > 100 ? 'C’est plus long qu’un terrain de football.' : T > 40 ? `C’est environ ${autos} voitures à la suite.` : `C’est environ ${autos} voitures à la suite. Un enfant qui surgit plus près est en danger.`}</p></div>
      <div><p className="vitesse">{v} <small>km/h</small></p><label htmlFor="b-r" className="sr">Vitesse</label><input type="range" id="b-r" min="30" max="130" step="10" value={v} onChange={ev => setV(+ev.target.value)} /></div>
      <div className="reglages-labo"><Choix nom="Route" L={[['sec', 'Sèche'], ['pluie', 'Mouillée'], ['neige', 'Enneigée']]} v={sol} poser={setSol} /><Choix nom="Conducteur" L={[['net', 'Attentif'], ['fatigue', 'Fatigué'], ['tel', 'Au téléphone']]} v={moi} poser={setMoi} /></div>
      <p className="petit doux tout">Calcul simplifié, calé sur les valeurs de la Sécurité routière pour route sèche. Pour la pluie, la neige et l’inattention, ce sont des ordres de grandeur.</p></div></div>;
}
