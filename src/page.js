import { TRAJETS } from './trajets.js';
import { jouer } from './jeu.js'; const j = jouer(document.getElementById('jeu'), { base: './' }); if (/[?&]essai/.test(location.search)) { window.J = j; window.JOUER = jouer; window.SITS = { find: f => J.prog.modules.flatMap(m => m.situations).find(f) }; window.TR = Object.fromEntries(TRAJETS.map(t => [t.id, t])); }
