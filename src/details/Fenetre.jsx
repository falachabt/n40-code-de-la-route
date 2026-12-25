'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import version from '../moteur/version.json';
import Gras from '../composants/Gras.jsx';
import Ico from '../composants/Ico.jsx';
import Panneau from '../composants/Panneau.jsx';
import Image2 from './Image.jsx';

const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let moteur;
const charger = () => moteur ??= Promise.all([import('./film.js'), import('../moteur/js/vue3d.js'), fetch(`/panneaux.json?v=${version.panneaux}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })]).then(([f, v, p]) => { v.donnerPanneaux(p); return f; }, e => { moteur = null; throw e; });
const Trait = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>;

/* L'explication complète d'une notion : une feuille sur téléphone, une fenêtre sur ordinateur. La question reste en place dessous. */
export default function Fenetre({ notion: N, depart, fermer }) {
  const d = useRef(null), corps = useRef(null), geste = useRef(null), tous = Object.keys(N.films ?? {}), cles = tous.includes(depart) ? [depart, ...tous.filter(c => c !== depart)] : tous, [cle, setCle] = useState(cles[0]), [tout, setTout] = useState(cles.length < 6);
  useEffect(() => {
    const e = d.current, H = document.documentElement, deja = H.classList.contains('fige'); e.showModal(); corps.current.scrollTop = 0; H.classList.add('fige');
    const touche = ev => ev.stopPropagation(); e.addEventListener('keydown', touche);    // les raccourcis de la question restent endormis
    return () => { e.removeEventListener('keydown', touche); if (!deja) H.classList.remove('fige'); };
  }, []);
  const partir = () => { const e = d.current; if (!e || e.dataset.sort) return; e.dataset.sort = 1; if (calme()) return fermer(); e.animate(innerWidth < 760 ? { transform: 'translateY(100%)' } : { opacity: 0, transform: 'scale(.97)' }, { duration: 200, easing: 'ease-in', fill: 'forwards' }).onfinish = fermer; };
  const prendre = ev => { if (innerWidth >= 760 || ev.target.closest('button')) return; geste.current = { y: ev.clientY, t: performance.now() }; ev.currentTarget.setPointerCapture(ev.pointerId); };
  const tirer = ev => { const g = geste.current; if (!g) return; g.d = Math.max(0, ev.clientY - g.y); d.current.style.transition = 'none'; d.current.style.transform = g.d ? `translateY(${g.d}px)` : ''; };
  const lacher = () => { const g = geste.current; geste.current = null; if (!g?.d) return; d.current.style.transition = ''; if (g.d > 110 || g.d / (performance.now() - g.t) > .5) partir(); else d.current.style.transform = ''; };
  const F = N.films?.[cle];
  return <dialog className="feuille det" ref={d} aria-labelledby="det-titre" onCancel={ev => { ev.preventDefault(); partir(); }} onClick={ev => { if (ev.target === d.current) partir(); }}>
    <header onPointerDown={prendre} onPointerMove={tirer} onPointerUp={lacher} onPointerCancel={lacher}><i aria-hidden="true" /><h2 id="det-titre">{N.titre}</h2><button type="button" onClick={partir} aria-label="Fermer le détail"><Ico n="fermer" /></button></header>
    <div className="feuille-corps det-corps" ref={corps}>
      <p className="det-resume"><Gras>{N.resume}</Gras></p>
      {cles.length > 1 && <div className="det-choix" role="group" aria-label="Exemples">{(tout ? cles : cles.slice(0, 4)).map(c => <button key={c} type="button" className="puce" aria-pressed={c === cle} onClick={() => setCle(c)}>{N.films[c].nom}</button>)}{!tout && <button type="button" className="puce" onClick={e => { const g = e.currentTarget.parentNode; setTout(true); requestAnimationFrame(() => g.children[4]?.focus()); }}>{cles.length - 4} autres exemples</button>}</div>}
      {F && <Film key={cle} film={F} corps={corps} />}
      <div className="det-suite">
        {N.astuce && <section className="det-astuce"><h3>{N.astuce[0]}</h3><p><Gras>{N.astuce[1]}</Gras></p></section>}
        {N.pieges?.map(([t, x]) => <section key={t}><h3>{t}</h3><p><Gras>{x}</Gras></p></section>)}
        {N.panneaux && <section className="det-panneaux"><h3>{N.panneaux.length > 1 ? 'Les panneaux à connaître' : 'Le panneau à connaître'}</h3><ul>{N.panneaux.map(([c, x]) => <li key={c}><i><Panneau code={c} decrire /></i><p><Gras>{x}</Gras></p></li>)}</ul></section>}
        {N.sanction && <p className="det-sanction"><Gras>{N.sanction}</Gras></p>}
        {N.source && <p className="det-source">{N.source[0]}.{N.source[1] && <> Vérifié sur <a href={N.source[2]} target="_blank" rel="noopener">{N.source[1]}</a>.</>}</p>}
      </div>
    </div>
  </dialog>;
}

/* Les étapes. Tout se lit aussi sans l'animation : les phrases sont là même si la 3D manque. */
function Film({ film, corps }) {
  const E = film.etapes, scene = film.scene, boite = useRef(null), duo = useRef(null), pilote = useRef(null), minuteur = useRef(0), debut = useRef(0), lecture = useRef(false), [k, setK] = useState(0), [etat, setEtat] = useState(scene ? 'charge' : 'image'), [lit, setLit] = useState(false), [essai, setEssai] = useState(0), rang = useRef(0);
  const attendre = useCallback(i => { clearTimeout(minuteur.current); if (!lecture.current) return; minuteur.current = setTimeout(() => { if (!lecture.current) return; if (i + 1 < E.length) aller(i + 1); else { lecture.current = false; setLit(false); } }, Math.max(900, E[i].x.length * 50 - (performance.now() - debut.current))); }, [E]); // eslint-disable-line
  const aller = useCallback((i, o) => { clearTimeout(minuteur.current); rang.current = i; debut.current = performance.now(); setK(i); if (pilote.current) pilote.current.aller(i, o); else attendre(i); }, [attendre]);
  useEffect(() => {
    if (!scene) return; let la = true, f; setEtat('charge');
    charger().then(m => { if (!la) return; f = m.filmer(boite.current, scene, E, { fin: attendre, titre: E.map(e => e.t).join('. ') }); return f.pret.then(ok => { if (!la) return; if (!ok) { f.detruire(); return setEtat('sans'); } pilote.current = f; setEtat('prete'); aller(rang.current, { net: true }); }); }).catch(() => la && setEtat('panne'));
    return () => { la = false; f?.detruire(); pilote.current = null; };
  }, [film, essai]); // eslint-disable-line
  useEffect(() => () => { lecture.current = false; clearTimeout(minuteur.current); }, []);
  const montrer = () => { const c = corps.current, b = duo.current.getBoundingClientRect(), h = c.getBoundingClientRect(); if (b.top < h.top - 4 || b.top > h.top + h.height * .45) c.scrollTo({ top: c.scrollTop + b.top - h.top - 4, behavior: calme() ? 'auto' : 'smooth' }); };
  const main = i => { lecture.current = false; setLit(false); aller(i); montrer(); };
  const jouer = () => { const v = !lecture.current; lecture.current = v; setLit(v); if (!v) return clearTimeout(minuteur.current); montrer(); aller(k === E.length - 1 ? 0 : k); };
  const dernier = k === E.length - 1, images = E.some(e => e.img), image = E[k].img ?? (etat === 'sans' ? E.slice(0, k + 1).findLast(e => e.img)?.img ?? E.find(e => e.img)?.img : null);
  return <div className={'det-duo' + (etat === 'sans' && !images ? ' sans' : '')} ref={duo}>
    <div className="det-ecran">
      {scene ? <div className={'det-scene' + (etat === 'prete' ? ' prete' : '')}><div ref={boite} />{image && <div className="det-dessus" key={k}><Image2 v={image} /></div>}{etat === 'charge' && !image && <div className="attente3d" aria-hidden="true"><i /></div>}{etat === 'panne' && !image && <div className="attente3d"><p>L’animation n’a pas pu se charger. Les étapes se lisent quand même.</p><button type="button" className="pan blanc" onClick={() => setEssai(n => n + 1)}>Réessayer</button></div>}</div>
        : <div className="det-image" key={k}><Image2 v={image} /></div>}
      <div className="det-fil" aria-hidden="true">{E.map((_, i) => <i key={i} className={i < k ? 'fait' : i === k ? 'la' : ''} />)}</div>
    </div>
    <ol className="det-etapes" aria-live="polite">{E.map((e, i) => <li key={i} aria-current={i === k ? 'step' : undefined}><button type="button" onClick={() => main(i)} tabIndex={i === k ? -1 : 0}><b>{i + 1}</b><span><strong><Gras simple>{e.t}</Gras></strong><span><Gras simple>{e.x}</Gras></span></span></button></li>)}</ol>
    <div className="det-barre">
      <button type="button" className="det-rond" onClick={() => main(k - 1)} disabled={!k} aria-label="Étape précédente"><Ico n="retour" /></button>
      <button type="button" className="det-rond" onClick={jouer} aria-label={lit ? 'Mettre en pause' : 'Tout lire à la suite'}><Trait d={lit ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'M8 5l11 7-11 7z'} /></button>
      <button type="button" className={'pan' + (dernier ? ' blanc' : '')} onClick={() => main(dernier ? 0 : k + 1)}>{dernier ? <><Ico n="rejouer" /> Revoir</> : <>Étape suivante <Ico n="fleche" /></>}</button>
    </div>
  </div>;
}
