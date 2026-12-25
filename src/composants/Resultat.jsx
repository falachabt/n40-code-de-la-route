'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as E from '../lib/etat.js';
import { useBanque, useEtat } from '../lib/usage.js';
import { pl, typo } from '../lib/textes.js';
import ARouler from './ARouler.jsx';
import Insigne from './Insigne.jsx';
import Lancer from './Lancer.jsx';
import Barres from './Barres.jsx';
import Gras from './Gras.jsx';
import Visuel from './Visuel.jsx';
import PlusDeDetails from '../details/PlusDeDetails.jsx';
import Ico from './Ico.jsx';
export default function Resultat() {
  const { pret } = useEtat(), B = useBanque(), r = useRouter(), [R, setR] = useState(null), [bonnes, setBonnes] = useState(false);
  useEffect(() => { if (!pret) return; const b = E.bilanGarde(); if (b) setR(b); else r.replace('/route'); }, [pret, r]);
  if (!R || !B) return <p className="charge">On compte les points…</p>;
  const faux = Object.keys(R.rep).filter(id => !R.rep[id][1] && B.question(id));
  const justes = /^(examen|mesure)$/.test(R.type) ? Object.keys(R.rep).filter(id => R.rep[id][1] && B.question(id)) : [];
  return <div className="page"><div className="titre avec-insigne"><Insigne n={R.type} /><h1>{R.titre}</h1></div>
    <div className="resultat"><div><div className={'note' + (R.bon ? '' : ' rate')}><strong>{R.note}</strong><p>{typo(R.phrase)}</p>{R.badges?.length > 0 && <p className="gagne">{R.badges.length > 1 ? 'Badges gagnés' : 'Badge gagné'} : {R.badges.join(', ')}</p>}</div>
      <div className="actions">{R.code && <Partage code={R.code} ok={R.ok} />}{R.action.lien ? <Link className="pan large" href={R.action.lien}>{R.bouton} <Ico n="fleche" /></Link> : <Lancer className={'pan large' + (R.code ? ' blanc' : '')} type={R.action.type} args={R.action.args}>{R.bouton}</Lancer>}{R.second && (typeof R.second[1] === 'string' ? <Link className="pan blanc large" href={R.second[1]}>{R.second[0]}</Link> : <Lancer className="pan blanc large" type={R.second[1].type} args={R.second[1].args}>{R.second[0]}</Lancer>)}{R.lecon && <ARouler id={R.lecon} className="pan blanc large" />}{R.action.lien !== '/route' && <Link className="pan blanc large" href="/route">Retour à la route</Link>}</div></div>
      <div>{Object.keys(R.th).length > 1 ? <><h2>Par thème</h2><Barres T={R.th} /></> : <><h2>{faux.length ? 'À retravailler' : 'Rien à corriger'}</h2><p className="intro">{faux.length ? 'Tes erreurs reviendront dans « Mes erreurs » jusqu’à ce que tu les réussisses.' : 'Tout est juste. Tu peux passer à la suite.'}</p></>}</div>
      {faux.length > 0 && <section className="tout"><h2>{pl(faux.length, 'erreur')} à revoir</h2><div className="plis">{faux.slice(0, 60).map(id => <Pli key={id} q={B.question(id)} choix={R.rep[id][0]} />)}</div></section>}
      {justes.length > 0 && <section className="tout"><h2>{pl(justes.length, 'bonne réponse', 'bonnes réponses')}</h2>{bonnes ? <div className="plis">{justes.map(id => <Pli key={id} q={B.question(id)} choix={R.rep[id][0]} />)}</div> : <button type="button" className="pan blanc" onClick={() => setBonnes(true)}>Voir leur correction</button>}</section>}
    </div></div>;
}
function Pli({ q, choix }) {
  const [ouvert, setOuvert] = useState(false);
  return <details onToggle={ev => setOuvert(ev.currentTarget.open)}><summary>{typo(q.q)}<Ico n="chevron" /></summary>{ouvert && <div><Visuel v={q.v} decrire complet /><ul>{q.a.map((x, i) => q.ok.includes(i) ? <li key={i} className="v">Bonne réponse : {typo(x)}</li> : choix.includes(i) ? <li key={i} className="f">Ta réponse : {x}</li> : null)}{!choix.length && <li className="f">Tu n’as pas répondu.</li>}</ul><p><Gras carte={q.id}>{q.x}</Gras></p><PlusDeDetails q={q} /></div>}</details>;
}
function Partage({ code, ok }) {
  const [dit, setDit] = useState(''), adresse = typeof location === 'undefined' ? '' : `${location.origin}/ami/${code}`;
  const envoyer = async () => { const texte = `J’ai fait ${ok} sur 10 au code de la route. À toi, avec les mêmes questions :`; try { if (navigator.share) return await navigator.share({ text: texte, url: adresse }); } catch (e) { if (e?.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${texte} ${adresse}`); setDit('Lien copié. Colle-le dans ton message.'); } catch { setDit('Copie l’adresse ci-dessous.'); } };
  return <div className="partage"><p>Ton code : <b>{code}</b></p><button type="button" className="pan large" onClick={envoyer}><Ico n="envoyer" /> Envoyer le défi</button><p role="status" className="petit">{dit}</p>{dit.startsWith('Copie') && <input type="text" readOnly value={adresse} onFocus={e => e.target.select()} aria-label="Adresse du défi" />}</div>;
}
