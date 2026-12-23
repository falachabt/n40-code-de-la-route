'use client';
import { useEffect } from 'react';
import { demarrer } from '../lib/etat.js';
/* Lit la progression de l'appareil dès que la page est vivante. */
export default function Demarrage() { useEffect(() => { demarrer(); document.documentElement.classList.add('pret'); }, []); return null; }
