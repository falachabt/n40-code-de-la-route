import { correction, publique, THEMES, tirer, type QDefi } from './banque.ts'; import { issue, type Rep, type Role } from './jeu.ts'; import type { Servi, Vue } from './jeu.ts'; import type { User } from './compte.ts';
import { photoAmi } from './amis.ts'; import { aleatoire, phrase, Refus, type Code, type Env, type Resultat } from './outils.ts';

const H = 36e5, INVITATION = { direct: 24 * H, differe: 7 * 24 * H }, PARTIE = INVITATION, MAX_ATTENTE = 10, MAX_JOUR = 30, MAX_AMI_HEURE = 6, DETAIL = 90 * 24 * H, PAGE = 20, INACTIF = 731 * 24 * H, EFFACES = 3;
interface Ligne {
  id: string; code: string; mode: 'direct' | 'differe'; nb: number; theme: string; statut: string; hote_id: string | null; invite_id: string | null; hote: string | null; invite: string | null;
  cree: number; expire: number; a_repondu: number; a_score: number; a_fini: number; b_repondu: number; b_score: number; b_fini: number; gagnant: string | null; motif: string | null;
  pour: string | null; cible: string | null; fini_le: number | null; hote_photo: string | null; autre_photo: string | null; amis: number;
}
const COLONNES = `d.id, d.code, d.mode, d.nb, d.theme, d.statut, d.hote_id, d.invite_id, d.cree, d.expire, d.a_repondu, d.a_score, d.a_fini, d.b_repondu, d.b_score, d.b_fini, d.gagnant, d.motif, d.pour, d.fini_le, h.pseudo hote, i.pseudo invite, p.pseudo cible, CASE WHEN h.photo_visible THEN h.photo END hote_photo, CASE WHEN COALESCE(i.photo_visible, p.photo_visible) THEN COALESCE(i.photo, p.photo) END autre_photo,
  EXISTS (SELECT 1 FROM amities x JOIN amities y ON y.user_id = x.ami_id AND y.ami_id = x.user_id AND y.etat = 'ami' WHERE x.user_id = d.hote_id AND x.ami_id = COALESCE(d.invite_id, d.pour) AND x.etat = 'ami') amis`,
  DE = 'FROM defis d LEFT JOIN users h ON h.id = d.hote_id LEFT JOIN users i ON i.id = d.invite_id LEFT JOIN users p ON p.id = d.pour', FINIS = ['termine', 'refuse', 'annule', 'expire'];
export const partie = (env: Env, id: string) => env.PARTIES.get(env.PARTIES.idFromName(id));
const ouvrir = <T>(r: Resultat<T>): T => { if ('code' in r) throw new Refus(r.code); return r.ok; };
const statut = (l: Ligne) => l.statut === 'attente' && l.expire <= Date.now() ? 'expire' : l.statut;

export const SUPPRIME = 'Joueur supprimé';
function vue(l: Ligne, r: Role) {
  const s = statut(l), fini = s === 'termine' || s === 'expire', o: Role = r === 'a' ? 'b' : 'a', monFini = !!l[`${r}_fini`], autreId = r === 'b' ? l.hote_id : l.invite_id ?? l.pour, ami = !!l.amis && !!autreId;
  return {
    id: l.id, mode: l.mode, nb: l.nb, theme: l.theme, statut: s, role: r === 'a' ? 'hote' : 'invite',
    adversaire: r === 'b' || l.invite_id || l.pour || l.b_repondu || (fini && l.gagnant) ? { pseudo: (r === 'a' ? l.invite ?? l.cible : l.hote) ?? SUPPRIME, ami_id: ami ? autreId : null, photo: ami ? photoAmi(autreId!, r === 'a' ? l.autre_photo : l.hote_photo) : null } : null,
    code: r === 'a' && s === 'attente' && !l.pour ? l.code : null, sans_lien: !!l.pour, cree: l.cree, expire: l.expire, fini_le: l.fini_le, detail: fini && !!l.gagnant && (l.fini_le ?? l.cree) > Date.now() - DETAIL,
    moi: { repondu: l[`${r}_repondu`], fini: monFini, score: l[`${r}_score`] }, autre: { fini: !!l[`${o}_fini`], score: fini || monFini ? l[`${o}_score`] : null },
    issue: issue(l.gagnant, r), motif: l.motif,
  };
}
const monRole = (l: Ligne, u: User): Role => { if (l.hote_id === u.id) return 'a'; if (l.invite_id === u.id || (l.pour === u.id && !l.invite_id)) return 'b'; throw new Refus('introuvable'); };       // même réponse que si le défi n'existait pas
async function trouver(env: Env, id: string, u: User) {
  if (!/^[\w-]{22}$/.test(id)) throw new Refus('introuvable'); const l = await env.DB.prepare(`SELECT ${COLONNES} ${DE} WHERE d.id = ?`).bind(id).first<Ligne>(); if (!l) throw new Refus('introuvable'); return { l, r: monRole(l, u) };
}
/** Un défi envoyé à un ami n'existe que pour les deux : son code ne sert à personne d'autre. */
const parCode = async (env: Env, code: string, u: User | null) => { const l = /^[\w-]{22}$/.test(code) ? await env.DB.prepare(`SELECT ${COLONNES} ${DE} WHERE d.code = ?`).bind(code).first<Ligne>() : null; if (!l || (l.pour && l.pour !== u?.id && l.hote_id !== u?.id)) throw new Refus('introuvable'); return l; };
export const lireDefi = async (env: Env, id: string, u: User) => { const { l, r } = await trouver(env, id, u); return vue(l, r); };

