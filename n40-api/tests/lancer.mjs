import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const f = n => fileURLToPath(new URL(n, import.meta.url)); process.exit(spawnSync(process.execPath, ['--test', '--test-reporter=spec', '--test-concurrency=4', f('regles.mjs'), f('bout-en-bout.mjs')], { stdio: 'inherit' }).status ?? 1);
