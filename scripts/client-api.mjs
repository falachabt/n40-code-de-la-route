// Tire src/lib/client-api.js de n40-api/client/n40.ts (types retirés). À relancer quand le client change.
import { readFileSync, writeFileSync } from 'node:fs'; import { stripTypeScriptTypes } from 'node:module';
const r = f => new URL('../' + f, import.meta.url), c = stripTypeScriptTypes(readFileSync(r('n40-api/client/n40.ts'), 'utf8')).replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');
writeFileSync(r('src/lib/client-api.js'), '// Produit par scripts/client-api.mjs à partir de n40-api/client/n40.ts. Ne pas modifier ici.\n' + c);
