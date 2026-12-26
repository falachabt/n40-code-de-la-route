'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ETAPES, LECONS } from '../moteur/data/cours.js';
import { defi, passage, regle } from '../moteur/js/defis.js';
import * as E from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { conclure } from '../lib/series.js';
import { attendues, lire, morceaux, taire } from '../lib/voix.js';
import { annoncer, typo } from '../lib/textes.js';
import Gras from './Gras.jsx';
import Ico from './Ico.jsx';
import Insigne from './Insigne.jsx';
import Visuel, { precharger } from './Visuel.jsx';
import BoutonVoix from './BoutonVoix.jsx';
import PlusDeDetails from '../details/PlusDeDetails.jsx';

const SEC = 20;                                          // secondes par question à l'examen
export default function Lecteur() {
  const { pret } = useEtat(), B = useBanque(), r = useRouter(), [serie, setSerie] = useState(null), fini = useRef(false);
  useEffect(() => {
    if (!pret || !B || serie) return; const s = E.serieGardee();
    if (!s || s.i >= s.ids.length || s.ids.some(id => !B.question(id))) { r.replace('/route'); return; }
    s.rep ??= {}; setRang(s.i); setSerie(s);
  }, [pret, B, r, serie]);
  const [lu, setLu] = useState(-1), [rang, setRang] = useState(0);              // fixe pendant la correction, alors que serie.i est déjà sur la suivante
  const terminer = useCallback(() => { if (fini.current) return; fini.current = true; taire(); conclure(B, { ...serie, duree: Date.now() - serie.t0 }); r.replace('/resultat'); }, [B, serie, r]);
  const avancer = useCallback(() => { if (serie.i >= serie.ids.length) terminer(); else { setRang(serie.i); scrollTo(0, 0); } }, [serie, terminer]);
  if (!serie || !B) return <p className="charge">La route se prépare…</p>;
  // Sans faute d'une ville : la règle au départ, puis un arrêt à chaque thème bouclé.
  const annonce = !serie.plus?.paliers || serie.rep[serie.ids[rang]] || lu === rang ? null : rang === 0 ? { titre: serie.titre, texte: regle(defi(serie.plus.id)), bouton: 'Partir' } : (p => p && { ...p, bouton: 'Continuer' })(passage(serie.plus, rang));
  const sortir = () => { taire(); E.garderSerie(serie); r.push(serie.retour ?? '/route'); };
  if (annonce) return <Annonce {...annonce} score={rang} partir={() => setLu(rang)} sortir={sortir} />;
  return <Question key={serie.ids[rang]} B={B} serie={serie} rang={rang} avancer={avancer} terminer={terminer} sortir={sortir} />;
}

export function Annonce({ insigne = 'faute', titre, texte, bouton, score = 0, partir, sortir }) {
  const b = useRef(null); useEffect(() => { b.current.focus({ preventScroll: true }); scrollTo(0, 0); }, []);
  return <><div className="barre"><button type="button" onClick={sortir} aria-label="Quitter"><Ico n="fermer" /></button></div><div className="invitation annonce">{score > 0 && <p className="note"><strong>{score}</strong><span>bonnes réponses de suite</span></p>}{!score && <Insigne n={insigne} />}<h1>{titre}</h1><p className="intro">{typo(texte)}</p><button type="button" className="pan large" ref={b} onClick={partir}>{bouton} <Ico n="fleche" /></button></div></>;
}

