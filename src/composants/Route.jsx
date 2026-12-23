'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ETAPES, ARRIVEE } from '../moteur/data/cours.js';
import { pas, suivant } from '../moteur/js/parcours.js';
import { pasAvecDefis } from '../moteur/js/defis.js';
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
  const rangs = useMemo(() => { let k = 0; return ETAPES.map(e => ({ e, ville: k++, P: pasAvecDefis({ lecons: {}, peages: {}, rec: {} }, e).map(p => ({ ...p, k: k++ })) })); }, []);
  const fin = rangs.at(-1).P.at(-1).k + 1;
  // Le chemin déjà fait se replie : on arrive toujours sur sa ville, la dernière borne passée et la prochaine.
  const ici0 = pret && S ? rangs.flatMap(x => x.P).find(p => p.id === S.id)?.k ?? 0 : 0, villeIci = pret && S ? rangs.find(x => x.e.id === S.e.id).ville : 0, replie = pret && !entiere && ici0 > 2;
  const cache = k => replie && k < ici0 - 1 && k !== villeIci, passees = replie ? rangs.flatMap(x => x.P).filter(p => cache(p.k)).length : 0;
  useEffect(() => {
    const z = zone.current, mesurer = () => {
      const Z = z.getBoundingClientRect(), pts = [...z.querySelectorAll('[data-k]')].filter(el => el.offsetHeight).map(el => { const r = el.getBoundingClientRect(); return { x: r.left - Z.left - L_ROUTE / 2 - 16, y: r.top - Z.top + r.height / 2, ici: el.dataset.ici }; });
      if (!pts.length) return; let av = { x: pts[0].x, y: 0 }, d = `M${av.x} 0`; const la = pts.find(p => p.ici);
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
      const fait = pasAvecDefis(etat, e), n = fait.filter(p => p.type === 'lecon' && p.fait).length, complet = n === e.lecons.length && fait.at(-1).fait;
      return <section key={e.id} aria-labelledby={'ville-' + e.id}>
        <div className="ville" data-k={ville} style={biaisVille(ville)}><span className="eb">{e.ville}</span><div><h2 id={'ville-' + e.id}>{e.titre}</h2><span className={complet ? 'fait' : 'doux'}>{complet ? 'Étape finie' : `${n} / ${e.lecons.length} leçons`}</span></div></div>
        <ul>{P.map((p, i) => {
          if (cache(p.k)) return null;
          const ok = fait[i].fait, ici = pret && S?.id === p.id, note = etat.peages[p.id], c = `borne b-${p.type} ${ok ? 'ok' : ''} ${ici ? 'ici' : ''}`;
          const suite = p.defi ? fait[i].suite : p.type === 'lecon' ? (ok ? 'Validée' : ici ? 'Prochaine leçon' : `${p.lecon.cartes.length} cartes et un quiz`) : note != null ? `Meilleur : ${note} %` : p.type === 'halte' ? 'Halte : 10 panneaux' : '15 questions, 80 % pour passer';
          const dedans = <><i aria-hidden="true">{p.type === 'lecon' ? p.id : p.type === 'halte' ? '!' : p.type === 'peage' ? 't' : <Ico n={p.type === 'faute' ? 'defis' : 'examens'} />}</i><span><b>{p.type === 'peage' ? `Péage ${duNom(e.ville)}` : typo(p.titre)}</b><small>{suite}</small></span></>;
          return <li key={p.id} className={replie && p.k === ici0 - 1 ? 'avant' : undefined} data-k={p.k} data-ici={ici || undefined} style={biais(p.k)}>{p.type === 'lecon' ? <Link className={c} href={lienLecon(p.id)}>{dedans}</Link> : <button type="button" className={c} onClick={() => L.lancer(p.type, { id: p.id })}>{dedans}</button>}</li>;
        })}</ul>
      </section>;
    })}
    <div className="ville arrivee" data-k={fin} style={biaisVille(fin)}><span className="eb mer">{ARRIVEE}</span><div><h2>La mer</h2><span className="doux">La N40 est finie, le permis est au bout.</span></div></div>
  </div></>;
}
export function Sommaire({ montrer }) {
  const { pret, etat } = useEtat(), S = suivant(etat);
  const aller = (ev, id) => { ev.preventDefault(); montrer(); requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('ville-' + id)?.closest('.ville').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }))); };
  return <nav className="sommaire" aria-label="Étapes de la route"><h2>Les étapes</h2>{ETAPES.map(e => { const P = pas(etat, e).filter(p => p.type !== 'halte'), n = P.filter(p => p.fait).length; return <a key={e.id} href={`#ville-${e.id}`} title={e.titre} onClick={ev => aller(ev, e.id)} className={n === P.length ? 'ok' : pret && S?.e.id === e.id ? 'la' : ''}><b>{e.ville}</b><span>{n} / {P.length}</span></a>; })}</nav>;
}
