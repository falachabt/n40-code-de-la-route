// Connexion Google (code d'autorisation, PKCE, state, nonce) et sessions.
import { aleatoire, cookie, debase64url, empreinte, json, nomAppareil, poserCookie, Refus, type Env } from './outils.ts';

const SESSION = '__Host-n40', DEPART = '__Host-n40-google', JOUR = 864e5, DUREE = { google: 60 * 86400, code: 30 * 86400 };
/** `jeton` : empreinte de la session, à usage interne. Ce qui part au navigateur est `public_`. */
export interface User { id: string; pseudo: string; cree: number; photo: string | null; visible: boolean; session: 'google' | 'code'; jeton: string }
export const versionPhoto = (url: string) => url.slice(-12).replace(/\W/g, '');
export const public_ = (u: User) => ({ id: u.id, pseudo: u.pseudo, cree: u.cree, photo: u.photo ? '/api/moi/photo?v=' + versionPhoto(u.photo) : null, photo_visible: u.visible, session: u.session });

export async function quiEstLa(req: Request, env: Env, ctx: ExecutionContext): Promise<User | null> {
  const j = cookie(req, SESSION); if (!j || !/^[\w-]{43}$/.test(j)) return null; const t = Date.now(), h = await empreinte(j);
  const l = await env.DB.prepare('SELECT u.id, u.pseudo, u.cree, u.photo, u.photo_visible, s.type session, s.vu, s.expire FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.jeton = ? AND s.expire > ?').bind(h, t).first<User & { photo_visible: number; expire: number; vu: number | null }>();
  if (!l) return null;
  if (t - (l.vu ?? 0) > JOUR) ctx.waitUntil(env.DB.batch([env.DB.prepare('UPDATE sessions SET vu = ?, expire = ? WHERE jeton = ?').bind(t, t + DUREE[l.session] * 1000, h), env.DB.prepare('UPDATE users SET vu = ? WHERE id = ?').bind(t, l.id)]));                 // notée et prolongée au plus une fois par jour
  return { id: l.id, pseudo: l.pseudo, cree: l.cree, photo: l.photo, visible: !!l.photo_visible, session: l.session, jeton: h };
}
export const prolonger = (req: Request, u: User): Record<string, string> => { const j = cookie(req, SESSION); return j ? { 'Set-Cookie': poserCookie(SESSION, j, DUREE[u.session]) } : {}; };
/** Ouvre une session, ferme celle que ce navigateur avait peut-être déjà, et rend le cookie à poser. */
export async function ouvrirSession(env: Env, req: Request, user: string, type: 'google' | 'code', nom: string) {
  const t = Date.now(), jeton = aleatoire(), ancien = cookie(req, SESSION);
  await env.DB.batch([
    ...(ancien ? [env.DB.prepare('DELETE FROM sessions WHERE jeton = ?').bind(await empreinte(ancien))] : []),
    env.DB.prepare('INSERT INTO sessions (jeton, user_id, cree, expire, type, nom, vu) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(await empreinte(jeton), user, t, t + DUREE[type] * 1000, type, nom, t),
    env.DB.prepare('UPDATE users SET vu = ? WHERE id = ?').bind(t, user),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND jeton NOT IN (SELECT jeton FROM sessions WHERE user_id = ? ORDER BY cree DESC LIMIT 10)').bind(user, user),
  ]);
  return poserCookie(SESSION, jeton, DUREE[type]);
}

const domainePhoto = (h: string, env: Env) => h === 'googleusercontent.com' || h.endsWith('.googleusercontent.com') || h === env.PHOTOS;
function photoSure(x: unknown, env: Env) { try { const u = new URL(x as string); return typeof x === 'string' && x.length < 500 && (u.protocol === 'https:' || u.host === env.PHOTOS) && !u.username && domainePhoto(u.host, env) ? u.href : null; } catch { return null; } }
/** La photo passe par nous : le navigateur n'appelle pas Google, ce qui marche aussi sur un réseau fermé. */
export async function photo(adresse: string | null, env: Env) {
  const url = photoSure(adresse, env); if (!url) throw new Refus('introuvable');
  const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(6000) }).catch(() => null), type = r?.headers.get('Content-Type')?.split(';')[0]?.trim() ?? '';
  if (!r?.ok || !/^image\/(jpeg|png|webp|gif)$/.test(type) || +(r.headers.get('Content-Length') ?? 0) > 1e6) throw new Refus('introuvable');
  const image = await r.arrayBuffer(); if (image.byteLength > 1e6) throw new Refus('introuvable');
  const h = new Headers(json(null).headers); h.set('Content-Type', type); h.set('Cache-Control', 'private, max-age=86400'); return new Response(image, { headers: h });
}
export const oublier = { 'Set-Cookie': poserCookie(SESSION, '', 0) };
export async function deconnecter(req: Request, env: Env, partout: boolean, user: User | null) {
  const j = cookie(req, SESSION); if (partout && user) await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id).run();
  else if (j) await env.DB.prepare('DELETE FROM sessions WHERE jeton = ?').bind(await empreinte(j)).run();
}

