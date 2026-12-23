// Prépare, côté serveur, les questions montrées dans les pages : la banque entière n'est jamais envoyée au visiteur.
import * as B from '../moteur/js/banque.js';
const reponses = q => B.ordreReponses(q, 0).map(k => ({ t: q.a[k], ok: q.ok.includes(k) }));
const trouver = id => { const q = B.question(id); if (!q) throw new Error('question introuvable : ' + id); return q; };
export const poser = (id, plus = {}) => { const q = trouver(id); return { id, q: q.q, rep: reponses(q), x: q.x, ref: q.ref, ...plus }; };
export const surScene = (id, scene, alt, plus) => poser(id, { scene, alt, spec: { ...B.SCENES[scene], ...plus } });
export const carrefour = (id, alt) => { const q = trouver(id); return poser(id, { scene: id, alt, spec: q.v }); };
export const COMPTE = { questions: B.TOUTES.length, ecrites: B.ECRITES.length, panneaux: B.CATALOGUE.length, scenes: Object.keys(B.SCENES).length };
export const { deTheme, REPARTITION, CATALOGUE, FAMILLES } = B;
