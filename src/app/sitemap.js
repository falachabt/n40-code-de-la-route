import { LECONS } from '../moteur/data/cours.js';
import CATALOGUE from '../moteur/data/catalogue.js';
import { SITE } from '../lib/seo.jsx';
import { PAGES } from '../vitrine/pages.js';
import { lienLecon, lienPanneau } from '../lib/adresses.js';
export default function sitemap() { return ['', ...PAGES.map(p => p.chemin), '/cours', '/series', '/examens', '/defis', '/question-du-jour', '/panneaux', '/distance-arret', '/infos', '/confidentialite', ...LECONS.map(l => lienLecon(l.id)), ...CATALOGUE.map(c => lienPanneau(c[0]))].map(p => ({ url: SITE + p })); }
