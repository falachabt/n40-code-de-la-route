// Rien du site n'est gardé ici : chaque ouverture charge la dernière version. Une seule page est mise de côté, pour dire qu'il n'y a pas de réseau.
const BOITE = 'n40-hors-ligne-1';
addEventListener('install', e => { e.waitUntil(caches.open(BOITE).then(c => c.add(new Request('/hors-ligne.html', { cache: 'reload' })))); skipWaiting(); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(L => Promise.all(L.filter(n => n !== BOITE).map(n => caches.delete(n)))).then(() => clients.claim())); });
addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/hors-ligne.html').then(r => r ?? Response.error()))); });
