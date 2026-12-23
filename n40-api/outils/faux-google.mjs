// Faux Google pour les essais locaux : une page avec deux comptes, aucun mot de passe. Jamais utilisé en ligne.
import { createServer } from 'node:http'; import { createHash } from 'node:crypto';
const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), html = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export function fauxGoogle(port, { client = 'essai', secret = 'essai-local', triche = {} } = {}) {
  const codes = new Map();
  return new Promise(ok => { const s = createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), P = u.searchParams;
    if (u.pathname === '/auth') {
      const qui = P.get('qui'), r = new URL(P.get('redirect_uri'));
      if (!qui) { res.setHeader('Content-Type', 'text/html; charset=utf-8'); return res.end(`<meta name="viewport" content="width=device-width"><body style="font:18px system-ui;padding:32px"><h1>Faux Google (essai local)</h1>${['Awa', 'Benny', 'non'].map(n => `<p><a href="/auth?${html(P)}&amp;qui=${n}">${n === 'non' ? 'Annuler' : n}</a></p>`).join('')}`); }
      r.searchParams.set('state', P.get('state')); if (qui === 'non') r.searchParams.set('error', 'access_denied');
      else { const c = createHash('sha256').update(Math.random() + qui).digest('hex'); codes.set(c, { qui, nonce: P.get('nonce'), defi: P.get('code_challenge'), retour: P.get('redirect_uri') }); r.searchParams.set('code', c); }
      res.writeHead(302, { Location: r.href }); return res.end();
    }
    if (u.pathname === '/token') {
      let t = ''; for await (const m of req) t += m; const F = new URLSearchParams(t), c = codes.get(F.get('code')); codes.delete(F.get('code'));
      const bon = c && F.get('client_id') === client && F.get('client_secret') === secret && F.get('redirect_uri') === c.retour && createHash('sha256').update(F.get('code_verifier') ?? '').digest('base64url') === c.defi;
      if (!bon) { res.writeHead(400); return res.end('{"error":"invalid_grant"}'); }
      const j = { iss: 'https://accounts.google.com', aud: client, sub: 'g-' + c.qui, given_name: c.qui, name: c.qui + ' NOM', picture: `http://127.0.0.1:${port}/photo-${encodeURIComponent(c.qui)}`, nonce: c.nonce, exp: Math.floor(Date.now() / 1000) + 3600, ...(triche[c.qui] ?? {}) };
      res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ access_token: 'x', id_token: `${b({ alg: 'RS256' })}.${b(j)}.signature` }));
    }
    if (u.pathname.startsWith('/photo-')) { res.setHeader('Content-Type', 'image/png'); return res.end(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')); }
    res.writeHead(404); res.end();
  }).listen(port, '127.0.0.1', () => ok(s)); });
}
