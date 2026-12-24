// L'onglet « Conduire » : les modules, les situations et les résultats gardés dans la progression.
import INDEX from '../conduite/index.json';
import { SLUG_LECON } from './adresses.js';
export const MODULES = INDEX.modules, MODULES_PRETS = MODULES.filter(m => m.situations.some(s => s.pret)), MODULES_BIENTOT = MODULES.filter(m => !MODULES_PRETS.includes(m));
export const SITUATIONS = MODULES.flatMap(m => m.situations.map(s => ({ ...s, module: m.id }))), PRETES = SITUATIONS.filter(s => s.pret);
export const FACONS = { code: ['Code', 'Boîte automatique. Tu t’occupes des règles.'], geste: ['Conduite', 'Boîte manuelle. Embrayage, vitesses, sans calcul de points.'], mixte: ['Les deux', 'Boîte manuelle, et les règles en plus.'] };
export const trouver = id => SITUATIONS.find(s => s.id === id), module = id => MODULES.find(m => m.id === id);
export const lienModule = id => '/conduire/' + id;
/* La façon choisie si la situation l'accepte, sinon celle que le programme conseille. */
export const faconDe = (s, f) => s.facons.includes(f) ? f : s.facons[0];
export const lienVolant = (s, f, retour) => '/volant?' + new URLSearchParams({ ...(s ? { s: s.id, f: faconDe(s, f) } : {}), ...(retour ? { r: retour } : {}) });
/* Résultats : voir noterConduite dans etat.js. */
export const essai = (etat, id) => etat.conduite.s?.[id], reussie = (etat, id) => !!essai(etat, id)?.r;
/* La prochaine à faire, dans l'ordre du programme : d'abord celles qui se jouent de la façon choisie. */
export const suivante = (etat, f, apres) => { const i = PRETES.findIndex(s => s.id === apres), L = [...PRETES.slice(i + 1), ...PRETES.slice(0, Math.max(0, i))].filter(s => !reussie(etat, s.id)); return L.find(s => s.facons.includes(f)) ?? L[0] ?? null; };
export const deLecon = id => (INDEX.lecons[id] ?? []).map(trouver).filter(s => s?.pret);          // la plus utile d'abord
/* Le jeu peut nommer une leçon par son identifiant (L3) ou par la fin de son adresse (savoir-qui-passe). */
export const adresseLecon = a => SLUG_LECON[a] ?? (Object.values(SLUG_LECON).includes(a) ? a : null);
/* Le dernier essai, s'il date de moins d'une heure : c'est lui que la leçon propose de reprendre. */
export const recent = (etat, adresse) => { const [id, x] = Object.entries(etat.conduite.s ?? {}).sort((a, b) => b[1].t - a[1].t)[0] ?? []; const s = trouver(id); return s?.pret && Date.now() - x.t < 36e5 && x.l?.includes(adresse) ? s : null; };
export const etatDe = x => !x ? null : x.r ? 'Réussie' : !x.fini ? 'À refaire' : `${x.d} point${x.d > 1 ? 's' : ''} perdu${x.d > 1 ? 's' : ''}`;
