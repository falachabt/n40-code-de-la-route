// Démarre le vrai service sur cette machine (base et parties locales) avec le faux Google.
import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ici = fileURLToPath(new URL('..', import.meta.url)), W = ici + 'node_modules/wrangler/bin/wrangler.js', env = { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true', CI: '1' };
export async function demarrer({ port, google, site, dossier, visible = false, plus = {} }) {
  const m = spawnSync(process.execPath, [W, 'd1', 'migrations', 'apply', 'n40', '--local', '--persist-to', dossier], { cwd: ici, env, encoding: 'utf8' }); if (m.status) throw new Error('base locale : ' + m.stdout + m.stderr);
  const vars = { SITE: site, GOOGLE_CLIENT_ID: 'essai', GOOGLE_CLIENT_SECRET: 'essai-local', GOOGLE_AUTORISATION: `http://127.0.0.1:${google}/auth`, GOOGLE_JETON: `http://127.0.0.1:${google}/token`, PHOTOS: `127.0.0.1:${google}`, ...plus };
  const p = spawn(process.execPath, [W, 'dev', '--local', '--ip', '127.0.0.1', '--port', port, '--inspector-port', port + 1000, '--persist-to', dossier, '--test-scheduled', ...Object.entries(vars).flatMap(([k, v]) => ['--var', `${k}:${v}`])], { cwd: ici, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let journal = ''; for (const s of [p.stdout, p.stderr]) s.on('data', d => { journal += d; if (visible) process.stdout.write(d); });
  for (let i = 0; i < 120; i++) { if (p.exitCode !== null) throw new Error('arrêt : ' + journal); try { if ((await fetch(`http://127.0.0.1:${port}/api/moi`)).ok) return { arreter: () => p.kill('SIGTERM'), journal: () => journal }; } catch { /* pas encore prêt */ } await new Promise(r => setTimeout(r, 250)); }
  p.kill(); throw new Error('ne démarre pas : ' + journal);
}
