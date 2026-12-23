import { correction, publique, THEMES, tirer, type QDefi } from './banque.ts'; import { issue, type Rep, type Role } from './jeu.ts'; import type { Servi, Vue } from './jeu.ts'; import type { User } from './compte.ts';
import { aleatoire, phrase, Refus, type Code, type Env, type Resultat } from './outils.ts';

const H = 36e5, INVITATION = { direct: 24 * H, differe: 7 * 24 * H }, PARTIE = INVITATION, MAX_ATTENTE = 10, MAX_JOUR = 30;
interface Ligne {
  id: string; code: string; mode: 'direct' | 'differe'; nb: number; theme: string; statut: string; hote_id: string | null; invite_id: string | null; hote: string | null; invite: string | null;
  cree: number; expire: number; a_repondu: number; a_score: number; a_fini: number; b_repondu: number; b_score: number; b_fini: number; gagnant: string | null; motif: string | null;
}
const COLONNES = 'd.id, d.code, d.mode, d.nb, d.theme, d.statut, d.hote_id, d.invite_id, d.cree, d.expire, d.a_repondu, d.a_score, d.a_fini, d.b_repondu, d.b_score, d.b_fini, d.gagnant, d.motif, h.pseudo hote, i.pseudo invite',
  DE = 'FROM defis d LEFT JOIN users h ON h.id = d.hote_id LEFT JOIN users i ON i.id = d.invite_id', FINIS = ['termine', 'refuse', 'annule', 'expire'];
const partie = (env: Env, id: string) => env.PARTIES.get(env.PARTIES.idFromName(id));
const ouvrir = <T>(r: Resultat<T>): T => { if ('code' in r) throw new Refus(r.code); return r.ok; };
const statut = (l: Ligne) => l.statut === 'attente' && l.expire <= Date.now() ? 'expire' : l.statut;

function vue(l: Ligne, r: Role) {
  const s = statut(l), fini = s === 'termine' || s === 'expire', o: Role = r === 'a' ? 'b' : 'a', monFini = !!l[`${r}_fini`];
  return {
    id: l.id, mode: l.mode, nb: l.nb, theme: l.theme, statut: s, role: r === 'a' ? 'hote' : 'invite',
    adversaire: r === 'b' || l.invite_id || l.b_repondu || (fini && l.gagnant) ? { pseudo: (r === 'a' ? l.invite : l.hote) ?? 'Compte supprimé' } : null,
    code: r === 'a' && s === 'attente' ? l.code : null, cree: l.cree, expire: l.expire,
    moi: { repondu: l[`${r}_repondu`], fini: monFini, score: l[`${r}_score`] }, autre: { fini: !!l[`${o}_fini`], score: fini || monFini ? l[`${o}_score`] : null },
    issue: issue(l.gagnant, r), motif: l.motif,
  };
}
const monRole = (l: Ligne, u: User): Role => { if (l.hote_id === u.id) return 'a'; if (l.invite_id === u.id) return 'b'; throw new Refus('introuvable'); };       // même réponse que si le défi n'existait pas
async function trouver(env: Env, id: string, u: User) {
  if (!/^[\w-]{22}$/.test(id)) throw new Refus('introuvable'); const l = await env.DB.prepare(`SELECT ${COLONNES} ${DE} WHERE d.id = ?`).bind(id).first<Ligne>(); if (!l) throw new Refus('introuvable'); return { l, r: monRole(l, u) };
}
const parCode = async (env: Env, code: string) => { const l = /^[\w-]{22}$/.test(code) ? await env.DB.prepare(`SELECT ${COLONNES} ${DE} WHERE d.code = ?`).bind(code).first<Ligne>() : null; if (!l) throw new Refus('introuvable'); return l; };
export const lireDefi = async (env: Env, id: string, u: User) => { const { l, r } = await trouver(env, id, u); return vue(l, r); };

