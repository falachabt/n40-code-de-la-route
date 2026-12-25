'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ETAPES, ARRIVEE } from '../moteur/data/cours.js';
import { pas, suivant } from '../moteur/js/parcours.js';
import { etatDe, lienVolant, pasDeRoute } from '../lib/conduite.js';
import { lienLecon } from '../lib/adresses.js';
import { duNom, typo } from '../lib/textes.js';
import { useEtat } from '../lib/usage.js';
import { useLancer } from './Lancer.jsx';
import Ico from './Ico.jsx';

/* La route dessinée : les bornes suivent le texte, et le ruban d'asphalte est tracé d'après leur position réelle.
   Le texte peut donc grandir ou passer à la ligne sans rien chevaucher. */
const L_ROUTE = 44, pente = k => Math.sin(k * .8);
export default function Route({ entiere, montrer }) {
  const { pret, etat } = useEtat(), S = suivant(etat), zone = useRef(null), [trace, setTrace] = useState(null), L = useLancer();
  const boite = etat.reg.boite, rangs = useMemo(() => { let k = 0; return ETAPES.map(e => ({ e, ville: k++, P: pasDeRoute({ lecons: {}, peages: {}, rec: {}, conduite: {}, reg: { boite } }, e).map(p => ({ ...p, k: k++ })) })); }, [boite]);
  const fin = rangs.at(-1).P.at(-1).k + 1;
  // Le chemin déjà fait se replie : on arrive toujours sur sa ville, la dernière borne passée et la prochaine.
  const ici0 = pret && S ? rangs.flatMap(x => x.P).find(p => p.id === S.id)?.k ?? 0 : 0, villeIci = pret && S ? rangs.find(x => x.e.id === S.e.id).ville : 0, replie = pret && !entiere && ici0 > 2;
  const cache = k => replie && k < ici0 - 1 && k !== villeIci, passees = replie ? rangs.flatMap(x => x.P).filter(p => cache(p.k)).length : 0;
  useEffect(() => {
    const z = zone.current, mesurer = () => {
      const Z = z.getBoundingClientRect(), pts = [...z.querySelectorAll('[data-k]')].filter(el => el.offsetHeight).map(el => { const r = el.getBoundingClientRect(); return { x: r.left - Z.left - L_ROUTE / 2 - 16, y: r.top - Z.top + r.height / 2, ici: el.dataset.ici }; });
      if (!pts.length) return; let av = { x: pts[0].x, y: 0 }, d = `M${av.x} 0`; const la = pts.find(p => p.ici);
      const mer = z.querySelector('.plage'); if (mer) pts.push({ x: pts.at(-1).x, y: mer.getBoundingClientRect().top - Z.top + 48 });      // la route finit dans le sable
      for (const p of pts) { const m = (av.y + p.y) / 2; d += `C${av.x} ${m} ${p.x} ${m} ${p.x} ${p.y}`; av = p; }
      setTrace({ d, l: Z.width, h: Z.height, la });
    };
    const o = new ResizeObserver(mesurer); o.observe(z); mesurer(); return () => o.disconnect();
  }, [pret, S?.id, replie]);
  const biais = k => ({ '--s': pente(k).toFixed(3) }), biaisVille = k => ({ '--s': Math.max(pente(k - 1), pente(k), pente(k + 1)).toFixed(3) });   // un nom de ville est haut : la route passe toujours à sa gauche
  return <><div className="ruban" ref={zone}>
    {trace && <svg className="asphalte" width={trace.l} height={trace.h} aria-hidden="true">
      {[['#3c4149', L_ROUTE], ['#fff', 37], ['#3c4149', 33]].map(([c, w]) => <path key={w} d={trace.d} fill="none" stroke={c} strokeWidth={w} />)}
      <path d={trace.d} fill="none" stroke="#fff" strokeWidth="2.6" strokeDasharray="13 11" />
      {trace.la && <g transform={`translate(${trace.la.x} ${trace.la.y})`}><rect x="-11" y="-20" width="22" height="42" rx="8" fill="#0b4ea2" stroke="#fff" strokeWidth="2" /><path d="M-7 9q7 4 14 0l-1-8q-6-2-12 0zM-6 -8h12l1-5q-7-2-14 0z" fill="#d9e6f7" /></g>}
    </svg>}
    {passees > 0 && <button type="button" className="lien passees" onClick={montrer}>Voir {passees > 1 ? `les ${passees} bornes passées` : 'la borne passée'}</button>}
    {rangs.map(({ e, ville, P }) => {
      if (cache(P.at(-1).k)) return null;
      const fait = pasDeRoute(etat, e), n = fait.filter(p => p.type === 'lecon' && p.fait).length, complet = n === e.lecons.length && fait.at(-1).fait;
      return <section key={e.id} aria-labelledby={'ville-' + e.id}>
        <div className="ville" data-k={ville} style={biaisVille(ville)}><span className="eb">{e.ville}</span><div><h2 id={'ville-' + e.id}>{e.titre}</h2><span className={complet ? 'fait' : 'doux'}>{complet ? 'Étape finie' : `${n} / ${e.lecons.length} leçons`}</span></div></div>
        <ul>{P.map((p, i) => {
          if (cache(p.k)) return null;
          const ok = fait[i].fait, ici = pret && S?.id === p.id, note = etat.peages[p.id], c = `borne b-${p.type} ${ok ? 'ok' : ''} ${ici ? 'ici' : ''}`;
          const suite = p.situation ? etatDe(etat.conduite.s?.[p.situation.id]) ?? 'Au volant, si tu veux' : p.defi ? fait[i].suite : p.type === 'lecon' ? (ok ? 'Validée' : ici ? 'Prochaine leçon' : `${p.lecon.cartes.length} cartes et un quiz`) : note != null ? `Meilleur : ${note} %` : p.type === 'halte' ? 'Halte : 10 panneaux' : '15 questions, 80 % pour passer';
          const dedans = <><i aria-hidden="true">{p.situation ? <Ico n="volant" /> : p.type === 'lecon' ? p.id : p.type === 'halte' ? '!' : p.type === 'peage' ? 't' : <Ico n={p.type === 'faute' ? 'defis' : 'examens'} />}</i><span><b>{p.type === 'peage' ? `Péage ${duNom(e.ville)}` : typo(p.titre)}</b><small>{suite}</small></span></>;
          return <li key={p.id} className={replie && p.k === ici0 - 1 ? 'avant' : undefined} data-k={p.k} data-ici={ici || undefined} style={biais(p.k)}>{p.type === 'lecon' || p.situation ? <Link className={c} href={p.situation ? lienVolant(p.situation, '/route') : lienLecon(p.id)}>{dedans}</Link> : <button type="button" className={c} onClick={() => L.lancer(p.type, { id: p.id })}>{dedans}</button>}</li>;
        })}</ul>
      </section>;
    })}
    <div className="ville arrivee" data-k={fin} style={biaisVille(fin)}><span className="eb mer">{ARRIVEE}</span><div><h2>La mer</h2><span className="doux">La N40 est finie, le permis est au bout.</span></div></div>
    <Plage />
  </div></>;
}
/* L'arrivée : la route se perd dans le sable, face à la mer. Les vagues se répètent, donc le dessin tient à toutes les largeurs. */
const Plage = () => <svg className="plage" aria-hidden="true"><defs>
  <pattern id="p-dune" width="120" height="16" patternUnits="userSpaceOnUse" y="26"><path d="M0 16V8Q30-3 60 8T120 8V16z" fill="#f0d79c" /></pattern>
  <pattern id="p-ecume" width="64" height="14" patternUnits="userSpaceOnUse" y="104"><path d="M0 14V7Q16 0 32 7T64 7V14z" fill="#fff" /></pattern>
  <pattern id="p-mer" width="64" height="14" patternUnits="userSpaceOnUse" y="110"><path d="M0 14V7Q16 0 32 7T64 7V14z" fill="#2a74bd" /></pattern>
  <pattern id="p-vagues" width="96" height="22" patternUnits="userSpaceOnUse" y="128"><path d="M10 8q8-6 16 0t16 0M58 18q7-5 14 0t14 0" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" strokeLinecap="round" /></pattern></defs>
  <rect y="26" width="100%" height="16" fill="url(#p-dune)" /><rect y="41.5" width="100%" height="80" fill="#f0d79c" /><rect y="96" width="100%" height="20" fill="#e3c27d" />
  <rect y="104" width="100%" height="14" fill="url(#p-ecume)" /><rect y="110" width="100%" height="14" fill="url(#p-mer)" /><rect y="123.5" width="100%" height="70" fill="#2a74bd" /><rect y="128" width="100%" height="66" fill="url(#p-vagues)" />
  <svg x="100%" overflow="visible"><g transform="translate(-92 0)"><ellipse cx="6" cy="86" rx="34" ry="5" fill="#d9b86f" /><path d="M0 86L8 18" stroke="#16181d" strokeWidth="3.5" strokeLinecap="round" /><path d="M-30 34Q-22 2 11 6T46 44Q28 32 9 34T-30 34z" fill="#d5202a" stroke="#16181d" strokeWidth="2.5" strokeLinejoin="round" /><path d="M-6 33Q-4 12 11 6Q22 16 24 34Q16 32 9 34T-6 33z" fill="#fff" stroke="#16181d" strokeWidth="2" strokeLinejoin="round" /><rect x="20" y="78" width="44" height="9" rx="2.5" fill="#f7c600" stroke="#16181d" strokeWidth="2" transform="rotate(-4 42 82)" /></g></svg></svg>;
export function Sommaire({ montrer }) {
  const { pret, etat } = useEtat(), S = suivant(etat);
  const aller = (ev, id) => { ev.preventDefault(); montrer(); requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('ville-' + id)?.closest('.ville').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }))); };
  return <nav className="sommaire" aria-label="Étapes de la route"><h2>Les étapes</h2>{ETAPES.map(e => { const P = pas(etat, e).filter(p => p.type !== 'halte'), n = P.filter(p => p.fait).length; return <a key={e.id} href={`#ville-${e.id}`} title={e.titre} onClick={ev => aller(ev, e.id)} className={n === P.length ? 'ok' : pret && S?.e.id === e.id ? 'la' : ''}><b>{e.ville}</b><span>{n} / {P.length}</span></a>; })}</nav>;
}
