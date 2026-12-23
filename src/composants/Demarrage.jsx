'use client';
import { useEffect } from 'react';
import { demarrer } from '../lib/etat.js';
import { suivreCalme } from '../lib/calme.js';
import { demarrerCompte } from '../lib/compte.js';
/* Lit la progression de l'appareil dès que la page est vivante. */
export default function Demarrage() { useEffect(() => { demarrer(); suivreCalme(); demarrerCompte(); document.documentElement.classList.add('pret'); }, []); return null; }
