'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { lireCode } from '../lib/code.js';
import { Rangee } from './Liste.jsx';
/* Les deux façons de se défier sans compte : jouer puis envoyer un lien, ou entrer le code reçu. Le champ s'ouvre à la place de sa ligne. */
export default function SansCompte() {
  const r = useRouter(), [ouvert, setOuvert] = useState(false), [code, setCode] = useState(''), [non, setNon] = useState(false);
  const jouer = ev => { ev.preventDefault(); if (!lireCode(code)) return setNon(true); r.push('/ami/' + code.toUpperCase().replace(/[^0-9A-Z]/g, '')); };
  return <><Rangee type="ami" ico="envoyer" titre="Jouer puis envoyer un lien" note="10 questions, ton ami aura les mêmes" />
    {!ouvert ? <Rangee ico="code" titre="J’ai reçu un code" onClick={() => setOuvert(true)} />
      : <li><form className="entrer-code" onSubmit={jouer}><label htmlFor="d-code">Code de 6 caractères</label><div className="recherche-ligne"><input type="text" id="d-code" className="code-ami" autoFocus value={code} onChange={ev => { setCode(ev.target.value); setNon(false); }} maxLength={8} autoComplete="off" autoCapitalize="characters" spellCheck="false" aria-invalid={non || undefined} aria-describedby="d-non" /><button className="pan blanc">Jouer</button></div><p id="d-non" role="alert" className="petit">{non && 'Ce code n’est pas bon. Vérifie les 6 caractères.'}</p></form></li>}</>;
}
