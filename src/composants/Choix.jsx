'use client';
import { useId, useState } from 'react';
import Ico from './Ico.jsx';
import Tiroir from './Tiroir.jsx';
/* Une liste de choix à nous, à la place du sélecteur du navigateur. De vrais boutons radio : flèches du clavier et lecteurs d'écran marchent tout seuls.
   Un toucher ou Entrée choisit et ferme ; les flèches changent de ligne sans fermer. options : [[valeur, texte], …] */
export default function Choix({ titre, valeur, options, onChange, disabled }) {
  const [ouvert, setOuvert] = useState(false), nom = useId();
  return <div className="choix"><b id={nom + 't'}>{titre}</b><button type="button" className="choix-bouton" aria-haspopup="dialog" aria-labelledby={`${nom}t ${nom}v`} disabled={disabled} onClick={() => setOuvert(true)}><span id={nom + 'v'}>{options.find(o => o[0] === valeur)?.[1]}</span><Ico n="chevron" /></button>
    {ouvert && <Tiroir titre={titre} className="liste" fermer={() => setOuvert(false)}>{fermer => <div role="radiogroup" aria-label={titre}>{options.map(([v, t]) => <label key={v} className="choix-ligne"><input type="radio" name={nom} checked={v === valeur} data-focus={v === valeur || undefined} onChange={() => onChange(v)} onClick={ev => { if (ev.detail) fermer(); }} onKeyDown={ev => { if (ev.key === 'Enter') { ev.preventDefault(); onChange(v); fermer(); } }} /><span>{t}</span><Ico n="coche" /></label>)}</div>}</Tiroir>}</div>;
}
