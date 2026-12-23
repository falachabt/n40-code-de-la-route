'use client';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import CATALOGUE, { FAMILLES } from '../moteur/data/catalogue.js';
import { sansAccent, pl, typo } from '../lib/textes.js';
import { lienPanneau } from '../lib/adresses.js';
import Ico from './Ico.jsx';
import Panneau from './Panneau.jsx';
import Lancer from './Lancer.jsx';

const INDEX = CATALOGUE.map(c => ({ c, t: sansAccent(`${c[2]} ${c[3]} ${c[0]} ${FAMILLES[c[1]][0]} ${/B(22a|40|9b)|A21|C11[34]|C24/.test(c[0]) ? 'velo' : ''} ${c[1] === 'temporaire' ? 'chantier travaux jaune' : ''}`) }));
const NOMBRE = Object.fromEntries(Object.keys(FAMILLES).map(f => [f, CATALOGUE.filter(c => c[1] === f).length]));

export default function Panneaux() {
  const [fam, setFam] = useState(''), [mot, setMot] = useState(''), cle = useDeferredValue(sansAccent(mot.trim())), [fiche, setFiche] = useState(null), filtres = useRef(null), barre = useRef(null), haut = useRef(null);
  const L = useMemo(() => INDEX.filter(({ c, t }) => (!fam || c[1] === fam) && (!cle || t.includes(cle))).map(x => x.c), [fam, cle]);
  const groupes = Object.keys(FAMILLES).map(f => [f, L.filter(c => c[1] === f)]).filter(g => g[1].length);
  const choisir = f => { setFam(f); remonter(); };
  // Un nouveau filtre ramène au début de la liste, sans perdre la barre de vue.
  const remonter = () => { const y = haut.current.getBoundingClientRect().top + scrollY - document.getElementById('tete').offsetHeight; if (scrollY > y) scrollTo({ top: y }); };
  useEffect(() => { const F = filtres.current, b = F.querySelector('[aria-pressed=true]'); F.scrollTo({ left: b.offsetLeft - (F.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }, [fam]);
  return <div className="page panneaux-page">
    <div className="titre"><h1>Tous les panneaux</h1><span className="compte">{L.length === CATALOGUE.length ? CATALOGUE.length : pl(L.length, 'trouvé')}</span></div>
    <div ref={haut} />
    <div className="collant" ref={barre}>
      <div className="recherche"><label className="sr" htmlFor="p-mot">Chercher un panneau</label><Ico n="cherche" /><input type="search" id="p-mot" value={mot} onChange={ev => { setMot(ev.target.value); remonter(); }} placeholder="vélo, zone, virage…" autoComplete="off" enterKeyHint="search" /><Lancer type="panneaux" args={{ codes: L.map(c => c[0]) }} disabled={L.length < 4} className="pan" aria-label="M’interroger sur 10 panneaux">Quiz</Lancer></div>
      <div className="filtres" ref={filtres} role="group" aria-label="Familles">{[['', 'Tous'], ...Object.entries(FAMILLES).map(([k, v]) => [k, v[0]])].map(([k, n]) => <button key={k} className="puce" type="button" aria-pressed={fam === k} onClick={() => choisir(k)}>{n}{k && <small>{NOMBRE[k]}</small>}</button>)}</div>
    </div>
    {groupes.map(([f, P]) => <section key={f} className="famille"><h2>{FAMILLES[f][0]}</h2><p className="petit doux">{typo(FAMILLES[f][1])}</p>
      <ul className="grille">{P.map(c => <li key={c[0]}><a href={lienPanneau(c[0])} onClick={ev => { if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return; ev.preventDefault(); setFiche(c); }}><i><Panneau code={c[0]} deco /></i><span>{typo(c[2])}</span></a></li>)}</ul></section>)}
    {!L.length && <p className="rien">Aucun panneau trouvé. Essaie un autre mot, ou enlève le filtre.</p>}
    <Fiche c={fiche} liste={L} aller={setFiche} />
  </div>;
}

function Fiche({ c, liste, aller }) {
  const d = useRef(null);
  useEffect(() => { if (c && !d.current.open) d.current.showModal(); if (!c && d.current.open) d.current.close(); }, [c]);
  const i = c ? liste.indexOf(c) : -1, va = n => liste[i + n] && aller(liste[i + n]);
  return <dialog ref={d} onClose={() => aller(null)} onClick={ev => { if (ev.target === d.current) aller(null); }} onKeyDown={ev => { if (ev.key === 'ArrowRight') va(1); if (ev.key === 'ArrowLeft') va(-1); }} aria-labelledby="fiche-nom">
    {c && <><div className="panneaux n1"><i><Panneau code={c[0]} decrire presse /></i></div><h2 id="fiche-nom">{typo(c[2])}</h2><p>{typo(c[3] || FAMILLES[c[1]][1])}</p><p className="petit doux">{FAMILLES[c[1]][0]}. Code officiel : {c[0]}. <a href={lienPanneau(c[0])}>Page du panneau</a></p>
      <div className="fiche-pied"><button className="pan blanc" type="button" disabled={i <= 0} onClick={() => va(-1)} aria-label="Panneau précédent"><Ico n="retour" /></button><button className="pan" type="button" onClick={() => aller(null)}>Fermer</button><button className="pan blanc" type="button" disabled={i < 0 || i >= liste.length - 1} onClick={() => va(1)} aria-label="Panneau suivant"><Ico n="fleche" /></button></div></>}
  </dialog>;
}
