'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { LECONS } from '../moteur/data/cours.js';
import { typo } from '../lib/textes.js';
import { parTexte } from '../lib/termes.js';
import Ico from './Ico.jsx';
import ARouler from './ARouler.jsx';
import Gras from './Gras.jsx';
import { AideImages } from './Terme.jsx';
import Lancer from './Lancer.jsx';
import Visuel, { deCarte } from './Visuel.jsx';

export default function Lecon({ id }) {
  const l = LECONS.find(x => x.id === id), N = l.cartes.length + 1, defile = useRef(null), [i, setI] = useState(0), [vues, setVues] = useState(() => new Set([0, 1]));
  const mots = useMemo(() => l.cartes.map(([t, x, v]) => parTexte(`${l.id}|${t}`, [t, x], deCarte(l.id, t) ?? v)), [l]), fin = useMemo(() => parTexte(`${l.id}|À retenir`, l.retenir).deja, [l]), aide = mots.findIndex(m => m.total);
  const montre = k => { setI(k); setVues(v => new Set([...v, k - 1, k, k + 1])); };
  const glisser = k => { const D = defile.current, C = D.children; D.scrollTo({ left: C[Math.max(0, Math.min(N - 1, k))].offsetLeft - C[0].offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const pas = useRef(0);
  const defiler = () => { const D = defile.current, C = D.children, k = Math.round(D.scrollLeft / (C[1].offsetLeft - C[0].offsetLeft)); if (k !== pas.current) { pas.current = k; montre(Math.max(0, Math.min(N - 1, k))); } };
  useEffect(() => { pas.current = 0; }, [id]);
  const touche = ev => { if (ev.target !== defile.current) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (d) { ev.preventDefault(); glisser(i + d); } };
  return <div className="lecon"><header><h1>{typo(l.titre)}</h1><Link href="/cours">Toutes les leçons</Link></header>
    <div className="defile" ref={defile} onScroll={defiler} onKeyDown={touche} tabIndex={0} role="group" aria-label="Cartes de la leçon">
      {l.cartes.map(([t, x, v], k) => <article className="carte" key={k} aria-label={`Carte ${k + 1} sur ${N}`}><div>{vues.has(k) ? <Visuel v={deCarte(l.id, t) ?? v} decrire complet /> : <div className="visuel"><div className="scene" /></div>}</div><div><h2><Gras carte={`${l.id}|${t}`} deja={mots[k].deja[0]}>{t}</Gras></h2><p><Gras carte={`${l.id}|${t}`} deja={mots[k].deja[1]}>{x}</Gras></p>{k === aide && <AideImages />}</div></article>)}
      <article className="carte fin" aria-label={`Carte ${N} sur ${N}`}><div className="retenir"><h2>À retenir</h2><ul>{l.retenir.map((r, j) => <li key={r}><Gras carte={`${l.id}|À retenir`} deja={fin[j]}>{r}</Gras></li>)}</ul></div><Lancer type="lecon" args={{ id }} className="pan">Faire le mini-quiz <Ico n="fleche" /></Lancer><ARouler id={id} /><p className="petit doux">5 questions. À partir de 4 bonnes réponses, la leçon est validée.</p></article>
    </div>
    <div className="pied"><button className="pan blanc" type="button" disabled={!i} onClick={() => glisser(i - 1)} aria-label="Carte précédente"><Ico n="retour" /></button><div className="points" aria-hidden="true">{Array.from({ length: N }, (_, j) => <i key={j} className={j <= i ? 'la' : ''} />)}</div><button className="pan" type="button" disabled={i === N - 1} onClick={() => glisser(i + 1)} aria-label="Carte suivante"><Ico n="fleche" /></button></div>
  </div>;
}
