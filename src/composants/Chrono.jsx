'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { defi, regle, serieChrono } from '../moteur/js/defis.js';
import * as E from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { conclure } from '../lib/series.js';
import { pl, typo } from '../lib/textes.js';
import Ico from './Ico.jsx';
import { Annonce } from './Lecteur.jsx';
import Panneau, { adressePanneau } from './Panneau.jsx';

/* Contre la montre : un maximum de bonnes réponses en 60 secondes. Le temps part quand la première question est affichée.
   Sans borne : tous les panneaux. Depuis une borne de la route : les panneaux déjà vus, ou des questions courtes sans image. */
export default function Chrono() {
  const { pret } = useEtat(), B = useBanque(), r = useRouter(), [L, setL] = useState(null), [i, setI] = useState(0), [mis, setMis] = useState(null), [reste, setReste] = useState(60), jeu = useRef({ rep: {}, bons: 0, clos: false });
  const x = defi(useSearchParams().get('borne')), d = x?.genre ? x : null, [parti, setParti] = useState(!d), image = !d || d.genre === 'panneaux';
  useEffect(() => {
    if (!pret || !B || L || !parti) return; const M = d ? serieChrono(B, d).map(B.question) : B.melange(B.PANNEAUX.filter(q => !q.id.startsWith('PM'))).slice(0, 90), lancer = () => setL(M); if (!image) return lancer();
    const im = new Image(); im.onload = im.onerror = lancer; im.src = adressePanneau(M[0].id.slice(1));
  }, [pret, B, L, d, parti, image]);
  const stop = useCallback(() => { const J = jeu.current; if (J.clos) return; J.clos = true; conclure(B, { type: 'chrono', titre: d ? d.titre : 'Panneaux contre la montre', plus: d ? { id: d.id } : {}, ids: Object.keys(J.rep), rep: J.rep, bons: J.bons, duree: 6e4 }); r.replace('/resultat'); }, [B, r, d]);
  useEffect(() => { if (!L) return; const fin = performance.now() + 6e4, h = setInterval(() => { const s = Math.max(0, fin - performance.now()); setReste(Math.ceil(s / 1000)); if (!s) { clearInterval(h); stop(); } }, 100); return () => clearInterval(h); }, [L, stop]);
  useEffect(() => { if (!L || !image) return; for (const q of L.slice(i + 1, i + 4)) new Image().src = adressePanneau(q.id.slice(1)); }, [L, i, image]);
  const q = L?.[i], juste = q?.ok[0];
  const jouer = x => { if (mis != null || !q) return; const ok = x === juste; setMis(x); if (ok) jeu.current.bons++; jeu.current.rep[q.id] = [[x], ok ? 1 : 0]; E.noter(q.id, ok); };
  useEffect(() => { if (mis == null) return; const t = setTimeout(() => { setMis(null); if (i + 1 >= L.length) stop(); else setI(i + 1); }, mis === juste ? 280 : image ? 1300 : 1800); return () => clearTimeout(t); }, [mis, i, L, stop, juste, image]);
  const ordre = q ? B.ordreReponses(q, i) : [];
  useEffect(() => { const t = e => { const n = '1234'.indexOf(e.key); if (e.key.length === 1 && n >= 0 && ordre[n] != null) jouer(ordre[n]); }; addEventListener('keydown', t); return () => removeEventListener('keydown', t); });
  const sortir = () => r.push(d ? '/route' : '/defis');
  if (d && !parti) return <Annonce insigne="chrono" titre={d.titre} texte={regle(d)} bouton="Partir" sortir={sortir} partir={() => setParti(true)} />;
  if (!q) return <p className="charge">Prêt ?</p>;
  return <><div className="barre"><button type="button" onClick={sortir} aria-label="Quitter"><Ico n="fermer" /></button><h1 className="num">Contre la montre</h1><span className="num fin">{pl(jeu.current.bons, 'trouvé')}</span></div>
    <p className="temps" role="timer">{reste}</p><div className="eclair-jeu">{image ? <div className="panneaux n1 eclair"><i><Panneau key={q.id} code={q.id.slice(1)} presse /></i></div> : <p className="enonce eclair-question">{typo(q.q)}</p>}
      <div className="reponses eclair-choix">{ordre.map((x, k) => <button type="button" key={q.id + x} className={mis == null ? '' : x === juste ? 'ok' : x === mis ? 'ko' : ''} onClick={() => jouer(x)}><b>{k + 1}</b><span>{typo(q.a[x])}</span></button>)}</div></div></>;
}