export async function creer(env: Env, u: User, c: Record<string, unknown>) {
  const { mode, nb, theme = 'mixte' } = c; if ((mode !== 'direct' && mode !== 'differe') || typeof nb !== 'number' || ![10, 20, 40].includes(nb) || typeof theme !== 'string' || !THEMES.includes(theme) || (nb === 40 && theme !== 'mixte')) throw new Refus('requete_invalide');
  const t = Date.now(), id = aleatoire(16), code = aleatoire(16);
  // La limite est dans la requête elle-même : des créations simultanées ne peuvent pas la contourner.
  const w = await env.DB.prepare(`INSERT INTO defis (id, code, mode, nb, theme, statut, hote_id, cree, expire, questions) SELECT ?, ?, ?, ?, ?, 'attente', ?, ?, ?, ?
    WHERE (SELECT COUNT(*) FROM defis WHERE hote_id = ? AND cree > ? AND statut = 'attente' AND expire > ?) < ? AND (SELECT COUNT(*) FROM defis WHERE hote_id = ? AND cree > ?) < ?`)
    .bind(id, code, mode, nb, theme, u.id, t, t + INVITATION[mode], JSON.stringify(tirer(theme, nb)), u.id, t - 8 * 24 * H, t, MAX_ATTENTE, u.id, t - 24 * H, MAX_JOUR).run();
  if (!w.meta.changes) throw new Refus('trop_de_defis');
  return { defi: await lireDefi(env, id, u), lien: `${env.SITE}/defi/${code}` };
}
export async function lister(env: Env, u: User) {
  const L = await env.DB.prepare(`SELECT ${COLONNES} ${DE} WHERE d.id IN (SELECT id FROM (SELECT id, cree FROM defis WHERE hote_id = ? ORDER BY cree DESC LIMIT 30)) OR d.id IN (SELECT id FROM (SELECT id, cree FROM defis WHERE invite_id = ? ORDER BY cree DESC LIMIT 30)) ORDER BY d.cree DESC LIMIT 30`).bind(u.id, u.id).all<Ligne>();
  return L.results.map(l => vue(l, monRole(l, u)));
}
export async function invitation(env: Env, code: string, u: User | null) {
  const l = await parCode(env, code), a_moi = !!u && l.hote_id === u.id;
  return { de: l.hote ?? 'Compte supprimé', mode: l.mode, nb: l.nb, theme: l.theme, statut: statut(l), expire: l.expire, a_moi, defi_id: a_moi || (u && l.invite_id === u.id) ? l.id : null };
}
export async function accepter(env: Env, code: string, u: User) {
  const l = await parCode(env, code), t = Date.now(); if (l.hote_id === u.id) throw new Refus('propre_defi');
  if (l.invite_id !== u.id) {
    const w = await env.DB.prepare(`UPDATE defis SET statut = 'accepte', invite_id = ?, expire = ? WHERE id = ? AND statut = 'attente' AND invite_id IS NULL AND hote_id IS NOT NULL AND expire > ?`).bind(u.id, t + PARTIE[l.mode], l.id, t).run();
    if (!w.meta.changes) { const n = await parCode(env, code); throw new Refus(n.invite_id === u.id ? 'indisponible' : n.invite_id || n.statut === 'termine' ? 'deja_pris' : statut(n) === 'expire' ? 'invitation_expiree' : 'invitation_close'); }
  }
  await partie(env, l.id).rafraichir(l.id); return lireDefi(env, l.id, u);
}
export async function refuser(env: Env, code: string, u: User | null) {
  const l = await parCode(env, code), t = Date.now(); if (u && l.hote_id === u.id) throw new Refus('propre_defi');
  const w = await env.DB.prepare(`UPDATE defis SET statut = 'refuse', fini_le = ? WHERE id = ? AND statut = 'attente' AND expire > ?`).bind(t, l.id, t).run();
  if (!w.meta.changes) { const s = statut(await parCode(env, code)); if (s === 'refuse') return; throw new Refus(s === 'expire' ? 'invitation_expiree' : 'invitation_close'); }
  if (l.mode === 'direct') await partie(env, l.id).rafraichir(l.id);                                                         // l'hôte attend peut-être devant son écran
}
export async function annuler(env: Env, id: string, u: User) { const { r } = await trouver(env, id, u); if (r !== 'a') throw new Refus('introuvable'); ouvrir(await partie(env, id).annuler(id, u.id)); return lireDefi(env, id, u); }
export async function question(env: Env, id: string, u: User) {
  const { l, r } = await trouver(env, id, u); if (l.mode !== 'differe') throw new Refus('mauvais_mode'); if (FINIS.includes(l.statut)) return { fini: true, defi: vue(l, r), manquees: [] };
  const s = ouvrir(await partie(env, id).question(id, u.id) as Resultat<Servi>); return s.fini ? { ...s, defi: await lireDefi(env, id, u) } : s;
}
export async function reponse(env: Env, id: string, u: User, c: Record<string, unknown>) { await trouver(env, id, u); return ouvrir(await partie(env, id).reponse(id, u.id, c.n, c.choix)); }
export async function ticket(env: Env, id: string, u: User, origine: string) {
  const { l } = await trouver(env, id, u); if (l.mode !== 'direct') throw new Refus('mauvais_mode'); if (FINIS.includes(l.statut)) throw new Refus('deja_fini');
  return { url: `${origine.replace(/^http/, 'ws')}/direct/${id}?ticket=${ouvrir(await partie(env, id).ticket(id, u.id))}` };
}
export async function sonder(env: Env, id: string, u: User, message: unknown) {
  const { l } = await trouver(env, id, u); if (l.mode !== 'direct') throw new Refus('mauvais_mode');
  const r = ouvrir(await partie(env, id).sonder(id, u.id, message) as Resultat<{ etat: Vue; erreur?: Code }>); return { etat: r.etat, ...(r.erreur ? { erreur: { code: r.erreur, message: phrase(r.erreur) } } : {}) };
}
export async function direct(env: Env, id: string, req: Request) { return /^[\w-]{22}$/.test(id) ? partie(env, id).fetch(req) : new Response(null, { status: 403 }); }

