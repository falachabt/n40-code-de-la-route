// Recopie la banque de questions du site dans src/banque.json. Lancé tout seul avant chaque mise en ligne du serveur (wrangler.jsonc).
// Usage : node outils/exporter-banque.mjs [dossier du site statique]
import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const site = resolve(process.argv[2] ?? new URL('../../src/moteur', import.meta.url).pathname);
const { TOUTES } = await import(pathToFileURL(site + '/js/banque.js').href);
const vus = new Set(), L = [];
for (const q of TOUTES) {
  const bon = q.id && !vus.has(q.id) && q.q && q.a?.length >= 2 && q.a.length <= 6 && q.ok?.length && q.ok.length < q.a.length && q.ok.every(i => q.a[i] !== undefined);
  if (!bon) { console.error('question écartée', q.id, q.q); process.exitCode = 1; continue; }
  vus.add(q.id); L.push({ id: q.id, t: q.t, le: q.le, q: q.q, a: q.a, ok: q.ok, x: q.x, v: q.v, ref: q.ref, g: q.pan ? 'pan' : q.gen ? 'gen' : 'ecr' });
}
writeFileSync(new URL('../src/banque.json', import.meta.url), '[\n' + L.map(q => JSON.stringify(q)).join(',\n') + '\n]\n');
console.log(L.length, 'questions exportées');
