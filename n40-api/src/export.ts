// Tout ce qui est gardé sur la personne, à télécharger. De l'autre joueur : son pseudo seulement.
import * as Amis from './amis.ts'; import * as Appareils from './appareils.ts'; import { publique, type QDefi } from './banque.ts'; import type { User } from './compte.ts'; import { SUPPRIME } from './defis.ts'; import { issue, type Rep } from './jeu.ts'; import { json, type Env } from './outils.ts';

interface L { role: 'a' | 'b'; cree: number; fini_le: number | null; mode: string; nb: number; theme: string; statut: string; motif: string | null; gagnant: string | null; repondu: number; mon_score: number; son_score: number; choix: string | null; questions: string; adversaire: string | null; seul: number }
const PAGE = 100, PAGES = 40;                             // l'offre gratuite limite le nombre de lectures par appel
export async function exporter(env: Env, u: User) {
  const [compte, prog] = await env.DB.batch([env.DB.prepare('SELECT id, google_sub identifiant_google, pseudo, cree, photo, photo_visible, vu derniere_visite FROM users WHERE id = ?').bind(u.id), env.DB.prepare('SELECT version, maj, etat FROM progressions WHERE user_id = ?').bind(u.id)]) as [D1Result<Record<string, unknown>>, D1Result<{ version: number; maj: number; etat: string }>];
  const p = prog.results[0], defis: object[] = []; let page = 0, plein = false;
  for (; page < PAGES; page++) {
    const { results: R } = await env.DB.prepare(`SELECT CASE WHEN d.hote_id = ?1 THEN 'a' ELSE 'b' END role, d.cree, d.fini_le, d.mode, d.nb, d.theme, d.statut, d.motif, d.gagnant, d.questions,
      CASE WHEN d.hote_id = ?1 THEN d.a_repondu ELSE d.b_repondu END repondu, CASE WHEN d.hote_id = ?1 THEN d.a_score ELSE d.b_score END mon_score, CASE WHEN d.hote_id = ?1 THEN d.b_score ELSE d.a_score END son_score, CASE WHEN d.hote_id = ?1 THEN d.a_choix ELSE d.b_choix END choix,
      CASE WHEN d.hote_id = ?1 THEN COALESCE(i.pseudo, c.pseudo) ELSE h.pseudo END adversaire, (d.hote_id = ?1 AND d.invite_id IS NULL AND d.pour IS NULL AND d.gagnant IS NULL) seul
      FROM defis d LEFT JOIN users h ON h.id = d.hote_id LEFT JOIN users i ON i.id = d.invite_id LEFT JOIN users c ON c.id = d.pour WHERE d.hote_id = ?1 OR d.invite_id = ?1 OR (d.pour = ?1 AND d.invite_id IS NULL) ORDER BY d.cree DESC, d.id LIMIT ?2 OFFSET ?3`).bind(u.id, PAGE, page * PAGE).all<L>();
    for (const l of R) {
      const fini = !!l.gagnant, Q = fini ? JSON.parse(l.questions) as QDefi[] : [], M = fini ? JSON.parse(l.choix ?? '[]') as Rep[] : [];      // tant que ce n'est pas fini, ni question ni score de l'autre
      defis.push({ cree: l.cree, fini_le: l.fini_le, mode: l.mode, nb: l.nb, theme: l.theme, statut: l.statut, mon_role: l.role === 'a' ? 'hote' : 'invite', adversaire: l.seul ? null : l.adversaire ?? SUPPRIME, questions_jouees: l.repondu, mon_score: l.mon_score, score_adversaire: fini ? l.son_score : null, issue: issue(l.gagnant, l.role), motif: l.motif,
        mes_reponses: Q.length ? M.map((r, i) => { const q = publique(Q[i]!); return { question: q.q, mes_choix: r.c.map(k => q.a[k] ?? null), juste: !!r.j }; }) : null });
    }
    if (R.length < PAGE) break; plein = page === PAGES - 1;
  }
  const { amis, bloques } = await Amis.lister(env, u), c = compte.results[0]!, h = new Headers(json(null).headers); h.set('Content-Disposition', 'attachment; filename="n40-mes-donnees.json"');
  return new Response(JSON.stringify({
    fait_le: Date.now(), dates: 'Millisecondes depuis le 1er janvier 1970, heure universelle.', compte: { ...c, photo_visible: !!c.photo_visible }, appareils: (await Appareils.lister(env, u)).map(({ nom, type, cree, vu }) => ({ nom, type, cree, vu })),
    progression: p ? { version: p.version, maj: p.maj, etat: JSON.parse(p.etat) } : null, defis, defis_incomplets: plein, amis: amis.map(a => a.pseudo), bloques: bloques.map(b => b.pseudo),
  }, null, 2), { headers: h });
}