export async function detail(env: Env, id: string, u: User) {
  const { l, r } = await trouver(env, id, u), o: Role = r === 'a' ? 'b' : 'a', fini = l.statut === 'termine' || (l.statut === 'expire' && !!l.gagnant); if (!fini) throw new Refus('pas_encore');
  const d = (await env.DB.prepare('SELECT questions, a_choix, b_choix FROM defis WHERE id = ?').bind(id).first<{ questions: string; a_choix: string | null; b_choix: string | null }>())!;
  const Q = JSON.parse(d.questions) as QDefi[], M = JSON.parse(d[`${r}_choix`] ?? '[]') as Rep[], A = JSON.parse(d[`${o}_choix`] ?? 'null') as Rep[] | null, dit = (x?: Rep) => x ? { choix: x.c, juste: !!x.j } : null;
  return Q.map((q, i) => ({ question: publique(q), correction: correction(q), moi: dit(M[i]), autre: dit(A?.[i]) }));
}

/** Avant d'effacer un compte : ses parties ouvertes se terminent, puis son nom et ses réponses quittent les anciennes. */
export async function effacerDe(env: Env, u: User) {
  for (;;) {
    const L = await env.DB.prepare(`SELECT id, statut FROM defis WHERE (hote_id = ?1 OR invite_id = ?1) AND statut IN ('attente', 'accepte', 'en_cours') LIMIT 20`).bind(u.id).all<{ id: string; statut: string }>(); if (!L.results.length) break;
    for (const l of L.results) {
      await partie(env, l.id).abandonner(l.id, u.id);
      await env.DB.prepare(`UPDATE defis SET statut = 'annule', fini_le = ? WHERE id = ? AND statut IN ('attente', 'accepte', 'en_cours')`).bind(Date.now(), l.id).run();         // déjà réglé d'habitude : filet de sécurité
    }
  }
  return [
    env.DB.prepare('UPDATE defis SET hote_id = NULL, a_choix = NULL WHERE hote_id = ?').bind(u.id), env.DB.prepare('UPDATE defis SET invite_id = NULL, b_choix = NULL WHERE invite_id = ?').bind(u.id),
    env.DB.prepare('DELETE FROM defis WHERE hote_id IS NULL AND invite_id IS NULL'),
    env.DB.prepare('DELETE FROM liaisons WHERE user_id = ?').bind(u.id), env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id), env.DB.prepare('DELETE FROM progressions WHERE user_id = ?').bind(u.id), env.DB.prepare('DELETE FROM users WHERE id = ?').bind(u.id),
  ];
}
export async function menage(env: Env) {                   // une fois par jour
  const t = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expire < ?').bind(t), env.DB.prepare('DELETE FROM liaisons WHERE expire < ?').bind(t),
    env.DB.prepare(`DELETE FROM defis WHERE statut IN ('refuse', 'annule') AND cree < ?`).bind(t - 15 * 24 * H), env.DB.prepare(`DELETE FROM defis WHERE statut = 'attente' AND expire < ?`).bind(t - 7 * 24 * H),
    env.DB.prepare(`DELETE FROM defis WHERE statut IN ('termine', 'expire') AND cree < ?`).bind(t - 90 * 24 * H),
  ]);
  const L = await env.DB.prepare(`SELECT id FROM defis WHERE statut IN ('accepte', 'en_cours') AND expire < ? LIMIT 50`).bind(t - H).all<{ id: string }>();                    // réveil manqué : on le provoque
  for (const l of L.results) await partie(env, l.id).reveiller(l.id);
}
