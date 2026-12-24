import { EDITEUR } from '../lib/legal.js';
// Les pages d'entrée du site, en un seul endroit : menu, pied de page, sitemap.
export const PAGES = [
  { chemin: '/examen-blanc-code-de-la-route', court: 'Examen blanc' },
  { chemin: '/test-panneaux-code-de-la-route', court: 'Test des panneaux' },
  { chemin: '/test-priorites-code-de-la-route', court: 'Test des priorités' },
  { chemin: '/test-code-de-la-route-par-theme', court: 'Test par thème' },
  { chemin: '/passer-le-code-de-la-route', court: 'Passer le code' }
];
// Bas de page, « À propos ». Les mentions légales s'ajoutent toutes seules dès que l'éditeur est rempli dans lib/legal.js.
export const LEGAL = [['/confidentialite', 'Confidentialité'], ['/cookies', 'Cookies'], ...(EDITEUR ? [['/mentions-legales', 'Mentions légales']] : []), ['/infos', 'Sources et limites']];
