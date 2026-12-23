'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as E from '../lib/etat.js';
import { lireCode } from '../lib/code.js';
import { useEtat } from '../lib/usage.js';
import { pl } from '../lib/textes.js';
import { questionFaite } from './QuestionDuJour.jsx';
import Insigne from './Insigne.jsx';
import Lancer from './Lancer.jsx';
import Titre from './Titre.jsx';
import DefisDeux from './DefisDeux.jsx';
import { COMPTES } from '../lib/compte.js';
export default function Defis() {
  const { pret, etat } = useEtat(), R = etat.rec, j = pret ? etat.jour[E.jourDe()] : null, qj = pret ? questionFaite() : null, r = useRouter(), [code, setCode] = useState(''), [non, setNon] = useState(false);
  const jouer = ev => { ev.preventDefault(); if (!lireCode(code)) return setNon(true); r.push('/ami/' + code.toUpperCase().replace(/[^0-9A-Z]/g, '')); };
  return <div className="page"><Titre intro="Court, rapide, et ça compte dans ta progression.">Défis</Titre>
    <div className="defis">
      <div className="defi une-f"><Insigne n="jour" /><div><h2>Défi du jour</h2><p>10 questions, les mêmes pour tout le monde. Un seul essai.</p><p className="rec selon-etat">{j ? `Aujourd’hui : ${j.score} / ${j.n}` : `${pl(pret ? E.serieJours() : 0, 'jour')} de suite`}</p></div><Lancer type="jour" disabled={!!j}>{j ? 'Fait' : 'Jouer'}</Lancer></div>
      <div className="defi"><Insigne n="question" /><div><h2>Question du jour</h2><p>Un carrefour en 3D : qui passe&nbsp;?</p><p className="rec selon-etat">{qj ? (qj.ok ? 'Réussie. La prochaine demain.' : 'Ratée. Tu peux revoir la correction.') : ''}</p></div><Link className="pan" href="/question-du-jour">{qj ? 'Revoir' : 'Jouer'}</Link></div>
    </div>
    {COMPTES && <DefisDeux />}
    <div className="defis">
      <div className="defi"><Insigne n="faute" /><div><h2>Sans faute</h2><p>À la première erreur, c’est fini.</p><p className="rec">Record : {R.faute ?? 0}</p></div><Lancer type="faute">Jouer</Lancer></div>
      <div className="defi"><Insigne n="chrono" /><div><h2>Contre la montre</h2><p>Un maximum de panneaux en 60 secondes.</p><p className="rec">Record : {R.chrono ?? 0}</p></div><Lancer type="chrono">Jouer</Lancer></div>
      <div className="defi"><Insigne n="croix" /><div><h2>Carrefours 3D</h2><p>10 intersections. Qui passe, qui attend ?</p><p className="rec">Record : {R.croix ?? 0} / 10</p></div><Lancer type="croix">Jouer</Lancer></div>
      <div className="defi"><Insigne n="ami" /><div><h2>{COMPTES ? 'Défier sans compte' : 'Défier un ami'}</h2><p>Joue 10 questions, envoie le lien. Ton ami aura les mêmes.</p></div><Lancer type="ami">Créer</Lancer></div>
      <form className="defi" onSubmit={jouer}><Insigne n="code" /><div><h2>J’ai reçu un code</h2><label htmlFor="d-code">Code de 6 caractères</label><input type="text" id="d-code" value={code} onChange={ev => { setCode(ev.target.value); setNon(false); }} maxLength={8} autoComplete="off" autoCapitalize="characters" spellCheck="false" aria-invalid={non || undefined} aria-describedby="d-non" /><p id="d-non" role="alert">{non && 'Ce code n’est pas bon. Vérifie les 6 caractères.'}</p></div><button className="pan blanc">Jouer</button></form>
    </div></div>;
}
