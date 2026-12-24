// Une question dont l'énoncé ou une réponse a changé perd son enregistrement : la voix de l'appareil la lit en entier, jamais un ancien texte.
// scripts/voix-textes.json garde l'empreinte de ce qui a été enregistré ; à compléter avec chaque nouvel enregistrement.
// Lancé avant chaque construction du site : corriger un texte dans src/moteur/data suffit.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ECRITES } from '../src/moteur/js/banque.js';
const VOIX = new URL('../src/lib/voix.json', import.meta.url), DITS = JSON.parse(readFileSync(new URL('voix-textes.json', import.meta.url))), brut = readFileSync(VOIX, 'utf8'), voix = JSON.parse(brut);
export const dit = q => createHash('sha256').update(JSON.stringify([q.q, q.a])).digest('hex').slice(0, 10);
const Q = new Map(ECRITES.map(q => [q.id, q]));
voix.ids = Object.keys(DITS).filter(id => Q.has(id) && dit(Q.get(id)) === DITS[id]);
const neuf = JSON.stringify(voix) + '\n'; if (neuf !== brut) writeFileSync(VOIX, neuf);
console.log(`${voix.ids.length} questions lues par la voix enregistrée, sur ${Object.keys(DITS).length} enregistrées.`);