function Question({ B, serie, rang, avancer, terminer, sortir }) {
  const P = serie.plus?.paliers, ip = P ? P.findLastIndex(p => p.i <= rang) : 0, debut = P ? P[ip].i : 0, N = serie.ids.length, NT = (P?.[ip + 1]?.i ?? N) - debut, ou = rang - debut, exam = serie.mode === 'examen', temps = exam && serie.plus?.chrono !== 0, q = useMemo(() => B.question(serie.ids[rang]), [B, serie, rang]), ordre = useMemo(() => B.ordreReponses(q, serie.graine), [B, q, serie]);
  const [choix, setChoix] = useState([]), [rendu, setRendu] = useState(null), [ecoute, setEcoute] = useState(() => E.etat.reg.son), [bloquee, setBloquee] = useState(false), voix = useEtat().etat.reg.son, reste = useRef(null), jauge = useRef(null), enonce = useRef(null), correction = useRef(null), suite = useRef(null), clos = useRef(false), choisi = useRef([]);
  choisi.current = choix;
  const valider = useCallback(() => {
    if (clos.current) return; clos.current = true; const c = choisi.current, juste = c.length === q.ok.length && q.ok.every(x => c.includes(x));
    serie.rep[q.id] = [[...c], juste ? 1 : 0]; serie.i = rang + 1; E.garderSerie(serie); E.noter(q.id, juste); taire();
    if (exam) return avancer(); setRendu({ juste }); annoncer((juste ? 'Bonne réponse. ' : 'Mauvaise réponse. ') + q.x);
  }, [q, serie, rang, exam, avancer]);
  useEffect(() => { enonce.current.focus({ preventScroll: true }); for (const id of serie.ids.slice(rang + 1, rang + 4)) precharger(B.question(id)?.v); }, [B, serie, rang]);
  // La voix, tant qu'elle est allumée, lit chaque question dès son affichage. « ecoute » : la lecture est en cours, le temps n'a pas commencé.
  useEffect(() => {
    if (!voix || clos.current) { setEcoute(false); return; }
    setEcoute(true); setBloquee(false); lire(morceaux(q, ordre), { fin: () => { setEcoute(false); setBloquee(false); }, bloque: () => setBloquee(true) }); return taire;
  }, [voix, q, ordre]);
  // À l'examen, les 20 secondes partent à la fin de la lecture, comme le jour J. Sans la voix, elles partent tout de suite.
  useEffect(() => {
    if (!temps || ecoute) return; const depart = performance.now();
    const f = () => { const r = SEC - (performance.now() - depart) / 1000, j = jauge.current; if (j) { j.firstChild.style.transform = `scaleX(${Math.max(0, r / SEC)})`; j.classList.toggle('court', r < 5); reste.current.textContent = Math.max(0, Math.ceil(r)) + ' s'; } if (r <= 0) { clearInterval(h); valider(); } }, h = setInterval(f, 100); f();
    return () => clearInterval(h);
  }, [temps, ecoute, valider]);
  useEffect(() => {
    if (!rendu) return; suite.current?.focus({ preventScroll: true });
    const c = correction.current.getBoundingClientRect(), pied = suite.current.getBoundingClientRect(); if (c.bottom > pied.top) scrollBy({ top: Math.min(c.bottom - pied.top + 14, c.top - 76), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [rendu]);
  const cocher = x => { if (rendu || clos.current) return; setChoix(c => c.includes(x) ? c.filter(y => y !== x) : q.ok.length === 1 ? [x] : [...c, x]); };
  const stop = serie.mode === 'mort' && rendu && !rendu.juste, apres = () => stop ? terminer() : avancer();
  /* A à D ou 1 à 4 : cocher. Entrée : valider, puis, à la pression suivante, continuer. Sans preventDefault, la même pression appuyait aussi sur « Question suivante »,
     qui vient de recevoir le focus, et la correction passait sans qu'on la voie. Une touche tenue ne compte qu'une fois. */
  useEffect(() => {
    const touche = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, dialog')) return;
      if (e.key === 'Enter') {
        if (e.repeat) return e.preventDefault();
        if (e.target.matches?.('a, summary, button:not([aria-pressed="true"])') || !e.target.closest?.('.reponses') && e.target.matches?.('button')) return;          // un bouton garde son action ; sur une réponse déjà cochée, Entrée valide
        e.preventDefault(); if (rendu) apres(); else if (choisi.current.length) valider(); return;
      }
      const n = e.repeat || e.key.length !== 1 ? -1 : Math.max('abcd'.indexOf(e.key.toLowerCase()), '1234'.indexOf(e.key)); if (n >= 0 && n < ordre.length) cocher(ordre[n]);
    };
    addEventListener('keydown', touche); return () => removeEventListener('keydown', touche);
  });
  const le = LECONS.find(l => l.id === q.le) ?? ETAPES[0].lecons[0];
  return <>
    <div className="barre"><button type="button" onClick={sortir} aria-label="Quitter et garder ma place"><Ico n="fermer" /></button><div className="avance" role="progressbar" aria-label="Avancement" aria-valuemin={0} aria-valuemax={NT} aria-valuenow={ou}><i style={{ width: `${100 * (ou + (rendu ? 1 : 0)) / NT}%` }} /></div><span className="num">{N > 90 && !P ? rang + 1 : `${ou + 1} / ${NT}`}</span><BoutonVoix /></div>
    <h1 className="sr">{serie.titre}</h1>
    {temps && <div className={'compte' + (ecoute ? ' ecoute' : '')}><div className="chrono" ref={jauge}><i /></div>{ecoute ? <span key="e">{bloquee ? 'Touche l’écran pour la voix' : 'Écoute, le temps attend'}</span> : <span key="s" ref={reste} aria-hidden="true" />}</div>}
    <div className="question"><Visuel v={q.v} enonce={q.q} revele={!!rendu} />
      <div><p className="enonce" id="s-q" ref={enonce} tabIndex={-1}>{typo(q.q)}<small>{attendues(q.ok.length)}</small></p>
        <div className="reponses" role="group" aria-labelledby="s-q">{ordre.map((x, k) => { const bon = q.ok.includes(x), mis = choix.includes(x); return <button key={x} type="button" aria-pressed={mis} disabled={!!rendu} className={!rendu ? '' : bon ? 'ok' : mis ? 'ko' : ''} onClick={() => cocher(x)}><b>{'ABCD'[k]}</b><span>{typo(q.a[x])}</span>{rendu && (bon || mis) && <em>{bon ? 'Bonne' : 'Fausse'}</em>}</button>; })}</div>
        {rendu && <div className={'correction' + (rendu.juste ? '' : ' faux')} ref={correction}><h2>{rendu.juste ? 'Bonne réponse' : 'Ce n’est pas ça'}</h2><p><Gras carte={q.id}>{q.x}</Gras></p><PlusDeDetails q={q} /><small>{q.ref}. Leçon : {le.titre}.</small></div>}
        <div className="action-fixe">{rendu ? <button className="pan large" type="button" ref={suite} onClick={apres}>{stop || rang + 1 >= N ? 'Voir mon résultat' : 'Question suivante'} <Ico n="fleche" /></button> : <button className="pan large" type="button" disabled={!choix.length} onClick={valider}>Valider</button>}</div>
      </div></div>
  </>;
}
