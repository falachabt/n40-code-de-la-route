import { TRAJETS } from "./trajets.js";
import { jouer } from './jeu.js'; const j = jouer(document.getElementById('jeu'), { base: './' }); if (/[?&]essai/.test(location.search)) { window.J = j; window.TR = Object.fromEntries(TRAJETS.map(t => [t.id, t])); }