const ENTRE = `FROM amities x JOIN amities y ON y.user_id = x.ami_id AND y.ami_id = x.user_id AND y.etat = 'ami' WHERE x.etat = 'ami' AND x.user_id = ? AND x.ami_id = ?`;
export async function creer(env: Env, u: User, c: Record<string, unknown>) {
  const { mode, nb, theme = 'mixte', ami = null } = c; if ((ami !== null && (typeof ami !== 'string' || !/^[\w-]{22}$/.test(ami))) || (mode !== 'direct' && mode !== 'differe') || typeof nb !== 'number' || ![10, 20, 40].includes(nb) || typeof theme !== 'string' || !THEMES.includes(theme) || (nb === 40 && theme !== 'mixte')) throw new Refus('requete_invalide');
  const t = Date.now(), id = aleatoire(16), code = aleatoire(16);
  // Une seule invitation à la fois entre deux amis. S'ils se défient en même temps, le second reçoit le défi du premier, à accepter.
  const enCours = async () => ami === null ? null : await env.DB.prepare(`SELECT id FROM defis WHERE statut = 'attente' AND expire > ?3 AND ((pour = ?2 AND hote_id = ?1) OR (pour = ?1 AND hote_id = ?2)) LIMIT 1`).bind(u.id, ami, t).first<{ id: string }>();
  if (ami !== null && (ami === u.id || !await env.DB.prepare(`SELECT 1 ${ENTRE}`).bind(u.id, ami).first())) throw new Refus('pas_ami');
  const deja = async (d: { id: string } | null) => d && { defi: await lireDefi(env, d.id, u), lien: null, existant: true }, avant = await deja(await enCours()); if (avant) return avant;
  // La limite est dans la requête elle-même : des créations simultanées ne peuvent pas la contourner.
  const w = await env.DB.prepare(`INSERT INTO defis (id, code, mode, nb, theme, statut, hote_id, cree, expire, questions, pour) SELECT ?1, ?2, ?3, ?4, ?5, 'attente', ?6, ?7, ?8, ?9, ?10
    WHERE (SELECT COUNT(*) FROM defis WHERE hote_id = ?6 AND cree > ?11 AND statut = 'attente' AND expire > ?7) < ?12 AND (SELECT COUNT(*) FROM defis WHERE hote_id = ?6 AND cree > ?13) < ?14
    AND (?10 IS NULL OR (NOT EXISTS (SELECT 1 FROM defis WHERE statut = 'attente' AND expire > ?7 AND ((pour = ?10 AND hote_id = ?6) OR (pour = ?6 AND hote_id = ?10))) AND (SELECT COUNT(*) FROM defis WHERE hote_id = ?6 AND pour = ?10 AND cree > ?15) < ?16
      AND EXISTS (SELECT 1 ${ENTRE.replace('?', '?6').replace(/\?$/, '?10')})))`)
    .bind(id, code, mode, nb, theme, u.id, t, t + INVITATION[mode], JSON.stringify(tirer(theme, nb)), ami, t - 8 * 24 * H, MAX_ATTENTE, t - 24 * H, MAX_JOUR, t - H, MAX_AMI_HEURE).run();
  if (!w.meta.changes) { const d = await deja(await enCours()); if (d) return d; throw new Refus('trop_de_defis'); }
  return { defi: await lireDefi(env, id, u), lien: ami === null ? `${env.SITE}/defi/${code}` : null, existant: false };
}
export async function lister(env: Env, u: User) {
  const L = await env.DB.prepare(`SELECT ${COLONNES} ${DE} WHERE d.id IN (SELECT id FROM (SELECT id, cree FROM defis WHERE hote_id = ? ORDER BY cree DESC LIMIT 30)) OR d.id IN (SELECT id FROM (SELECT id, cree FROM defis WHERE invite_id = ? ORDER BY cree DESC LIMIT 30)) OR d.id IN (SELECT id FROM defis WHERE pour = ? AND statut = 'attente' AND expire > ?) ORDER BY d.cree DESC LIMIT 30`).bind(u.id, u.id, u.id, Date.now()).all<Ligne>();
  return L.results.map(l => vue(l, monRole(l, u)));
}
/** Pour la pastille : ce qui attend une réponse, et ce qui reste à jouer. */
export async function recus(env: Env, u: User) {
  const t = Date.now(), L = await env.DB.prepare(`SELECT ${COLONNES} ${DE} WHERE d.id IN (SELECT id FROM defis WHERE pour = ?1 AND statut = 'attente' AND expire > ?2 UNION SELECT id FROM defis WHERE hote_id = ?1 AND cree > ?3 AND statut IN ('accepte', 'en_cours') AND expire > ?2 AND a_fini = 0
    UNION SELECT id FROM defis WHERE invite_id = ?1 AND cree > ?3 AND statut IN ('accepte', 'en_cours') AND expire > ?2 AND b_fini = 0) ORDER BY d.cree DESC LIMIT 40`).bind(u.id, t, t - 15 * 24 * H).all<Ligne>();
  const V = L.results.map(l => vue(l, monRole(l, u))), recus = V.filter(d => d.statut === 'attente'), a_jouer = V.filter(d => d.statut !== 'attente'); return { nombre: V.length, recus, a_jouer };
}
export async function historique(env: Env, u: User, P: URLSearchParams) {
  const avant = P.has('avant') ? Number(P.get('avant')) : Number.MAX_SAFE_INTEGER, ami = P.get('ami'); if (!Number.isSafeInteger(avant) || (ami !== null && !/^[\w-]{22}$/.test(ami))) throw new Refus('requete_invalide');
  const moitie = (x: string, y: string) => `SELECT id FROM (SELECT id, cree FROM defis WHERE ${x} = ?1 AND cree < ?2 AND gagnant IS NOT NULL AND (?3 IS NULL OR ${y} = ?3) ORDER BY cree DESC LIMIT ${PAGE + 1})`;
  const L = (await env.DB.prepare(`SELECT ${COLONNES} ${DE} WHERE d.id IN (${moitie('hote_id', 'invite_id')} UNION ${moitie('invite_id', 'hote_id')}) ORDER BY d.cree DESC LIMIT ${PAGE + 1}`).bind(u.id, avant, ami).all<Ligne>()).results;
  return { defis: L.slice(0, PAGE).map(l => vue(l, monRole(l, u))), suite: L.length > PAGE ? L[PAGE - 1]!.cree : null };
}
const pourMoi = async (env: Env, id: string, u: User) => { const { l } = await trouver(env, id, u); if (l.pour !== u.id) throw new Refus('introuvable'); return l; };
export const accepterAmi = async (env: Env, id: string, u: User) => accepter(env, (await pourMoi(env, id, u)).code, u);
export const refuserAmi = async (env: Env, id: string, u: User) => refuser(env, (await pourMoi(env, id, u)).code, u);
export async function invitation(env: Env, code: string, u: User | null) {
  const l = await parCode(env, code, u), a_moi = !!u && l.hote_id === u.id;
  return { de: l.hote ?? SUPPRIME, mode: l.mode, nb: l.nb, theme: l.theme, statut: statut(l), expire: l.expire, a_moi, defi_id: a_moi || (u && l.invite_id === u.id) ? l.id : null };
}
export async function accepter(env: Env, code: string, u: User) {
  const l = await parCode(env, code, u), t = Date.now(); if (l.hote_id === u.id) throw new Refus('propre_defi');
  if (l.invite_id !== u.id) {
    const w = await env.DB.prepare(`UPDATE defis SET statut = 'accepte', invite_id = ?, expire = ? WHERE id = ? AND statut = 'attente' AND invite_id IS NULL AND hote_id IS NOT NULL AND expire > ? AND (pour IS NULL OR pour = ?)
      AND NOT EXISTS (SELECT 1 FROM amities WHERE etat = 'bloque' AND ((user_id = defis.hote_id AND ami_id = ?) OR (user_id = ? AND ami_id = defis.hote_id)))`).bind(u.id, t + PARTIE[l.mode], l.id, t, u.id, u.id, u.id).run();
    if (!w.meta.changes) { const n = await parCode(env, code, u); throw new Refus(n.invite_id === u.id ? 'indisponible' : n.invite_id || n.statut === 'termine' ? 'deja_pris' : statut(n) === 'expire' ? 'invitation_expiree' : 'invitation_close'); }
  }
  await partie(env, l.id).rafraichir(l.id); return lireDefi(env, l.id, u);
}
export async function refuser(env: Env, code: string, u: User | null) {
  const l = await parCode(env, code, u), t = Date.now(); if (u && l.hote_id === u.id) throw new Refus('propre_defi');
  const w = await env.DB.prepare(`UPDATE defis SET statut = 'refuse', fini_le = ? WHERE id = ? AND statut = 'attente' AND expire > ?`).bind(t, l.id, t).run();
  if (!w.meta.changes) { const s = statut(await parCode(env, code, u)); if (s === 'refuse') return; throw new Refus(s === 'expire' ? 'invitation_expiree' : 'invitation_close'); }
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
  if (d.questions === '[]') throw new Refus('detail_efface');
  const Q = JSON.parse(d.questions) as QDefi[], M = JSON.parse(d[`${r}_choix`] ?? '[]') as Rep[], A = JSON.parse(d[`${o}_choix`] ?? 'null') as Rep[] | null, dit = (x?: Rep) => x ? { choix: x.c, juste: !!x.j } : null;
  return Q.map((q, i) => ({ question: publique(q), correction: correction(q), moi: dit(M[i]), autre: dit(A?.[i]) }));
}

