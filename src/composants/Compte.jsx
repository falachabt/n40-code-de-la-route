'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import * as E from '../lib/etat.js';
import { COMPTES, PAR_CODE, api, useCompte, renommer, montrerPhoto, deconnecter, envoyerAvantDePartir, oublierIci, supprimerCompte } from '../lib/compte.js';
import Connexion from './Connexion.jsx';
import Portrait from './Portrait.jsx';
import Reglages from './Reglages.jsx';
import { EDITEUR, FAIT } from '../lib/legal.js';
import { LigneInstaller } from './Installer.jsx';
import MesDonnees from './MesDonnees.jsx';
const NUAGE = { envoi: 'Envoi de ta progression…', ok: 'Ta progression est à jour sur tous tes appareils.', erreur: 'Pas de réseau : ta progression partira plus tard.', '': '' };
const quand = t => { const j = E.jourDe(new Date(t)); return j === E.jourDe() ? 'aujourd’hui' : j === E.jourDe(E.plusJours(-1)) ? 'hier' : 'le ' + new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }); };

function Appareils({ google }) {
  const [L, setL] = useState(null), [non, setNon] = useState(''), [sur, setSur] = useState(null);
  const lire = useCallback(() => api.appareils().then(l => { setL(l); setNon(''); }, e => setNon(e.message)), []); useEffect(() => { lire(); }, [lire]);
  const couper = async a => { setNon(''); try { if (a.actuel) await envoyerAvantDePartir(); await api.retirerAppareil(a.id); if (a.actuel) return oublierIci(); setSur(null); await lire(); } catch (e) { setNon(e.message); } };
  return <section><h2>Mes appareils</h2>{!L && !non && <p className="charge">On cherche tes appareils…</p>}
    {L && <ul className="appareils">{L.map(a => <li key={a.id}><span><b>{a.nom}</b><small>{a.actuel ? 'Cet appareil' : `Vu ${quand(a.vu)}`}{a.type === 'code' ? ', connecté par code' : ''}</small></span>{!a.actuel && google && (sur === a.id ? <span className="rang"><button type="button" className="lien" onClick={() => couper(a)}>Confirmer</button><button type="button" className="lien" onClick={() => setSur(null)}>Annuler</button></span> : <button type="button" className="lien" onClick={() => setSur(a.id)} aria-label={`Déconnecter ${a.nom}`}>Déconnecter</button>)}</li>)}</ul>}
    <p className="petit" role="alert">{non}</p>
    {google ? <Link className="pan" href="/appareil">Connecter un autre appareil</Link> : <p className="petit doux">Pour connecter ou déconnecter un autre appareil, passe par celui où tu es connecté avec Google.</p>}</section>;
}
const Bas = () => <p className="bas-profil"><Link href="/confidentialite">Confidentialité</Link><Link href="/cookies">Cookies</Link>{EDITEUR && <Link href="/mentions-legales">Mentions légales</Link>}<Link href="/infos">Sources et limites</Link><Link href="/">À propos de N40</Link></p>;
export default function Compte() {
  const { etat, moi, nuage } = useCompte(), [pseudo, setPseudo] = useState(''), [dit, setDit] = useState(''), [sur, setSur] = useState(false), [occupe, setOccupe] = useState(false), google = moi && moi.session !== 'code';
  useEffect(() => { if (moi) setPseudo(moi.pseudo); }, [moi]);
  const faire = async (f, fini = '') => { setOccupe(true); setDit(''); try { await f(); setDit(fini); } catch (e) { setDit(e.message); } setOccupe(false); };
  if (!moi) return <div className="page compte-page"><div className="titre"><h1>Profil et réglages</h1></div>
    {!COMPTES ? <p className="doux">Ta progression est enregistrée sur cet appareil.</p> : etat === 'attente' ? <p className="charge">Un instant…</p> : <div className="carte-compte"><Portrait grand /><div><h2>Tu joues en invité</h2><p>Tout est ouvert. Connecte-toi pour retrouver ta progression sur un autre appareil, ou pour jouer à deux.</p></div><Connexion className="large" /></div>}
    <LigneInstaller /><Reglages /><MesDonnees /><Bas /></div>;
  return <div className="page compte-page"><div className="titre"><h1>Profil et réglages</h1></div>
    <div className="carte-compte"><Portrait moi={moi} grand /><div><h2>{moi.pseudo}</h2><p role="status">{NUAGE[nuage]}</p></div>
      <form onSubmit={ev => { ev.preventDefault(); faire(() => renommer(pseudo.trim()), 'Pseudo enregistré.'); }}><label htmlFor="c-pseudo">Mon pseudo, le seul nom que voit un adversaire</label><div className="recherche-ligne"><input type="text" id="c-pseudo" value={pseudo} onChange={ev => setPseudo(ev.target.value)} minLength={2} maxLength={20} required autoComplete="nickname" /><button className="pan" disabled={occupe || pseudo.trim() === moi.pseudo}>Enregistrer</button></div></form>
      {FAIT.photo && moi.photo && <label className="inter" htmlFor="c-photo"><span>Mes amis voient ma photo</span><input type="checkbox" id="c-photo" checked={moi.photo_visible !== false} disabled={occupe} onChange={ev => { const v = ev.target.checked; faire(() => montrerPhoto(v)); }} /></label>}
      <p className="petit" role="alert">{dit}</p></div>
    {PAR_CODE && <Appareils google={google} />}
    <LigneInstaller />
    <Reglages compte />
    <section><h2>Me déconnecter</h2><div className="rang"><button type="button" className="pan blanc" disabled={occupe} onClick={() => faire(() => deconnecter(false))}>De cet appareil</button>{google && <button type="button" className="pan blanc" disabled={occupe} onClick={() => faire(() => deconnecter(true))}>De tous mes appareils</button>}</div></section>
    <MesDonnees moi={moi} />
    {google && <section><h2>Supprimer mon compte</h2><p className="doux">Ton compte, ta progression, tes amis et tes connexions sont effacés tout de suite. C’est définitif.</p>{sur ? <div className="rang"><button type="button" className="pan rouge" disabled={occupe} onClick={() => faire(supprimerCompte)}>Oui, tout supprimer</button><button type="button" className="pan blanc" onClick={() => setSur(false)}>Non, garder</button></div> : <button type="button" className="lien" onClick={() => setSur(true)}>Supprimer mon compte</button>}</section>}<Bas /></div>;
}
