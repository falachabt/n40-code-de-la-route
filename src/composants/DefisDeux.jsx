'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, useCompte } from '../lib/compte.js';
import { defier, issue, quand, resume, score, vivant, MODES, THEMES } from '../lib/duels.js';
import { relireRecus, useRecus } from '../lib/recus.js';
import { pl } from '../lib/textes.js';
import Connexion from './Connexion.jsx';
import Choix from './Choix.jsx';
import { enBref, Repondre } from './DefiRecu.jsx';
import Ico from './Ico.jsx';
import { Liste, Rangee } from './Liste.jsx';
import Portrait from './Portrait.jsx';
import SansCompte from './SansCompte.jsx';
import Tiroir from './Tiroir.jsx';

const nom = d => d.adversaire?.pseudo ?? 'Invitation par lien';
/* Une partie sur une ligne : contre qui, quand, résultat. Toucher ouvre la partie, avec le détail de chaque question. */
const Ligne = ({ d, sansNom }) => <Rangee href={'/duel/' + d.id} avant={!sansNom && <Portrait moi={d.adversaire ?? undefined} />} titre={sansNom ? MODES[d.mode][0] : nom(d)} note={d.fini_le ? `${issue(d) ?? resume(d)}, ${quand(d.fini_le)}` : `${sansNom ? '' : MODES[d.mode][0] + ', '}${d.nb} questions`} valeur={d.fini_le ? score(d) : resume(d)} ton={d.issue === 'gagne' ? 'bon' : vivant(d) ? 'vif' : ''} />;

/* Tout en haut de la page : ce qui attend une réponse ou une partie de ma part. */
export function DefisRecus() {
  const { moi } = useCompte(), R = useRecus(); if (!moi || !(R.recus.length + R.a_jouer.length)) return null;
  return <section className="groupe attendent"><h2>Ils t’attendent</h2>
    {R.recus.map(d => <div key={d.id} className="vedette recu"><div className="qui"><Portrait moi={d.adversaire ?? { pseudo: '?' }} /><div><h3>{nom(d)} te défie</h3><p>{MODES[d.mode][0]}, {enBref(d)}</p></div></div><Repondre d={d} /></div>)}
    {R.a_jouer.length > 0 && <ul className="liste-g">{R.a_jouer.map(d => <Ligne key={d.id} d={d} />)}</ul>}</section>;
}

/* Les parties finies, 20 par 20. Avec un ami : seulement contre lui. */
function Parties({ ami, vide }) {
  const [L, setL] = useState(null), [suite, setSuite] = useState(null), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false);
  const lire = useCallback(async avant => { setOccupe(true); setNon(''); try { const h = await api.historique({ avant, ami }); setL(l => avant ? [...l, ...h.defis] : h.defis); setSuite(h.suite); } catch (e) { setNon(e.message); } setOccupe(false); }, [ami]);
  useEffect(() => { lire(); }, [lire]);
  if (!L) return non ? <p role="alert" className="petit">{non} <button type="button" className="lien" onClick={() => lire()}>Réessayer</button></p> : <p className="charge court">On retrouve vos parties…</p>;
  return <div className="parties">{L.length ? <ul className="liste-g">{L.map(d => <Ligne key={d.id} d={d} sansNom={!!ami} />)}</ul> : <p className="doux">{vide}</p>}{suite && <button type="button" className="pan blanc" disabled={occupe} onClick={() => lire(suite)}>Voir plus ancien</button>}<p role="alert" className="petit">{non}</p></div>;
}

const bilan = b => !b.joues ? 'Pas encore de partie' : [b.gagnes && pl(b.gagnes, 'gagnée'), b.perdus && pl(b.perdus, 'perdue'), b.egalites && pl(b.egalites, 'égalité')].filter(Boolean).join(', ') || pl(b.joues, 'partie');

