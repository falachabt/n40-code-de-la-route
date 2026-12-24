import { LECONS } from '../moteur/data/cours.js';
import CATALOGUE from '../moteur/data/catalogue.js';
import { MODULES, lienModule } from '../lib/conduite.js';
import { SITE } from '../lib/seo.jsx';
import { PAGES } from '../vitrine/pages.js';
import { lienLecon, lienPanneau } from '../lib/adresses.js';
export default function sitemap() { return ['', ...PAGES.map(p => p.chemin), '/cours', '/conduire', ...MODULES.map(m => lienModule(m.id)), '/series', '/defis', '/question-du-jour', '/panneaux', '/distance-arret', '/infos', '/confidentialite', '/cookies', ...LECONS.map(l => lienLecon(l.id)), ...CATALOGUE.map(c => lienPanneau(c[0]))].map(p => ({ url: SITE + p })); }
