// Réglage « Animations » : éteint, tout le site se comporte comme si l'appareil demandait moins de mouvement.
// Les écrans et la 3D posent déjà cette question à matchMedia : on y répond ici, une seule fois, pour tous.
import * as E from './etat.js';
const REDUIT = '(prefers-reduced-motion: reduce)';
export function suivreCalme() {
  const vrai = window.matchMedia.bind(window), rien = () => { };
  window.matchMedia = q => q === REDUIT && E.etat.reg.calme ? { matches: true, media: q, onchange: null, addEventListener: rien, removeEventListener: rien, addListener: rien, removeListener: rien, dispatchEvent: () => false } : vrai(q);
  const poser = () => document.documentElement.classList.toggle('calme', !!E.etat.reg.calme); poser(); E.abonner(poser);
}
