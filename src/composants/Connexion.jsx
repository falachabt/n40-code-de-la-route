'use client';
import { useEffect, useState } from 'react';
import { PAR_CODE, api } from '../lib/compte.js';
import CodeOrdi from './CodeOrdi.jsx';
import { AllerLaBas } from './Demenagement.jsx';
import { ailleurs } from '../lib/demenagement.js';
import InfoCompte from './InfoCompte.jsx';
/* Vraie navigation vers Google, puis retour à la même page. Là où Google est bloqué, le téléphone prend le relais. */
export default function Connexion({ children = 'Continuer avec Google', className = '', parCode = true }) {
  const [ici, setIci] = useState('/route'), [code, setCode] = useState(false), [loin, setLoin] = useState(false); useEffect(() => { setLoin(ailleurs()); const u = new URL(location.href); u.searchParams.delete('connexion'); setIci(u.pathname + u.search); }, []);
  if (loin) return <AllerLaBas className={className} />;
  return <div className="connexion"><a className={'pan blanc google ' + className} href={api.lienConnexion(ici)}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-2 3.3-4.8 3.3-8.2z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.6l-3.6-2.8c-1 .7-2.3 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.100v2.900A11 11 0 0 0 12 23z" /><path fill="#FBBC05" d="M5.800 14.200a6.600 6.600 0 0 1 0-4.300V7H2.100a11 11 0 0 0 0 10z" /><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.600 4.200 1.600l3.200-3.100A11 11 0 0 0 2.100 7l3.700 2.900C6.700 7.300 9.100 5.400 12 5.400z" /></svg>{children}</a><InfoCompte />
    {parCode && PAR_CODE && (code ? <CodeOrdi /> : <button type="button" className="lien" onClick={() => setCode(true)}>Google est bloqué ici ? Utilise ton téléphone</button>)}</div>;
}
