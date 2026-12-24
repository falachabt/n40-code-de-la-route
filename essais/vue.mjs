// node vue.mjs page.html l,h "js" sortie.png ...
import { ouvrir } from './nav.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
export const D = process.env.PUB ?? '/root/jeu/site/public'; const TY = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.bin': 'application/octet-stream', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2' };
export const serveur = () => http.createServer((q, r) => { let f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!f.startsWith(D) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TY[path.extname(f)] ?? 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(0);
if (process.argv[1].endsWith('vue.mjs')) {
  const [page, dim, ...A] = process.argv.slice(2), [w, h] = dim.split(',').map(Number), s = serveur(), b = await ouvrir(), g = await b.newPage({ viewport: { width: w, height: h } }); g.on('console', m => console.log('>', m.text().slice(0, 1500))); g.on('pageerror', e => console.log('ERREUR', e.message));
  await g.goto(`http://127.0.0.1:${s.address().port}/${page}`); await g.waitForFunction('window.pret', null, { timeout: 50000 }).catch(() => console.log('pas prêt')); for (let i = 0; i + 1 < A.length; i += 2) { const v = await g.evaluate(A[i]); if (v != null) console.log(JSON.stringify(v).slice(0, 400)); if (A[i + 1] !== '-') await g.screenshot({ path: A[i + 1] }); } await b.close(); s.close();
}
