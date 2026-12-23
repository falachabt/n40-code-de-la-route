import CATALOGUE from '../moteur/data/catalogue.js';
export const TITRES = new Map(CATALOGUE.map(c => [c[0], c[2]]));
