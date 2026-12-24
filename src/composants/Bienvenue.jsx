'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { renommer, useCompte } from '../lib/compte.js';
import { FAIT } from '../lib/legal.js';
import { panneauMontre } from '../lib/recus.js';
import Tiroir from './Tiroir.jsx';
const VU = 'n40-bienvenue', NEUF = 10 * 60_000;
/* Une seule fois, juste après la création du compte : ce que les autres voient, et comment le changer.
   Rien à accepter. Fermer suffit. À poser dans (site)/layout.jsx seulement, jamais pendant une série. La question du jour attend : Feuille.jsx ne s'ouvre pas sur un panneau déjà ouvert. */
export default function Bienvenue() {
  const { moi } = useCompte(), [ici, setIci] = useState(false), [pseudo, setPseudo] = useState(''), [non, setNon] = useState(''), [occupe, setOccupe] = useState(false);
  useEffect(() => {
    if (!moi || moi.session !== 'google' || Date.now() - moi.cree > NEUF || document.querySelector('dialog[open]')) return;
    try { if (sessionStorage.getItem(VU)) return; sessionStorage.setItem(VU, '1'); } catch { /* sans stockage, l'écran peut revenir une fois */ }
    panneauMontre(); setPseudo(moi.pseudo); setIci(true);
  }, [moi?.id]);
  if (!ici) return null;
  return <Tiroir titre="Ton compte est prêt" fermer={() => setIci(false)}>{fermer => <form className="bienvenue" onSubmit={async ev => { ev.preventDefault(); const p = pseudo.trim(); if (p === moi.pseudo) return fermer(); setOccupe(true); setNon(''); try { await renommer(p); fermer(); } catch (e) { setNon(e.message); } setOccupe(false); }}>
    <label htmlFor="b-pseudo">Ton pseudo, visible par tes adversaires et tes amis</label><input type="text" id="b-pseudo" value={pseudo} onChange={ev => setPseudo(ev.target.value)} minLength={2} maxLength={20} required autoComplete="nickname" />
    <p>Après un défi terminé, vous devenez amis : il voit aussi ta photo.{FAIT.photo && ' Tu peux la masquer dans ton profil.'}</p>
    <p className="petit doux">On garde ta progression, tes défis et tes appareils connectés. Tu peux tout effacer dans ton profil. <Link href="/confidentialite">Tes données et tes droits</Link></p>
    <p className="petit" role="alert">{non}</p><button className="pan large" disabled={occupe}>Continuer</button></form>}</Tiroir>;
}
