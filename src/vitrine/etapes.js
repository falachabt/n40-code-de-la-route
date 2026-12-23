import { ETAPES } from '../moteur/data/cours.js';
import { lienLecon } from '../lib/adresses.js';
import { deTheme } from '../moteur/js/banque.js';
const VUES = { L: 'stopVoit', C: 'campNuit', R: 'tunnel', U: 'rueEcole', D: 'probatoire', A: 'campAccident', P: 'ruePortiere', M: 'campPanne', S: 'coffre', E: 'recharge' };
export const etapes = () => ETAPES.map(e => ({ id: e.id, ville: e.ville, km: e.km, titre: e.titre, n: e.lecons.length, scene: VUES[e.id], lien: lienLecon(e.lecons[0].id), questions: deTheme(e.id).length, lecons: e.lecons.map(l => ({ titre: l.titre, lien: lienLecon(l.id) })) }));
