// Amis : on le devient en terminant un défi ensemble. Un ami voit le pseudo et la photo, rien d'autre.
import { photo, versionPhoto, type User } from './compte.ts'; import { partie } from './defis.ts'; import { Refus, type Env } from './outils.ts';

/** À exécuter juste après la fin d'un défi. Un ami retiré revient si un défi créé depuis est allé au bout ; un blocage ne bouge jamais. */
export const lier = (env: Env, id: string) => ([['hote_id', 'invite_id'], ['invite_id', 'hote_id']] as const).map(([x, y]) => env.DB.prepare(
  `INSERT INTO amities (user_id, ami_id, etat, maj) SELECT ${x}, ${y}, 'ami', cree FROM defis WHERE id = ? AND statut = 'termine' AND hote_id IN (SELECT id FROM users) AND invite_id IN (SELECT id FROM users)
   ON CONFLICT (user_id, ami_id) DO UPDATE SET etat = 'ami', maj = excluded.maj WHERE etat = 'retire' AND maj < excluded.maj`).bind(id));
export const photoAmi = (id: string, url: string | null) => url ? `/api/amis/${id}/photo?v=${versionPhoto(url)}` : null;
const AMIS = `FROM amities x JOIN amities y ON y.user_id = x.ami_id AND y.ami_id = x.user_id AND y.etat = 'ami' JOIN users u ON u.id = x.ami_id WHERE x.user_id = ? AND x.etat = 'ami'`;

export async function lister(env: Env, u: User) {
  const [A, B, S] = await env.DB.batch([
    env.DB.prepare(`SELECT u.id, u.pseudo, CASE WHEN u.photo_visible THEN u.photo END photo ${AMIS} LIMIT 200`).bind(u.id),
    env.DB.prepare(`SELECT u.id, u.pseudo FROM amities x JOIN users u ON u.id = x.ami_id WHERE x.user_id = ? AND x.etat = 'bloque' LIMIT 200`).bind(u.id),
    env.DB.prepare(`SELECT CASE WHEN hote_id = ?1 THEN invite_id ELSE hote_id END autre, COUNT(*) joues, SUM(gagnant = CASE WHEN hote_id = ?1 THEN 'a' ELSE 'b' END) gagnes, SUM(gagnant = CASE WHEN hote_id = ?1 THEN 'b' ELSE 'a' END) perdus, SUM(gagnant = 'nul') egalites, MAX(fini_le) dernier
      FROM defis WHERE (hote_id = ?1 OR invite_id = ?1) AND statut = 'termine' GROUP BY 1`).bind(u.id),
  ]) as [D1Result<{ id: string; pseudo: string; photo: string | null }>, D1Result<{ id: string; pseudo: string }>, D1Result<{ autre: string | null; joues: number; gagnes: number; perdus: number; egalites: number; dernier: number }>];
  const bilans = new Map(S.results.map(({ autre, dernier, ...b }) => [autre, { b, dernier }]));
  return {
    amis: A.results.map(a => { const x = bilans.get(a.id); return { id: a.id, pseudo: a.pseudo, photo: photoAmi(a.id, a.photo), bilan: x?.b ?? { joues: 0, gagnes: 0, perdus: 0, egalites: 0 }, dernier: x?.dernier ?? null }; }).sort((a, b) => (b.dernier ?? 0) - (a.dernier ?? 0)),
    bloques: B.results,
  };
}
export async function photoDe(env: Env, u: User, id: string) { return photo((await env.DB.prepare(`SELECT u.photo ${AMIS} AND x.ami_id = ? AND u.photo_visible`).bind(u.id, id).first<{ photo: string | null }>())?.photo ?? null, env); }

export async function changer(env: Env, u: User, id: string, action: unknown) {
  const A: Record<string, [string, string]> = { retirer: ['retire', `= 'ami'`], bloquer: ['bloque', `<> 'bloque'`], debloquer: ['ami', `= 'bloque'`] }; if (typeof action !== 'string' || !Object.hasOwn(A, action)) throw new Refus('requete_invalide');
  const [etat, avant] = A[action]!, t = Date.now();
  const w = await env.DB.prepare(`UPDATE amities SET etat = ?, maj = ? WHERE user_id = ? AND ami_id = ? AND etat ${avant}`).bind(etat, t, u.id, id).run();
  if (!w.meta.changes && !await env.DB.prepare('SELECT 1 FROM amities WHERE user_id = ? AND ami_id = ? AND etat = ?').bind(u.id, id, etat).first()) throw new Refus('introuvable');
  if (action === 'debloquer') return;
  const L = await env.DB.prepare(`UPDATE defis SET statut = CASE WHEN hote_id = ?1 THEN 'annule' ELSE 'refuse' END, fini_le = ?3 WHERE statut = 'attente' AND ((hote_id = ?1 AND pour = ?2) OR (hote_id = ?2 AND pour = ?1)) RETURNING id, mode`).bind(u.id, id, t).all<{ id: string; mode: string }>();
  for (const l of L.results) if (l.mode === 'direct') await partie(env, l.id).rafraichir(l.id);
}
