'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCompte, renommer, deconnecter, supprimerCompte } from '../lib/compte.js';
import Connexion from './Connexion.jsx';
const NUAGE = { envoi: 'Envoi de ta progression…', ok: 'Ta progression est à jour sur tous tes appareils.', erreur: 'Pas de réseau : ta progression partira plus tard.', '': '' };
export default function Compte() {
  const { etat, moi, nuage } = useCompte(), [pseudo, setPseudo] = useState(''), [dit, setDit] = useState(''), [sur, setSur] = useState(false), [occupe, setOccupe] = useState(false);
  useEffect(() => { if (moi) setPseudo(moi.pseudo); }, [moi]);
  const faire = async (f, fini = '') => { setOccupe(true); setDit(''); try { await f(); setDit(fini); } catch (e) { setDit(e.message); } setOccupe(false); };
  if (etat === 'attente') return <div className="page"><p className="charge">Un instant…</p></div>;
  if (!moi) return <div className="page compte-page"><div className="titre"><h1>Mon compte</h1></div><p className="intro">Tout est ouvert sans compte. Connecte-toi seulement pour retrouver ta progression sur un autre appareil, ou pour jouer à deux.</p><Connexion /><p className="petit doux">N40 garde un identifiant et ton pseudo. Ni e-mail, ni nom, ni photo. <Link href="/confidentialite">Confidentialité</Link></p></div>;
  return <div className="page compte-page"><div className="titre"><h1>Mon compte</h1></div>
    <p className="nuage" role="status">{NUAGE[nuage]}</p>
    <form onSubmit={ev => { ev.preventDefault(); faire(() => renommer(pseudo.trim()), 'Pseudo enregistré.'); }}><label htmlFor="c-pseudo">Mon pseudo, le seul nom que voit un adversaire</label><div className="recherche-ligne"><input type="text" id="c-pseudo" value={pseudo} onChange={ev => setPseudo(ev.target.value)} minLength={2} maxLength={20} required autoComplete="nickname" /><button className="pan" disabled={occupe || pseudo.trim() === moi.pseudo}>Enregistrer</button></div></form>
    <p className="petit" role="alert">{dit}</p>
    <div className="rang"><button type="button" className="pan blanc" disabled={occupe} onClick={() => faire(() => deconnecter(false))}>Me déconnecter</button><button type="button" className="lien" disabled={occupe} onClick={() => faire(() => deconnecter(true))}>Me déconnecter partout</button></div>
    <section><h2>Supprimer mon compte</h2><p className="doux">Ton compte, ta progression et tes sessions sont effacés tout de suite. C’est définitif.</p>{sur ? <div className="rang"><button type="button" className="pan rouge" disabled={occupe} onClick={() => faire(supprimerCompte)}>Oui, tout supprimer</button><button type="button" className="pan blanc" onClick={() => setSur(false)}>Non, garder</button></div> : <button type="button" className="lien" onClick={() => setSur(true)}>Supprimer mon compte</button>}</section></div>;
}
