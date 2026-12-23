// Appareils connectés, et connexion par code : l'ordinateur affiche un code, le téléphone déjà connecté avec Google confirme.
import { ouvrirSession, type User } from './compte.ts';
import { aleatoire, cookie, empreinte, hasard, poserCookie, Refus, type Env } from './outils.ts';

const LIAISON = '__Host-n40-appareil', DUREE = 600, MAX_OUVERTES = 2000, LETTRES = 'BCDFGHJKMNPQRSTVWXZ23456789';                                   // ni voyelles, ni signes qui se confondent
export const joli = (c: string) => c.slice(0, 4) + '-' + c.slice(4);
export function lireCode(x: unknown): string {
  const c = typeof x === 'string' && x.length < 40 ? x.toUpperCase().replace(/[^A-Z0-9]/g, '') : ''; if (c.length !== 8 || [...c].some(l => !LETTRES.includes(l))) throw new Refus('code_inconnu'); return c;
}
/** Seulement depuis une session ouverte avec Google : un appareil relié par code ne peut pas prendre la main sur le compte. */
export const exigerGoogle = (u: User) => { if (u.session !== 'google') throw new Refus('google_requis'); };

export async function commencer(env: Env, nom: string) {
  const secret = aleatoire(), code = Array.from({ length: 8 }, () => LETTRES[hasard(LETTRES.length)]).join(''), t = Date.now();
  const [, w] = await env.DB.batch([
    env.DB.prepare('DELETE FROM liaisons WHERE expire < ?').bind(t),
    env.DB.prepare(`INSERT INTO liaisons (secret, code, nom, etat, cree, expire) SELECT ?, ?, ?, 'attente', ?, ? WHERE (SELECT COUNT(*) FROM liaisons WHERE expire > ?) < ? ON CONFLICT DO NOTHING`).bind(await empreinte(secret), code, nom, t, t + DUREE * 1000, t, MAX_OUVERTES),
  ]);
  if (!w!.meta.changes) throw new Refus('trop_de_requetes');
  return { corps: { code: joli(code), lien: `${env.SITE}/appareil?code=${joli(code)}`, expire: t + DUREE * 1000, intervalle_ms: 3000 }, cookie: poserCookie(LIAISON, secret, DUREE) };
}
export const secretDe = (req: Request) => { const s = cookie(req, LIAISON); return s && /^[\w-]{43}$/.test(s) ? s : null; };
export async function attendre(req: Request, env: Env, nom: string): Promise<{ etat: 'attente' | 'ok' | 'refuse' | 'expire'; cookies: string[] }> {
  const s = secretDe(req), fini = [poserCookie(LIAISON, '', 0)]; if (!s) return { etat: 'expire', cookies: [] }; const h = await empreinte(s), t = Date.now();
  // Le retrait et la lecture ne font qu'un : deux demandes en même temps n'ouvrent qu'une session.
  const l = await env.DB.prepare(`DELETE FROM liaisons WHERE secret = ? AND etat <> 'attente' AND expire > ? RETURNING etat, user_id`).bind(h, t).first<{ etat: string; user_id: string | null }>();
  if (l?.etat === 'accepte' && l.user_id) return { etat: 'ok', cookies: [...fini, await ouvrirSession(env, req, l.user_id, 'code', nom)] };
  if (l) return { etat: 'refuse', cookies: fini };
  return await env.DB.prepare('SELECT 1 FROM liaisons WHERE secret = ? AND expire > ?').bind(h, t).first() ? { etat: 'attente', cookies: [] } : { etat: 'expire', cookies: fini };
}
export async function voir(env: Env, code: unknown) {
  const l = await env.DB.prepare(`SELECT nom, cree FROM liaisons WHERE code = ? AND etat = 'attente' AND expire > ?`).bind(lireCode(code), Date.now()).first<{ nom: string; cree: number }>(); if (!l) throw new Refus('code_inconnu'); return l;
}
export async function confirmer(env: Env, u: User, code: unknown, accepter: unknown) {
  if (typeof accepter !== 'boolean') throw new Refus('requete_invalide');
  const w = await env.DB.prepare(`UPDATE liaisons SET etat = ?, user_id = ? WHERE code = ? AND etat = 'attente' AND expire > ?`).bind(accepter ? 'accepte' : 'refuse', accepter ? u.id : null, lireCode(code), Date.now()).run(); if (!w.meta.changes) throw new Refus('code_inconnu');
}

export async function lister(env: Env, u: User) {          // l'identifiant public est un bout d'empreinte : il ne permet pas de se connecter
  const L = await env.DB.prepare('SELECT substr(jeton, 1, 22) id, nom, type, cree, vu FROM sessions WHERE user_id = ? AND expire > ? ORDER BY COALESCE(vu, cree) DESC, cree DESC').bind(u.id, Date.now()).all<{ id: string; nom: string | null; type: string; cree: number; vu: number | null }>();
  return L.results.map(s => ({ id: s.id, nom: s.nom ?? 'Appareil', type: s.type, cree: s.cree, vu: s.vu ?? s.cree, actuel: s.id === u.jeton.slice(0, 22) }));
}
export async function retirer(env: Env, u: User, id: string) {
  if (!/^[\w-]{22}$/.test(id)) throw new Refus('introuvable'); const actuel = id === u.jeton.slice(0, 22); if (!actuel) exigerGoogle(u);
  const w = await env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND substr(jeton, 1, 22) = ?').bind(u.id, id).run(); if (!w.meta.changes) throw new Refus('introuvable'); return actuel;
}
