'use client';
import { useEffect } from 'react';
import { COMPTES, oublierAvis, useCompte } from '../lib/compte.js';
import Ico from './Ico.jsx';
export default function Avis() {
  const { avis } = useCompte(); useEffect(() => { if (!avis) return; const t = setTimeout(oublierAvis, 7000); return () => clearTimeout(t); }, [avis]);
  return COMPTES && avis ? <div className="avis" role="status"><p>{avis}</p><button type="button" onClick={oublierAvis} aria-label="Fermer"><Ico n="fermer" /></button></div> : null;
}