function Lancer({ amis, ami: choisi, fermer }) {
  const r = useRouter(), [ami, setAmi] = useState(choisi ?? ''), [mode, setMode] = useState('direct'), [nb, setNb] = useState(10), [theme, setTheme] = useState('mixte'), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false), a = amis.find(x => x.id === ami);
  const lancer = async ev => { ev.preventDefault(); setOccupe(true); setNon(''); try { await defier(r, { mode, nb, theme: nb === 40 ? 'mixte' : theme, ...(ami ? { ami } : {}) }, fermer); } catch (e) { setNon(e.message); setOccupe(false); } };
  return <form className="nouveau" onSubmit={lancer}>
    {amis.length > 0 && <fieldset><legend>Contre qui ?</legend><div className="rang">{amis.map(x => <button key={x.id} type="button" className="puce tete" aria-pressed={ami === x.id} onClick={() => setAmi(x.id)}><Portrait moi={x} />{x.pseudo}</button>)}<button type="button" className="puce" aria-pressed={!ami} onClick={() => setAmi('')}>Quelqu’un d’autre</button></div></fieldset>}
    {!ami && <p className="petit">Tu auras un lien à envoyer. Après votre première partie, vous serez amis et le lien ne sera plus nécessaire.</p>}
    <fieldset><legend>Comment ?</legend><div className="rang">{Object.entries(MODES).map(([k, [n]]) => <button key={k} type="button" className="puce" aria-pressed={mode === k} onClick={() => setMode(k)}>{n}</button>)}</div><p className="petit">{MODES[mode][1]}.</p></fieldset>
    <fieldset><legend>Combien de questions ?</legend><div className="rang">{[10, 20, 40].map(n => <button key={n} type="button" className="puce" aria-pressed={nb === n} onClick={() => setNb(n)}>{n}</button>)}</div></fieldset>
    <Choix titre="Sur quoi ?" valeur={nb === 40 ? 'mixte' : theme} options={THEMES} disabled={nb === 40} onChange={setTheme} />{nb === 40 && <p className="petit">40 questions : la répartition de l’examen.</p>}
    <p role="alert" className="petit">{non}</p><button className="pan large" disabled={occupe}>{a ? `Défier ${a.pseudo}` : 'Créer le lien'} <Ico n="fleche" /></button></form>;
}
function Ami({ a, defier, change }) {
  const [sur, setSur] = useState(''), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false);
  const faire = async () => { setOccupe(true); setNon(''); try { await api.changerAmi(a.id, sur); await change(); } catch (e) { setNon(e.message); setOccupe(false); } };
  return <div className="fiche-ami"><div className="qui"><Portrait moi={a} grand /><div><p><b>{bilan(a.bilan)}</b></p><p className="petit doux">{a.dernier ? `Dernière partie ${quand(a.dernier)}` : ''}</p></div></div><button type="button" className="pan large" data-focus onClick={defier}>Défier <Ico n="fleche" /></button>
    <h3>Vos parties</h3><Parties ami={a.id} vide="Aucune partie finie pour l’instant." />
    {sur ? <div className="bandeau"><p>{sur === 'bloquer' ? `Bloquer ${a.pseudo} ? Plus aucun défi possible entre vous, même par lien. Personne n’est prévenu.` : `Retirer ${a.pseudo} ? Vous redeviendrez amis si vous jouez encore ensemble.`}</p><div className="rang"><button type="button" className="pan rouge" disabled={occupe} onClick={faire}>{sur === 'bloquer' ? 'Bloquer' : 'Retirer'}</button><button type="button" className="pan blanc" onClick={() => setSur('')}>Annuler</button></div></div>
      : <div className="rang"><button type="button" className="lien" onClick={() => setSur('retirer')}>Retirer de mes amis</button><button type="button" className="lien" onClick={() => setSur('bloquer')}>Bloquer</button></div>}<p role="alert" className="petit">{non}</p></div>;
}
const VUS = 3;               // au-delà, les autres amis passent derrière une ligne
export default function DefisDeux() {
  const { etat, moi } = useCompte(), R = useRecus(), [A, setA] = useState({ amis: [], bloques: [] }), [L, setL] = useState([]), [ouvert, setOuvert] = useState(null), qui = moi?.id;     // ouvert : { lancer: id d'ami ou '' }, { ami }, { tous }, { parties }, { bloques }, { compte }
  const charger = useCallback(() => Promise.all([api.amis().then(setA, () => { }), api.defis().then(setL, () => { })]), []);
  useEffect(() => { if (!qui) return; charger(); const f = () => document.visibilityState === 'visible' && charger(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, [qui, charger, R.nombre]);
  const fermer = () => setOuvert(null), deja = new Set([...R.recus, ...R.a_jouer].map(d => d.id)), attend = moi ? L.filter(d => vivant(d) && !deja.has(d.id) && !(d.role === 'invite' && d.statut === 'attente')) : [];
  const ligneAmi = a => <Rangee key={a.id} avant={<Portrait moi={a} />} titre={a.pseudo} note={bilan(a.bilan)} onClick={() => setOuvert({ ami: a })} />, plus = A.amis.length > VUS + 1;
  return <Liste titre="À deux">
    <Rangee ico="duel" titre="Défier un ami" note="En direct ou chacun son tour" disabled={etat === 'attente'} onClick={() => setOuvert(moi ? { lancer: '' } : { compte: 1 })} />
    {attend.map(d => <Ligne key={d.id} d={d} />)}
    {moi && A.amis.slice(0, plus ? VUS : VUS + 1).map(ligneAmi)}{moi && plus && <Rangee ico="personne" titre="Tous mes amis" valeur={A.amis.length} onClick={() => setOuvert({ tous: 1 })} />}
    {moi && <Rangee ico="historique" titre="Historique" onClick={() => setOuvert({ parties: 1 })} />}
    {moi && A.bloques.length > 0 && <Rangee ico="bloque" titre="Joueurs bloqués" valeur={A.bloques.length} onClick={() => setOuvert({ bloques: 1 })} />}
    {ouvert && <li className="hors">
      {ouvert.compte && <Tiroir titre="Défier un ami" className="etroite" fermer={fermer}><div className="nouveau"><p>Connecte-toi pour jouer contre un ami : les mêmes questions, le même temps.</p><Connexion className="large" /><section className="groupe"><h3>Sans compte</h3><ul className="liste-g"><SansCompte /></ul></section></div></Tiroir>}
      {ouvert.lancer != null && <Tiroir key="l" titre="Défier un ami" className="etroite" fermer={fermer}><Lancer amis={A.amis} ami={ouvert.lancer} fermer={fermer} /><section className="groupe sans-compte"><h3>Autrement</h3><ul className="liste-g"><SansCompte /></ul></section></Tiroir>}
      {ouvert.ami && <Tiroir key="a" titre={ouvert.ami.pseudo} className="etroite" fermer={fermer}><Ami a={ouvert.ami} defier={() => setOuvert({ lancer: ouvert.ami.id })} change={async () => { await charger(); relireRecus(true); fermer(); }} /></Tiroir>}
      {ouvert.tous && <Tiroir key="t" titre="Mes amis" className="etroite" fermer={fermer}><ul className="liste-g">{A.amis.map(ligneAmi)}</ul></Tiroir>}
      {ouvert.parties && <Tiroir key="p" titre="Historique" className="etroite" fermer={fermer}><Parties vide="Tes parties à deux s’afficheront ici, avec les réponses de chacun." /></Tiroir>}
      {ouvert.bloques && <Tiroir key="b" titre="Joueurs bloqués" className="etroite" fermer={fermer}><ul className="liste-g">{A.bloques.map(b => <li key={b.id} className="rangee fixe"><Portrait moi={b} /><span className="mots"><b>{b.pseudo}</b></span><button type="button" className="lien" onClick={async () => { await api.changerAmi(b.id, 'debloquer').catch(() => { }); charger(); if (A.bloques.length < 2) fermer(); }}>Débloquer</button></li>)}</ul></Tiroir>}</li>}
  </Liste>;
}
