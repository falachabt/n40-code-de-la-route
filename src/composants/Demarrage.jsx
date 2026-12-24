'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { demarrer } from '../lib/etat.js';
import { suivreCalme } from '../lib/calme.js';
import { demarrerCompte } from '../lib/compte.js';
const Arrivee = dynamic(() => import('./Arrivee.jsx'), { ssr: false });
/* Lit la progression de l'appareil dès que la page est vivante. */
export default function Demarrage() {
  const [apporte, setApporte] = useState(false);
  useEffect(() => { demarrer(); suivreCalme(); demarrerCompte(); document.documentElement.classList.add('pret'); setApporte(location.hash.startsWith('#n40=')); }, []);
  return apporte ? <Arrivee /> : null;
}
