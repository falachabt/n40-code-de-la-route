'use client';
import { useState } from 'react';
import Link from 'next/link';
import Ico from '../composants/Ico.jsx';
import Panneau from '../composants/Panneau.jsx';
import { typo } from './typo.js';
/* Un mur de vrais panneaux : on touche, on lit. panneaux : [{ code, nom, quoi, lien }] */
export default function Mur({ panneaux, total }) {
  const [p, setP] = useState(null);
  return <div className="v-mur">
    <div className="v-panneaux">{panneaux.map(x => <button key={x.code} type="button" aria-label={x.nom} aria-pressed={p === x} onClick={() => setP(x)}><Panneau code={x.code} deco /></button>)}</div>
    <div className="v-legende" aria-live="polite">{p ? <p><b>{typo(p.nom)}.</b> {typo(p.quoi)} <Link href={p.lien}>Voir la fiche</Link></p> : <p>Tu en vois {panneaux.length}. Touche celui que tu ne connais pas.</p>}
      <Link className="pan blanc" href="/test-panneaux-code-de-la-route">Tester mes panneaux <Ico n="fleche" /></Link></div>
  </div>;
}
