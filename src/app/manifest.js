import { SITE } from '../lib/seo.jsx';
const ecran = (n, label) => ({ src: `/ecrans/${n}.webp`, sizes: '1080x2160', type: 'image/webp', form_factor: 'narrow', label });
export default function manifest() {
  return {
    id: '/route', name: 'N40, code de la route', short_name: 'N40', description: 'Leçons, séries, examens blancs et panneaux pour le permis B.', lang: 'fr', dir: 'ltr', categories: ['education'],
    start_url: '/route', scope: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#ffffff',
    icons: [{ src: '/icone-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icone-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icone-masque-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    screenshots: [ecran('route', 'Ta route, une borne par leçon'), ecran('question', 'Une question, vue du volant'), ecran('defis', 'Les défis, seul ou à deux')],
    shortcuts: [['Séries', '/series'], ['Examens', '/examens'], ['Défis', '/defis']].map(([name, url]) => ({ name, url, icons: [{ src: '/icone-192.png', sizes: '192x192' }] })),
    related_applications: [{ platform: 'webapp', url: SITE + '/manifest.webmanifest' }], prefer_related_applications: false
  };
}
