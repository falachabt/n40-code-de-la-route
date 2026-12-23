// Adresses lisibles des leçons et des panneaux : /cours/savoir-qui-passe, /panneaux/virage-a-droite-a1a
import { LECONS } from '../moteur/data/cours.js';
import CATALOGUE from '../moteur/data/catalogue.js';
const mots = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const couper = (s, n = 60) => s.length <= n ? s : s.slice(0, s.lastIndexOf('-', n));
export const SLUG_LECON = Object.fromEntries(LECONS.map(l => [l.id, mots(l.titre)]));
export const SLUG_PANNEAU = Object.fromEntries(CATALOGUE.map(c => [c[0], `${couper(mots(c[2]))}-${mots(c[0])}`]));
export const lienLecon = id => '/cours/' + SLUG_LECON[id], lienPanneau = code => '/panneaux/' + SLUG_PANNEAU[code];
