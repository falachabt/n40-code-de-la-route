'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { jourDe, plusJours } from '../lib/etat.js';
import Ico from './Ico.jsx';
import Tiroir from './Tiroir.jsx';
/* Un calendrier à nous, à la place de celui du navigateur. valeur : AAAA-MM-JJ, ou vide. Les jours passés ne se choisissent pas. */
const date = s => new Date(s + 'T12:00'), dire = (d, o) => d.toLocaleDateString('fr-FR', o), long = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
function Mois({ valeur, choisir }) {
  const auj = jourDe(), [vise, setVise] = useState(valeur && valeur >= auj ? valeur : auj), grille = useRef(null), clavier = useRef(false), d = date(vise), an = d.getFullYear(), m = d.getMonth(), n = new Date(an, m + 1, 0).getDate(), vide = (new Date(an, m, 1).getDay() + 6) % 7;
  useEffect(() => { if (clavier.current) { clavier.current = false; grille.current.querySelector('[tabindex="0"]')?.focus(); } }, [vise]);
  const aller = s => setVise(s < auj ? auj : s), mois = k => aller(jourDe(new Date(an, m + k, 1, 12)));
  const touche = ev => { const p = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key]; if (!p) return; ev.preventDefault(); clavier.current = true; aller(jourDe(plusJours(p, d))); };
  return <div className="calendrier-mois"><div className="mois"><button type="button" onClick={() => mois(-1)} disabled={jourDe(new Date(an, m, 1, 12)) <= auj} aria-label="Mois précédent"><Ico n="chevron" /></button><b aria-live="polite">{dire(d, { month: 'long', year: 'numeric' })}</b><button type="button" onClick={() => mois(1)} aria-label="Mois suivant"><Ico n="chevron" /></button></div>
    <div className="jours" ref={grille} onKeyDown={touche}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => <i key={i} aria-hidden="true">{x}</i>)}
      {Array.from({ length: n }, (_, i) => { const s = jourDe(new Date(an, m, i + 1, 12)); return <button key={s} type="button" style={i ? undefined : { gridColumnStart: vide + 1 }} disabled={s < auj} tabIndex={s === vise ? 0 : -1} data-focus={s === vise || undefined} aria-pressed={s === valeur} aria-current={s === auj ? 'date' : undefined} aria-label={dire(date(s), long)} onClick={() => choisir(s)}>{i + 1}</button>; })}</div></div>;
}
export default function ChoixDate({ titre, valeur, onChange }) {
  const [ouvert, setOuvert] = useState(false), nom = useId();
  return <div className="choix"><b id={nom + 't'}>{titre}</b><button type="button" className="choix-bouton" aria-haspopup="dialog" aria-labelledby={`${nom}t ${nom}v`} onClick={() => setOuvert(true)}><span id={nom + 'v'}>{valeur ? dire(date(valeur), { weekday: 'long', day: 'numeric', month: 'long' }) : 'Pas encore choisie'}</span><Ico n="calendrier" className="droit" /></button>
    {ouvert && <Tiroir titre={titre} className="liste" fermer={() => setOuvert(false)}>{fermer => <><Mois valeur={valeur} choisir={s => { onChange(s); fermer(); }} />{valeur && <button type="button" className="lien" onClick={() => { onChange(''); fermer(); }}>Retirer la date</button>}</>}</Tiroir>}</div>;
}
