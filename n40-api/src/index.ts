import * as Am from './amis.ts'; import { exporter } from './export.ts'; import * as A from './appareils.ts'; import * as C from './compte.ts'; import * as D from './defis.ts'; import * as Pr from './progression.ts';
import { corps, empreinte, json, nomAppareil, Refus, refuser, type Env } from './outils.ts';
export { Partie } from './partie.ts';

const limiter = async (l: RateLimit | undefined, key: string) => { if (l && !(await l.limit({ key })).success) throw new Refus('trop_de_requetes'); };
const adresse = (req: Request) => req.headers.get('x-real-ip') ?? req.headers.get('CF-Connecting-IP') ?? '?';               // indicatif : ne sert qu'à freiner

async function api(req: Request, url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  const S = url.pathname.slice(5).split('/'), M = req.method, [a, b, c] = S, chemin = `${M} ${a}`, seul = S.length === 1, duo = S.length === 2, trio = S.length === 3;
  if (M === 'GET' && a === 'auth' && b === 'google' && (duo || (trio && c === 'retour'))) { await limiter(env.LIMITE_ANONYME, 'g:' + adresse(req)); return c ? C.revenir(req, url, env) : C.partir(req, url, env); }
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(M)) throw new Refus('introuvable');
  // Écriture : seulement depuis une page du site. Avec le cookie SameSite, un autre site ne peut rien faire au nom de la personne.
  if (M !== 'GET') { if (![env.SITE, 'https://n40-code.vercel.app'].includes(req.headers.get('Origin') ?? '')) throw new Refus('origine_refusee'); if (!/^application\/json\b/i.test(req.headers.get('Content-Type') ?? '')) throw new Refus('requete_invalide'); }
  if (chemin === 'POST appareil' && seul) {
    await limiter(env.LIMITE_CODE, 'n:' + adresse(req)); await limiter(env.LIMITE_ANONYME, 'N:' + (req.headers.get('CF-Connecting-IP') ?? '?'));    // la seconde ne se contourne pas avec un faux en-tête
    const r = await A.commencer(env, nomAppareil(req)); return json(r.corps, 201, { 'Set-Cookie': r.cookie });
  }
  if (chemin === 'POST appareil' && duo && b === 'attente') {
    const s = A.secretDe(req); await limiter(env.LIMITE_ANONYME, s ? 'l:' + await empreinte(s) : 'i:' + adresse(req));
    const r = await A.attendre(req, env, nomAppareil(req)), rep = json({ etat: r.etat }); for (const k of r.cookies) rep.headers.append('Set-Cookie', k); return rep;
  }
  const u = await C.quiEstLa(req, env, ctx); await limiter(u ? env.LIMITE : env.LIMITE_ANONYME, u ? 'u:' + u.id : 'i:' + adresse(req));

  if (chemin === 'GET moi' && seul) return u ? json({ connecte: true, moi: C.public_(u) }, 200, C.prolonger(req, u)) : json({ connecte: false });
  if (chemin === 'POST deconnexion' && seul) { const partout = (await corps(req)).partout === true; if (partout && u) A.exigerGoogle(u); await C.deconnecter(req, env, partout, u); return json({ ok: true }, 200, C.oublier); }
  if (a === 'invitations' && M === 'GET' && duo) return json({ invitation: await D.invitation(env, b!, u) });
  if (a === 'invitations' && M === 'POST' && trio && c === 'refuser') { await D.refuser(env, b!, u); return json({ ok: true }); }

  if (!u) throw new Refus('non_connecte');
  if (chemin === 'PATCH moi' && seul) {
    const x = await corps(req); if ((x.pseudo === undefined && x.photo_visible === undefined) || (x.photo_visible !== undefined && typeof x.photo_visible !== 'boolean')) throw new Refus('requete_invalide');
    const pseudo = x.pseudo === undefined ? u.pseudo : C.lirePseudo(x.pseudo), visible = x.photo_visible === undefined ? u.visible : x.photo_visible as boolean;
    await env.DB.prepare('UPDATE users SET pseudo = CASE WHEN ?2 THEN ?3 ELSE pseudo END, photo_visible = CASE WHEN ?4 THEN ?5 ELSE photo_visible END WHERE id = ?1').bind(u.id, +(x.pseudo !== undefined), pseudo, +(x.photo_visible !== undefined), +visible).run(); return json({ moi: C.public_({ ...u, pseudo, visible }) });
  }
  if (chemin === 'GET moi' && duo && b === 'export') { A.exigerGoogle(u); await limiter(env.LIMITE_CODE, 'e:' + u.id); return exporter(env, u); }
  if (chemin === 'GET moi' && duo && b === 'photo') return C.photo(u.photo, env);
  if (chemin === 'GET appareils' && seul) return json({ appareils: await A.lister(env, u) });
  if (chemin === 'DELETE appareils' && duo) return json({ ok: true }, 200, await A.retirer(env, u, b!) ? C.oublier : {});
  if (chemin === 'POST appareil' && duo && (b === 'voir' || b === 'confirmer')) {
    A.exigerGoogle(u); await limiter(env.LIMITE_CODE, 'c:' + u.id); const x = await corps(req); if (b === 'voir') return json({ appareil: await A.voir(env, x.code) }); await A.confirmer(env, u, x.code, x.accepter); return json({ ok: true });
  }
  if (chemin === 'DELETE moi' && seul) { A.exigerGoogle(u); if ((await corps(req)).confirmer !== 'SUPPRIMER') throw new Refus('requete_invalide'); await env.DB.batch(await D.effacerDe(env, u)); return json({ ok: true }, 200, C.oublier); }
  if (chemin === 'GET progression' && seul) return json(await Pr.lire(env.DB, u.id));
  if (chemin === 'POST progression' && seul) { await limiter(env.LIMITE_PROGRESSION, u.id); return json(await Pr.envoyer(env.DB, u.id, (await corps(req, 1_048_576)).etat)); }
  if (a === 'invitations' && M === 'POST' && trio && c === 'accepter') return json({ defi: await D.accepter(env, b!, u) });
  if (chemin === 'GET defis' && seul) return json({ defis: await D.lister(env, u) });
  if (chemin === 'POST defis' && seul) { const r = await D.creer(env, u, await corps(req)); return json(r, r.existant ? 200 : 201); }
  if (chemin === 'GET amis' && seul) return json(await Am.lister(env, u));
  if (chemin === 'GET amis' && trio && c === 'photo') return Am.photoDe(env, u, b!);
  if (chemin === 'POST amis' && duo) { await Am.changer(env, u, b!, (await corps(req)).action); return json({ ok: true }); }
  if (chemin === 'GET historique' && seul) return json(await D.historique(env, u, url.searchParams));
  if (chemin === 'GET defis' && duo && b === 'recus') return json(await D.recus(env, u));
  if (chemin === 'GET defis' && duo) return json({ defi: await D.lireDefi(env, b!, u) });
  if (chemin === 'GET defis' && trio && c === 'detail') return json({ questions: await D.detail(env, b!, u) });
  if (chemin === 'POST defis' && trio) switch (c) {
    case 'accepter': return json({ defi: await D.accepterAmi(env, b!, u) });
    case 'refuser': await D.refuserAmi(env, b!, u); return json({ ok: true });
    case 'annuler': return json({ defi: await D.annuler(env, b!, u) });
    case 'question': return json(await D.question(env, b!, u));
    case 'reponse': return json(await D.reponse(env, b!, u, await corps(req)));
    case 'direct': { const x = await corps(req); return json(await D.sonder(env, b!, u, x.message)); }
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
        if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket' || ![env.SITE, 'https://n40-code.vercel.app'].includes(req.headers.get('Origin') ?? '')) throw new Refus('origine_refusee');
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