export function lirePseudo(x: unknown): string {
  const s = typeof x === 'string' ? x.normalize('NFC').replace(/’/g, "'").replace(/\s+/g, ' ').trim() : '';
  if ([...s].length < 2 || [...s].length > 20 || !/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '._-]*$/u.test(s) || /\p{M}{3,}/u.test(s)) throw new Refus('pseudo_invalide'); return s;
}
const pseudoDe = (prenom: unknown) => { try { return lirePseudo(typeof prenom === 'string' ? [...prenom].slice(0, 20).join('') : ''); } catch { return 'Conducteur'; } };

// `retour` ne peut mener que sur le site lui-même.
function cheminSur(r: string | null, env: Env) {
  if (!r || r.length > 300 || !r.startsWith('/') || /[\\\x00-\x1f]/.test(r)) return '/';
  try { const u = new URL(r, env.SITE); return u.origin === env.SITE && !u.pathname.startsWith('//') && !u.pathname.startsWith('/api/') ? u.pathname + u.search : '/'; } catch { return '/'; }
}
const aller = (url: string, ...cookies: string[]) => { const h = new Headers({ Location: url, 'Cache-Control': 'private, no-store', 'CDN-Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }); for (const c of cookies) h.append('Set-Cookie', c); return new Response(null, { status: 302, headers: h }); };
const AUTRES = ['https://n40-code.vercel.app'];
const siteDe = (req: Request, env: Env) => { try { const o = new URL(req.headers.get('Referer') ?? '').origin; return o === env.SITE || AUTRES.includes(o) ? o : env.SITE; } catch { return env.SITE; } };
const adresseRetour = (site: string) => site + '/api/auth/google/retour';

export async function partir(req: Request, url: URL, env: Env) { const site = siteDe(req, env);
  const state = aleatoire(24), nonce = aleatoire(24), verif = aleatoire(48), retour = cheminSur(url.searchParams.get('retour'), env);
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) { const u = new URL(retour, site); u.searchParams.set('connexion', 'erreur'); return aller(u.href); }                    // accès Google pas encore réglé
  const g = new URL(env.GOOGLE_AUTORISATION ?? 'https://accounts.google.com/o/oauth2/v2/auth');
  g.search = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: adresseRetour(site), response_type: 'code', scope: 'openid profile', state, nonce, code_challenge: await empreinte(verif), code_challenge_method: 'S256', prompt: 'select_account' }).toString();
  return aller(g.href, poserCookie(DEPART, [state, nonce, verif, encodeURIComponent(retour), encodeURIComponent(site)].join('~'), 600));
}

export async function revenir(req: Request, url: URL, env: Env) {
  const [state, nonce, verif, brut, siteBrut] = (cookie(req, DEPART) ?? '').split('~'); let site = env.SITE; try { const o = decodeURIComponent(siteBrut ?? ''); if (o === env.SITE || AUTRES.includes(o)) site = o; } catch { /* cookie abîmé */ } let retour = '/'; try { retour = cheminSur(decodeURIComponent(brut ?? '/'), env); } catch { /* cookie abîmé */ }
  const fin = (r: string, ...c: string[]) => { const u = new URL(retour, site); u.searchParams.set('connexion', r); return aller(u.href, poserCookie(DEPART, '', 0), ...c); };
  if (!state || !nonce || !verif || url.searchParams.get('state') !== state) return fin('erreur');                         // retour qui ne correspond à aucun départ de ce navigateur
  if (url.searchParams.get('error') === 'access_denied') return fin('refusee');
  const code = url.searchParams.get('code'); if (!code || code.length > 2000) return fin('erreur');
  let qui: { sub: string; prenom: unknown; photo: string | null };
  try {
    const r = await fetch(env.GOOGLE_JETON ?? 'https://oauth2.googleapis.com/token', { method: 'POST', signal: AbortSignal.timeout(8000), body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: adresseRetour(site), grant_type: 'authorization_code', code_verifier: verif }) });
    if (!r.ok) throw new Error('échange refusé ' + r.status);
    // Jeton reçu directement de Google en HTTPS avec notre secret : la signature n'a pas à être revérifiée (OpenID Connect Core, 3.1.3.7). Le contenu, si.
    const c = JSON.parse(debase64url((await r.json<{ id_token: string }>()).id_token.split('.')[1]!)) as Record<string, unknown>;
    if (!['https://accounts.google.com', 'accounts.google.com'].includes(c.iss as string) || c.aud !== env.GOOGLE_CLIENT_ID || c.nonce !== nonce || typeof c.exp !== 'number' || c.exp * 1000 < Date.now() || typeof c.sub !== 'string' || !c.sub || c.sub.length > 255) throw new Error('jeton inattendu');
    qui = { sub: c.sub, prenom: c.given_name, photo: photoSure(c.picture, env) };
  } catch (e) { console.error('connexion Google :', e instanceof Error ? e.message : 'échec'); return fin('erreur'); }
  await env.DB.prepare('INSERT INTO users (id, google_sub, pseudo, cree, photo) VALUES (?, ?, ?, ?, ?) ON CONFLICT (google_sub) DO UPDATE SET photo = excluded.photo').bind(aleatoire(16), qui.sub, pseudoDe(qui.prenom), Date.now(), qui.photo).run();
  const u = (await env.DB.prepare('SELECT id FROM users WHERE google_sub = ?').bind(qui.sub).first<{ id: string }>())!;
  return fin('ok', await ouvrirSession(env, req, u.id, 'google', nomAppareil(req)));
}