/** Avant d'effacer un compte : ses parties ouvertes se terminent, puis son nom et ses réponses quittent les anciennes. */
export async function effacerDe(env: Env, u: { id: string }) {
  for (;;) {
    const L = await env.DB.prepare(`SELECT id, statut FROM defis WHERE (hote_id = ?1 OR invite_id = ?1 OR pour = ?1) AND statut IN ('attente', 'accepte', 'en_cours') LIMIT 20`).bind(u.id).all<{ id: string; statut: string }>(); if (!L.results.length) break;
    for (const l of L.results) {
      await partie(env, l.id).abandonner(l.id, u.id);
      await env.DB.prepare(`UPDATE defis SET statut = 'annule', fini_le = ? WHERE id = ? AND statut IN ('attente', 'accepte', 'en_cours')`).bind(Date.now(), l.id).run();         // déjà réglé d'habitude : filet de sécurité
      if (l.statut === 'attente') await partie(env, l.id).rafraichir(l.id);                                               // l'ami qui attendait une réponse est prévenu
    }
  }
  return [
    env.DB.prepare('UPDATE defis SET hote_id = NULL, a_choix = NULL WHERE hote_id = ?').bind(u.id), env.DB.prepare('UPDATE defis SET invite_id = NULL, b_choix = NULL WHERE invite_id = ?').bind(u.id),
    env.DB.prepare('UPDATE defis SET pour = NULL WHERE pour = ?').bind(u.id), env.DB.prepare('DELETE FROM amities WHERE user_id = ?1 OR ami_id = ?1').bind(u.id),
    env.DB.prepare('DELETE FROM defis WHERE hote_id IS NULL AND invite_id IS NULL'),
    env.DB.prepare('DELETE FROM liaisons WHERE user_id = ?').bind(u.id), env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id), env.DB.prepare('DELETE FROM progressions WHERE user_id = ?').bind(u.id), env.DB.prepare('DELETE FROM users WHERE id = ?').bind(u.id),
  ];
}
export async function menage(env: Env) {                   // une fois par jour
  const t = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expire < ?').bind(t), env.DB.prepare('DELETE FROM liaisons WHERE expire < ?').bind(t),
    env.DB.prepare(`DELETE FROM defis WHERE statut IN ('refuse', 'annule') AND cree < ?`).bind(t - 15 * 24 * H), env.DB.prepare(`DELETE FROM defis WHERE statut = 'attente' AND expire < ?`).bind(t - 7 * 24 * H),
    env.DB.prepare(`DELETE FROM defis WHERE statut = 'expire' AND gagnant IS NULL AND cree < ?`).bind(t - DETAIL),
    env.DB.prepare(`UPDATE defis SET questions = '[]', a_choix = NULL, b_choix = NULL WHERE statut IN ('termine', 'expire') AND COALESCE(fini_le, cree) < ? AND questions <> '[]'`).bind(t - DETAIL),   // le résultat reste, les questions et les réponses partent
  ]);
  const L = await env.DB.prepare(`SELECT id FROM defis WHERE statut IN ('accepte', 'en_cours') AND expire < ? LIMIT 50`).bind(t - H).all<{ id: string }>();                    // réveil manqué : on le provoque
  for (const l of L.results) await partie(env, l.id).reveiller(l.id);
  // Comptes sans visite depuis 24 mois. Définitif, donc prudent : jamais avec une session encore ouverte, jamais sans date connue, et par petits lots.
  await env.DB.prepare('UPDATE users SET vu = ? WHERE vu IS NULL').bind(t).run();
  const V = await env.DB.prepare('SELECT id FROM users WHERE vu < ?1 AND cree < ?1 AND NOT EXISTS (SELECT 1 FROM sessions s WHERE s.user_id = users.id AND s.expire > ?2) ORDER BY vu LIMIT ?3').bind(t - INACTIF, t, EFFACES).all<{ id: string }>();
  for (const v of V.results) await env.DB.batch(await effacerDe(env, v));
}
