'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, useCompte } from '../lib/compte.js';
import { MODES, nomThemeDuel } from '../lib/duels.js';
import Connexion from './Connexion.jsx';
const FERMEE = { refuse: 'Cette invitation a été refusée.', annule: 'Cette invitation a été annulée.', expire: 'Cette invitation n’est plus valable.', accepte: 'Quelqu’un d’autre a déjà accepté ce défi.', en_cours: 'Ce défi a déjà commencé.', termine: 'Ce défi est terminé.' };
export default function InvitationDuel({ code }) {
  const { etat, moi } = useCompte(), r = useRouter(), [I, setI] = useState(null), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false), [refusee, setRefusee] = useState(false);
  useEffect(() => { if (etat === 'attente') return; api.invitation(code).then(i => { if (i.defi_id) r.replace('/duel/' + i.defi_id); else setI(i); }, e => setNon(e.message)); }, [code, etat, moi, r]);
  const faire = async f => { setOccupe(true); setNon(''); try { await f(); } catch (e) { setNon(e.message); setOccupe(false); } };
  if (non && !I) return <div className="invitation"><h1>Défi introuvable</h1><p className="intro">{non}</p><Link className="pan" href="/defis">Voir les défis</Link></div>;
  if (!I) return <p className="charge">On cherche ton défi…</p>;
  if (refusee || I.statut !== 'attente') return <div className="invitation"><h1>{refusee ? 'Défi refusé' : 'Trop tard'}</h1><p className="intro">{refusee ? `${I.de} est prévenu.` : FERMEE[I.statut]}</p><Link className="pan" href="/route">S’entraîner quand même</Link></div>;
  return <div className="invitation"><div className="direction"><p>Défi à deux</p><h1>{I.de} te défie</h1><dl><div><dt>{MODES[I.mode][0]}</dt><dd>{I.nb} questions</dd></div><div><dt>{nomThemeDuel(I.theme)}</dt></div></dl><p>{MODES[I.mode][1]}. 20 secondes par question.</p></div>
    {moi ? <button type="button" className="pan large" disabled={occupe} onClick={() => faire(async () => { const d = await api.accepter(code); r.replace('/duel/' + d.id); })}>Accepter le défi</button> : <><Connexion className="large">Accepter avec Google</Connexion><p className="petit doux">Le compte sert à savoir qui joue contre qui. {I.de} ne verra que ton pseudo.</p></>}
    <button type="button" className="lien" disabled={occupe} onClick={() => faire(async () => { await api.refuser(code); setRefusee(true); })}>Refuser</button><p role="alert" className="petit">{non}</p></div>;
}
