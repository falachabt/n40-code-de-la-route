import { SLUG_LECON, SLUG_PANNEAU, lienLecon, lienPanneau } from './src/lib/adresses.js';
/* API_N40 : adresse du serveur des comptes et des défis à deux. Sans elle, le site marche en mode invité et n'appelle rien. */
const API = process.env.API_N40?.replace(/\/$/, '');
const fixe = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
const securite = [
  { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' }, { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Content-Security-Policy', value: `default-src 'self'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://n40code.fr${API ? ' ' + API.replace(/^http/, 'ws') : ''}${process.env.NODE_ENV === 'development' ? ' ws:' : ''}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` }
];
// Premières adresses des leçons et des panneaux (/cours/L1, /panneaux/AB4) : elles mènent aux nouvelles.
const anciennes = [...Object.keys(SLUG_LECON).map(id => ({ source: '/cours/' + id, destination: lienLecon(id), permanent: true })), ...Object.keys(SLUG_PANNEAU).map(c => ({ source: '/panneaux/' + c, destination: lienPanneau(c), permanent: true }))];
export default {
  poweredByHeader: false, reactStrictMode: true,
  env: { COMPTES: API ? '1' : '', VERSION: process.env.VERCEL_GIT_COMMIT_SHA ?? 'local' },                       // allume les écrans de compte et de défi à deux
  async headers() { return [{ source: '/:p*', headers: securite }, { source: '/panneaux/:f*.svg', headers: fixe }, { source: '/panneaux.json', headers: fixe }, { source: '/polices/:f*', headers: fixe }, { source: '/voix/:f*', headers: fixe }, { source: '/blender/:f*', headers: fixe }, { source: '/conduite/:f*', headers: fixe }, { source: '/vitrine/:f*', headers: fixe }, { source: '/vues/:f*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] }, { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] }]; },
  async redirects() { return [{ source: '/:p*', has: [{ type: 'host', value: 'www.n40code.fr' }], destination: 'https://n40code.fr/:p*', permanent: true }, ...anciennes]; },
  async rewrites() { return API ? [{ source: '/api/:p*', destination: `${API}/api/:p*` }] : []; }
};
