'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, useCompte } from '../lib/compte.js';
import { creer, resume, vivant, MODES, THEMES, nomThemeDuel } from '../lib/duels.js';
import Connexion from './Connexion.jsx';
import Choix from './Choix.jsx';
import Ico from './Ico.jsx';
import Insigne from './Insigne.jsx';
import Tiroir from './Tiroir.jsx';
export default function DefisDeux() {
  const { etat, moi } = useCompte(), r = useRouter(), [L, setL] = useState(null), [mode, setMode] = useState('direct'), [nb, setNb] = useState(10), [theme, setTheme] = useState('mixte'), [ouvert, setOuvert] = useState(false), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false);
  const charger = useCallback(() => api.defis().then(setL, () => setL(l => l ?? [])), []);
  useEffect(() => { if (!moi) return; charger(); const f = () => document.visibilityState === 'visible' && charger(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, [moi, charger]);
  if (etat === 'attente') return null;
  const lancer = async ev => { ev.preventDefault(); setOccupe(true); setNon(''); try { await creer(r, { mode, nb, theme: nb === 40 ? 'mixte' : theme }); } catch (e) { setNon(e.message); setOccupe(false); } };
  return <section className="deux-joueurs"><div className="defi bleu"><Insigne n="duel" /><div><h2>Défi à deux</h2><p>Les mêmes questions, le même temps, en direct ou chacun son tour.</p></div>{!moi ? <Connexion /> : <button type="button" className="pan" onClick={() => setOuvert(true)}>Lancer</button>}</div>
    {moi && ouvert && <Tiroir titre="Lancer un défi" insigne={<Insigne n="duel" petit />} className="etroite" fermer={() => setOuvert(false)}><form className="nouveau" onSubmit={lancer}>
      <fieldset><legend>Comment ?</legend><div className="rang">{Object.entries(MODES).map(([k, [n]]) => <button key={k} type="button" className="puce" aria-pressed={mode === k} onClick={() => setMode(k)}>{n}</button>)}</div><p className="petit">{MODES[mode][1]}.</p></fieldset>
      <fieldset><legend>Combien de questions ?</legend><div className="rang">{[10, 20, 40].map(n => <button key={n} type="button" className="puce" aria-pressed={nb === n} onClick={() => setNb(n)}>{n}</button>)}</div></fieldset>
      <Choix titre="Sur quoi ?" valeur={nb === 40 ? 'mixte' : theme} options={THEMES} disabled={nb === 40} onChange={setTheme} />{nb === 40 && <p className="petit">40 questions : la répartition de l’examen.</p>}
      <p role="alert" className="petit">{non}</p><button className="pan large" disabled={occupe}>Créer le lien <Ico n="fleche" /></button></form></Tiroir>}
    {moi && L?.length > 0 && <ul className="duels">{L.filter(d => vivant(d) || d.statut === 'termine').sort((a, b) => vivant(b) - vivant(a) || b.cree - a.cree).slice(0, 12).map(d => <li key={d.id}><Link href={'/duel/' + d.id} className={vivant(d) ? 'vif' : ''}><span><b>{d.adversaire?.pseudo ?? 'Invitation envoyée'}</b><small>{MODES[d.mode][0]}, {d.nb} questions, {nomThemeDuel(d.theme).toLowerCase()}</small></span><em className={d.issue ?? ''}>{resume(d)}</em><Ico n="chevron" className="chev" /></Link></li>)}</ul>}</section>;
}
