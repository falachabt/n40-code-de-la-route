'use client';
import { useEffect, useRef, useState } from 'react';
import SCENES from '../moteur/data/scenes.js';
import { voyant, schema } from '../moteur/js/figures.js';
import version from '../moteur/version.json';
import BLENDER from '../lib/blender.json';
import Ico from './Ico.jsx';
import Panneau from './Panneau.jsx';
import Plan, { planPossible } from './Plan.jsx';

/* Sans 3D dans le navigateur, inutile de la télécharger : on dessine le carrefour à plat. */
let gere; const gere3d = () => { if (gere === undefined) { try { const c = document.createElement('canvas'), g = c.getContext('webgl2') ?? c.getContext('webgl'); gere = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { gere = false; } } return gere; };

/* La 3D (three.js, scènes, textures de panneaux) n'arrive que dans le navigateur, à la première scène affichée. */
let moteur;
const charger3d = () => moteur ??= Promise.all([import('../moteur/js/vue3d.js'), fetch(`/panneaux.json?v=${version.panneaux}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })])
  .then(([m, p]) => { m.donnerPanneaux(p); return m; }, e => { moteur = null; throw e; });

/* Images Blender (scripts/blender.mjs) : celles qui existent remplacent la 3D au volant. Les autres scènes gardent la 3D. */
const IMAGES = BLENDER.images;
export const deCarte = (lecon, titre) => BLENDER.cartes?.[`${lecon}|${titre}`];
const adresse = (x, f = x.i) => `/blender/images/${f}?v=${x.v}`;
/* Moteur Blender des carrefours, chargé au premier carrefour affiché. Il décline une scène qu'il ne sait pas montrer ; un appareil sans WebGL 2, un fichier manquant ou un téléphone trop lent reviennent à la 3D dessinée. */
let carrefours, lent = !BLENDER.moteur;
const chargerCarrefours = () => carrefours ??= import('../blender/carrefour.js').then(m => { m.situer(`/blender/moteur/${BLENDER.moteur}/`); return m; }, e => { carrefours = null; throw e; });
const auBlender = spec => !lent && spec?.r === 'x' && spec.ordre && !navigator.connection?.saveData;
const PATIENCE = 4000;                                  // au-delà, la question s'affiche en 3D dessinée ; le décor finit d'arriver pour la suivante
async function monterScene(boite, spec, encore) {
  if (auBlender(spec)) try {
    const m = await chargerCarrefours(); if (!encore()) return;
    if (m.gere(spec)) {
      let h; const p = m.monter(boite, spec, { surLent: () => { lent = true; } }), attente = new Promise((_, non) => { h = setTimeout(() => non('tard'), PATIENCE); });
      try { await Promise.race([p.pret, attente]); return Object.assign(p, { blender: true }); } catch (e) { p.pret.catch(() => { }); p.detruire(); if (!encore()) return; boite.replaceChildren(); boite.classList.remove('prete'); if (e !== 'tard') throw e; } finally { clearTimeout(h); }
    }
  } catch { lent = true; }
  if (!encore()) return; const m = await charger3d(); if (!encore()) return; const p = m.monter(boite, spec); await p.pret; return p;
}

/* Prépare les questions qui suivent : leur image, ou le décor des carrefours (une seule fois). */
let chauffe;
export function precharger(v) {
  const x = typeof v === 'string' && v.startsWith('s:') && IMAGES[v.slice(2)]; if (x) new Image().src = adresse(x);
  const d = typeof v === 'string' && v.startsWith('f:') && BLENDER.dessins?.[v.slice(2)]; if (d) new Image().src = `/blender/dessins/${d.i}?v=${d.v}`;
  const spec = typeof v === 'object' ? v : v?.startsWith('s:') && SCENES[v.slice(2)]; if (chauffe || !spec || !auBlender(spec)) return;
  chauffe = chargerCarrefours().then(m => { if (!m.gere(spec)) { chauffe = null; return; } const p = m.monter(document.createElement('div'), spec, { vivant: false }); return p.pret.finally(() => p.detruire()); }).catch(() => { });
}

/* Image d'une question ou d'une carte : 's:' scène 3D, 'p:' panneaux, 'v:' voyant, 'f:' schéma, ou une scène déjà décrite. */
export default function Visuel({ v, enonce, revele = false, decrire = false, complet = false }) {
  const type = typeof v === 'object' ? 's' : v[0], code = typeof v === 'object' ? v : v.slice(2);
  if (type === 's') return typeof code !== 'object' && IMAGES[code] ? <Photo key={code} x={IMAGES[code]} spec={SCENES[code]} revele={revele} /> : <Scene spec={typeof code === 'object' ? code : SCENES[code]} revele={revele} />;
  if (type === 'p') { const L = code.split(' '); return <div className="visuel"><div className={`panneaux n${L.length}`}>{L.map(c => <i key={c}><Panneau code={c} decrire={decrire || revele} presse /></i>)}</div></div>; }
  if (type === 'f' && BLENDER.dessins?.[code] && (complet || revele || !BLENDER.dessins[code].attend?.includes(enonce))) return <Dessin key={code} x={BLENDER.dessins[code]} code={code} complet={complet || revele} />;
  return <div className="visuel"><div className={'schema' + (type === 'v' ? ' voyant' : '')} dangerouslySetInnerHTML={{ __html: type === 'v' ? voyant(code) : schema(code, complet || revele) }} /></div>;
}

/* Un objet montré seul. Après la réponse, l'image juste remplace l'autre si elle existe. */
function Dessin({ x, code, complet }) {
  const [panne, setPanne] = useState(false), f = (complet && x.apres) || x.i;
  if (panne) return <div className="visuel"><div className="schema" dangerouslySetInnerHTML={{ __html: schema(x.s ?? code.replace(/-avant$/, ''), complet) }} /></div>;
  return <div className="visuel"><img className="dessin" src={`/blender/dessins/${f}?v=${x.v}`} width="1152" height="720" alt={complet && x.apres ? x.altApres ?? 'Appuie-tête à la bonne hauteur' : x.alt} decoding="async" onError={() => setPanne(true)} /></div>;
}

/* Plein écran, commun à l'image et à la 3D. */
function useGrand(cadre) {
  const [grand, setGrand] = useState(false);
  useEffect(() => {
    if (!grand) return; const touche = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setGrand(false); } };
    document.documentElement.classList.add('fige'); addEventListener('keydown', touche, true); cadre.current.querySelector('.outils button')?.focus();
    return () => { document.documentElement.classList.remove('fige'); removeEventListener('keydown', touche, true); };
  }, [grand, cadre]);
  return [grand, <Outil key="grand" nom={grand ? 'Réduire' : 'Agrandir'} n={grand ? 'fermer' : 'grand'} clic={() => setGrand(g => !g)} />];
}

/* La 3D ne vient qu'à la demande : pour jouer l'ordre de passage, pour la vue d'en haut si elle n'a pas son image, ou si l'image ne s'affiche pas. */
function Photo({ x, spec, revele }) {
  const cadre = useRef(null), img = useRef(null), [panne, setPanne] = useState(false), [haut, setHaut] = useState(false), [prete, setPrete] = useState(false), [grand, bouton] = useGrand(cadre);
  useEffect(() => { if (img.current?.complete && img.current.naturalWidth) setPrete(true); }, []);
  if (panne || (revele && spec.ordre)) return <Scene spec={spec} revele={revele} />;
  if (haut && !x.h) return <Scene spec={spec} revele={revele} retour={() => setHaut(false)} />;
  return <div className={'visuel' + (!haut && (spec.cam ?? 'pov') === 'pov' ? ' bas' : '') + (grand ? ' grand' : '')} ref={cadre}>
    <div className={'scene photo' + (prete ? ' prete' : '')}><img ref={img} src={adresse(x, haut ? x.h : x.i)} width="1280" height="800" alt={DESSUS[+haut]} decoding="async" onLoad={() => setPrete(true)} onError={() => setPanne(true)} /></div>
    <div className="outils">{bouton}{revele && spec.r && (spec.cam ?? 'pov') === 'pov' && <Outil nom={haut ? 'Revenir au volant' : 'Voir d’en haut'} n="haut" tourne={haut} clic={() => setHaut(h => !h)} />}</div>
  </div>;
}
const DESSUS = ['La situation, vue du volant', 'La même situation, vue d’en haut'];

function Scene({ spec, revele, retour }) {
  const boite = useRef(null), pilote = useRef(null), cadre = useRef(null), [etat, setEtat] = useState('charge'), [grand, bouton] = useGrand(cadre), [vue, setVue] = useState(spec.cam ?? 'pov'), [essai, setEssai] = useState(0), [proche, setProche] = useState(false);
  useEffect(() => {                                      // la 3D ne se charge qu'à l'approche de l'écran, une fois la page affichée
    let t; const o = new IntersectionObserver(e => { if (!e.at(-1).isIntersecting) return; o.disconnect(); t = setTimeout(() => setProche(true), document.readyState === 'complete' ? 0 : 300); }, { rootMargin: '300px' }); o.observe(cadre.current);
    return () => { o.disconnect(); clearTimeout(t); };
  }, []);
  useEffect(() => {
    if (!proche) return; if (planPossible(spec) && !gere3d()) return setEtat('plan'); let la = true, p; setEtat('charge'); setVue(spec.cam ?? 'pov');
    monterScene(boite.current, spec, () => la).then(q => { if (!q) return; if (!la) return q.detruire(); p = pilote.current = q; setEtat('prete'); if (retour) setVue(p.vue()); }).catch(() => la && setEtat('panne'));
    return () => { la = false; p?.detruire(); pilote.current = null; };
  }, [spec, essai, proche]);
  useEffect(() => {                                      // après la réponse : l'ordre de passage se joue
    if (!revele || etat !== 'prete' || !spec.ordre || !pilote.current) return; pilote.current.rejouer(); setVue('drone');
  }, [revele, etat, spec]);
  return <div className={'visuel' + (etat === 'prete' && vue === 'pov' && pilote.current?.blender ? ' bas' : '') + (grand ? ' grand' : '')} ref={cadre}>
    <div className="scene" ref={boite} />
    {etat === 'charge' && <div className="attente3d" aria-hidden="true"><i /></div>}
    {(etat === 'plan' || (etat === 'panne' && planPossible(spec))) && <div className="attente3d plein"><Plan spec={spec} /></div>}
    {etat === 'panne' && !planPossible(spec) && <div className="attente3d"><p>La scène 3D n’a pas pu se charger.</p><button type="button" className="pan blanc" onClick={() => setEssai(n => n + 1)}>Réessayer</button></div>}
    <div className="outils">
      {bouton}
      {retour ? <Outil nom="Revenir au volant" n="haut" tourne clic={retour} /> : revele && etat === 'prete' && spec.r && (spec.cam ?? 'pov') === 'pov' && <Outil nom={vue === 'pov' ? 'Voir d’en haut' : 'Revenir au volant'} n="haut" tourne={vue !== 'pov'} clic={() => setVue(pilote.current.vue())} />}
      {revele && etat === 'prete' && spec.ordre && <Outil nom="Revoir le passage" n="rejouer" clic={() => { pilote.current.rejouer(); setVue('drone'); }} />}
    </div>
  </div>;
}
const Outil = ({ nom, n, clic, tourne }) => <button type="button" title={nom} aria-label={nom} onClick={clic} className={tourne ? 'tourne' : undefined}><Ico n={n} /></button>;
