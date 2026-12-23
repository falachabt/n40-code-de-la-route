import * as C from './compte.ts'; import * as D from './defis.ts'; import * as Pr from './progression.ts';
import { corps, json, Refus, refuser, type Env } from './outils.ts';
export { Partie } from './partie.ts';

const limiter = async (l: RateLimit | undefined, key: string) => { if (l && !(await l.limit({ key })).success) throw new Refus('trop_de_requetes'); };
const adresse = (req: Request) => req.headers.get('x-real-ip') ?? req.headers.get('CF-Connecting-IP') ?? '?';               // indicatif : ne sert qu'à freiner

async function api(req: Request, url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  const S = url.pathname.slice(5).split('/'), M = req.method, [a, b, c] = S, chemin = `${M} ${a}`, seul = S.length === 1, duo = S.length === 2, trio = S.length === 3;
  if (M === 'GET' && a === 'auth' && b === 'google' && (duo || (trio && c === 'retour'))) { await limiter(env.LIMITE_ANONYME, 'g:' + adresse(req)); return c ? C.revenir(req, url, env) : C.partir(url, env); }
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(M)) throw new Refus('introuvable');
  // Écriture : seulement depuis une page du site. Avec le cookie SameSite, un autre site ne peut rien faire au nom de la personne.
  if (M !== 'GET') { if (req.headers.get('Origin') !== env.SITE) throw new Refus('origine_refusee'); if (!/^application\/json\b/i.test(req.headers.get('Content-Type') ?? '')) throw new Refus('requete_invalide'); }
  const u = await C.quiEstLa(req, env, ctx); await limiter(u ? env.LIMITE : env.LIMITE_ANONYME, u ? 'u:' + u.id : 'i:' + adresse(req));

  if (chemin === 'GET moi' && seul) return u ? json({ connecte: true, moi: u }, 200, C.prolonger(req)) : json({ connecte: false });
  if (chemin === 'POST deconnexion' && seul) { await C.deconnecter(req, env, (await corps(req)).partout === true, u); return json({ ok: true }, 200, C.oublier); }
  if (a === 'invitations' && M === 'GET' && duo) return json({ invitation: await D.invitation(env, b!, u) });
  if (a === 'invitations' && M === 'POST' && trio && c === 'refuser') { await D.refuser(env, b!, u); return json({ ok: true }); }

  if (!u) throw new Refus('non_connecte');
  if (chemin === 'PATCH moi' && seul) { const pseudo = C.lirePseudo((await corps(req)).pseudo); await env.DB.prepare('UPDATE users SET pseudo = ? WHERE id = ?').bind(pseudo, u.id).run(); return json({ moi: { ...u, pseudo } }); }
  if (chemin === 'DELETE moi' && seul) { if ((await corps(req)).confirmer !== 'SUPPRIMER') throw new Refus('requete_invalide'); await env.DB.batch(await D.effacerDe(env, u)); return json({ ok: true }, 200, C.oublier); }
  if (chemin === 'GET progression' && seul) return json(await Pr.lire(env.DB, u.id));
  if (chemin === 'POST progression' && seul) { await limiter(env.LIMITE_PROGRESSION, u.id); return json(await Pr.envoyer(env.DB, u.id, (await corps(req, 1_048_576)).etat)); }
  if (a === 'invitations' && M === 'POST' && trio && c === 'accepter') return json({ defi: await D.accepter(env, b!, u) });
  if (chemin === 'GET defis' && seul) return json({ defis: await D.lister(env, u) });
  if (chemin === 'POST defis' && seul) return json(await D.creer(env, u, await corps(req)), 201);
  if (chemin === 'GET defis' && duo) return json({ defi: await D.lireDefi(env, b!, u) });
  if (chemin === 'GET defis' && trio && c === 'detail') return json({ questions: await D.detail(env, b!, u) });
  if (chemin === 'POST defis' && trio) switch (c) {
    case 'annuler': return json({ defi: await D.annuler(env, b!, u) });
    case 'question': return json(await D.question(env, b!, u));
    case 'reponse': return json(await D.reponse(env, b!, u, await corps(req)));
    case 'ticket': return json(await D.ticket(env, b!, u, url.origin));
  }
  throw new Refus('introuvable');
}

export default {
  async fetch(req, brut, ctx) {
    const env = { ...brut, SITE: (brut.SITE ?? '').trim().replace(/\/+$/, '') };                                             // une barre finale en trop dans les réglages ne casse rien
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith('/direct/')) {
        if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket' || req.headers.get('Origin') !== env.SITE) throw new Refus('origine_refusee');
        await limiter(env.LIMITE_ANONYME, 'd:' + (req.headers.get('CF-Connecting-IP') ?? '?')); return await D.direct(env, url.pathname.slice(8), req);
      }
      if (!url.pathname.startsWith('/api/')) throw new Refus('introuvable');
      return await api(req, url, env, ctx);
    } catch (e) {
      if (e instanceof Refus) return refuser(e.code);
      console.error('erreur', url.pathname.split('/')[2], e instanceof Error ? e.message : 'inconnue'); return refuser('erreur_serveur');
    }
  },
  async scheduled(_, env) { await D.menage(env); },
} satisfies ExportedHandler<Env>;
