// npm run dev : service sur http://localhost:8787, faux Google sur 8788, site attendu sur http://localhost:3000 (ou SITE=…).
import { fauxGoogle } from './faux-google.mjs'; import { demarrer } from './serveur-local.mjs';
await fauxGoogle(8788); const s = await demarrer({ port: 8787, google: 8788, site: process.env.SITE ?? 'http://localhost:3000', dossier: '.wrangler/local', visible: true });
console.log('Prêt : http://localhost:8787'); for (const x of ['SIGINT', 'SIGTERM']) process.on(x, () => { s.arreter(); process.exit(0); });
