import { TRAJETS, Itineraire } from './trajets.js';
import { jouer } from './jeu.js'; import { hauteur } from './relief.js';
const boite = document.getElementById('jeu'), essai = /[?&]essai/.test(location.search); let j;
const ouvrir = (o = {}) => { j = jouer(boite, { base: './', surCol: (S, facon) => { j.detruire(); ouvrir({ col: 1, depuis: S, facon }); }, ...o }); if (essai) window.J = j; }; ouvrir(/[?&]col/.test(location.search) ? { col: 1 } : {});
if (essai) { window.JOUER = jouer; window.HAUT = hauteur; window.Itineraire = Itineraire; window.SITS = { find: f => j.prog.modules.flatMap(m => m.situations).find(f) }; window.TR = Object.fromEntries(TRAJETS.map(t => [t.id, t])); }
