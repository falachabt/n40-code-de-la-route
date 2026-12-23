import { LECONS } from '../moteur/data/cours.js';
import CATALOGUE from '../moteur/data/catalogue.js';
const SITE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
export default function sitemap() { return ['', '/cours', '/series', '/examens', '/defis', '/panneaux', '/distance-arret', '/infos', ...LECONS.map(l => '/cours/' + l.id), ...CATALOGUE.map(c => '/panneaux/' + c[0])].map(p => ({ url: SITE + p })); }
