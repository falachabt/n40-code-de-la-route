// Une partie = un Durable Object : tout ce qui concerne un défi passe par lui, une chose à la fois.
import { DurableObject } from 'cloudflare:workers';
import * as J from './jeu.ts'; import type { P, Role } from './jeu.ts'; import type { QDefi } from './banque.ts';
import { lier } from './amis.ts'; import { aleatoire, phrase, type Code, type Env, type Resultat } from './outils.ts';

interface Ticket { r: Role; exp: number }
interface Ligne { id: string; mode: P['mode']; statut: string; questions: string; expire: number; hote_id: string | null; invite_id: string | null; hote: string | null; invite: string | null; a_repondu: number; b_repondu: number }
// Le motif part aussi en message : selon les réseaux, la fermeture seule peut mettre plusieurs secondes à arriver.
const raccrocher = (ws: WebSocket, code: number, raison: string) => { try { ws.send(JSON.stringify({ t: 'ferme', code })); ws.close(code, raison); } catch { /* déjà fermé */ } };
const TERMINES = ['termine', 'refuse', 'annule', 'expire'], FERMETURE = { remplace: 4000, finie: 4001, close: 4002 } as const;

export class Partie extends DurableObject<Env> {
  private p: P | null = null; private tickets: Record<string, Ticket> = {}; private chargement: Promise<void> | null = null; private prevu = 0;
  private sondes: Partial<Record<Role, number>> = {};      // joueurs qui passent par le site, faute de WebSocket : heure du dernier passage
  private finales = new Map<string, J.Vue>();              // la dernière image, gardée en mémoire pour eux
  private debit = new WeakMap<WebSocket, { t: number; n: number }>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));      // répond sans réveiller la partie
    ctx.blockConcurrencyWhile(async () => { this.p = await ctx.storage.get<P>('p') ?? null; this.tickets = await ctx.storage.get<Record<string, Ticket>>('tickets') ?? {}; });
  }

  /* ---- Mémoire ---- */
  private ligne(id: string) {
    return this.env.DB.prepare('SELECT d.*, h.pseudo hote, i.pseudo invite FROM defis d LEFT JOIN users h ON h.id = d.hote_id LEFT JOIN users i ON i.id = d.invite_id WHERE d.id = ?').bind(id).first<Ligne>();
  }
  private async assurer(id: string) {                     // première visite, ou partie pas encore au courant d'une acceptation
    if (this.p && this.p.phase !== 'invitation') return;
    await (this.chargement ??= this.charger(id).finally(() => { this.chargement = null; }));
  }
  private async charger(id: string) {
    const l = await this.ligne(id), t = Date.now(); if (!l) return;
    if (!this.p) {
      if (TERMINES.includes(l.statut) || !l.hote_id) return;
      const a = J.joueur(l.hote_id, l.hote ?? ''); this.p = { id, mode: l.mode, statut: l.statut, questions: JSON.parse(l.questions) as QDefi[], j: { a, b: null }, phase: 'invitation', n: 0, fin: null, expire: l.expire, gagnant: null, motif: null, ecrit: false };
    }
    if (this.p.phase !== 'invitation') return;
    if (l.statut === 'accepte' && l.invite_id) { this.p.j.b = J.joueur(l.invite_id, l.invite ?? ''); this.p.phase = 'salle'; this.p.statut = 'accepte'; this.p.expire = l.expire; }
    else if (TERMINES.includes(l.statut)) { J.finir(this.p, null, null, l.statut); this.p.ecrit = true; }
    J.avancer(this.p, t); await this.garder();
  }
  private async garder() {
    const p = this.p; if (!p) return;
    await this.ctx.storage.put('p', p);
    if (p.phase === 'fin') { const t = Date.now(); for (const r of ['a', 'b'] as const) if (p.mode === 'direct' && p.j[r]?.id) this.finales.set(p.j[r]!.id, J.vue(p, r, t)); this.diffuser(); this.fermer(); return this.clore(); }
    const r = J.reveil(p), t = Date.now();
    if (r !== null) {                                     // en pleine partie, on repasse au moins toutes les 20 s voir si chacun est toujours là
      const vise = J.actif(p) ? Math.min(r, t + 20_000) : r; if (this.prevu <= t || this.prevu > vise || (!J.actif(p) && this.prevu !== r)) { this.prevu = vise; await this.ctx.storage.setAlarm(Math.max(vise, t + 5)); }
    }
    this.diffuser();
  }
  private async noter() {                                 // l'avancement visible dans la liste des défis
    const p = this.p; if (!p || p.phase === 'fin') return;
    await this.env.DB.prepare(`UPDATE defis SET statut = ?, a_repondu = ?, a_score = ?, a_fini = ?, b_repondu = ?, b_score = ?, b_fini = ? WHERE id = ? AND statut IN ('accepte', 'en_cours')`).bind(p.statut, ...this.chiffres(p), p.id).run();
  }
  private chiffres(p: P) { return (['a', 'b'] as const).flatMap(r => [p.j[r]?.rep.length ?? 0, J.score(p.j[r]), J.aFini(p, r) ? 1 : 0]); }
  private async clore() {                                 // la fin s'écrit dans la base, puis la partie s'efface d'ici
    const p = this.p; if (!p) return;
    try {
      if (!p.ecrit) {
        const choix = (r: Role) => p.j[r]?.rep.length ? JSON.stringify(p.j[r]!.rep) : null;
        await this.env.DB.batch([this.env.DB.prepare(`UPDATE defis SET statut = ?, gagnant = ?, motif = ?, fini_le = ?, a_repondu = ?, a_score = ?, a_fini = ?, b_repondu = ?, b_score = ?, b_fini = ?,
          a_choix = CASE WHEN hote_id IS NULL THEN NULL ELSE ? END, b_choix = CASE WHEN invite_id IS NULL THEN NULL ELSE ? END WHERE id = ? AND statut IN ('attente', 'accepte', 'en_cours')`)
          .bind(p.statut, p.gagnant, p.motif, Date.now(), ...this.chiffres(p), choix('a'), choix('b'), p.id), ...lier(this.env, p.id)]);
        p.ecrit = true;
      }
    } catch { console.error('fin de partie non écrite, nouvel essai'); await this.ctx.storage.setAlarm(Date.now() + 15_000); return; }
    await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); this.p = null; this.tickets = {};
  }

  /* ---- Appels du serveur. `user` a déjà été identifié ; ici on vérifie qu'il est bien un des deux joueurs. ---- */
  private async entrer(id: string, user: string): Promise<Resultat<Role>> {
    await this.assurer(id); const p = this.p; if (!p) return { code: 'deja_fini' };
    const r: Role | null = p.j.a.id === user ? 'a' : p.j.b?.id === user ? 'b' : null; if (!r) return { code: 'introuvable' };
    J.avancer(p, Date.now()); if (p.phase === 'fin') { await this.garder(); return { code: 'deja_fini' }; }
    return { ok: r };
  }
  async rafraichir(id: string) { await this.assurer(id); }
  async reveiller(id: string) { await this.assurer(id); await this.alarm(); }
  async question(id: string, user: string): Promise<Resultat<J.Servi>> {
    const e = await this.entrer(id, user); if ('code' in e) return e; const p = this.p!;
    if (p.mode !== 'differe') return { code: 'mauvais_mode' }; if (p.phase === 'invitation') return { code: 'pas_accepte' };
    const avant = p.j[e.ok]!.rep.length, neuf = p.statut !== 'en_cours', s = J.servir(p, e.ok, Date.now()); if (neuf && p.phase !== 'fin') p.statut = 'en_cours';
    const bouge = neuf || p.j[e.ok]!.rep.length !== avant; await this.garder(); if (bouge) await this.noter(); return { ok: s };
  }
  async reponse(id: string, user: string, n: unknown, choix: unknown): Promise<Resultat<Exclude<ReturnType<typeof J.repondre>, Code>>> {
    const e = await this.entrer(id, user); if ('code' in e) return e; const p = this.p!;
    if (p.mode !== 'differe') return { code: 'mauvais_mode' }; if (p.phase === 'invitation') return { code: 'pas_accepte' };
    const s = J.repondre(p, e.ok, n, choix, Date.now()); if (typeof s === 'string') return { code: s };
    await this.garder(); await this.noter(); return { ok: s };
  }
  async ticket(id: string, user: string): Promise<Resultat<string>> {
    const e = await this.entrer(id, user); if ('code' in e) return e; if (this.p!.mode !== 'direct') return { code: 'mauvais_mode' };
    const t = Date.now(), jeton = aleatoire(), T = Object.entries(this.tickets).filter(([, x]) => x.exp > t);
    this.tickets = Object.fromEntries([...T.filter(([, x]) => x.r !== e.ok), ...T.filter(([, x]) => x.r === e.ok).slice(-3), [jeton, { r: e.ok, exp: t + 30_000 }]]);
    await this.ctx.storage.put('tickets', this.tickets); return { ok: jeton };
  }
  async annuler(id: string, user: string): Promise<Resultat<true>> {
    const e = await this.entrer(id, user); if ('code' in e) return e; if (e.ok !== 'a') return { code: 'introuvable' };
    if (J.commence(this.p!)) return { code: 'deja_commence' }; J.finir(this.p!, null, null, 'annule'); await this.garder(); return { ok: true };
  }
  async abandonner(id: string, user: string) { const e = await this.entrer(id, user); if ('ok' in e) { J.abandonner(this.p!, e.ok); await this.garder(); } }

  /* ---- Direct ---- */
  async fetch(req: Request): Promise<Response> {
    const jeton = new URL(req.url).searchParams.get('ticket') ?? '', k = Object.hasOwn(this.tickets, jeton) ? this.tickets[jeton] : undefined, t = Date.now();
    if (k) { delete this.tickets[jeton]; await this.ctx.storage.put('tickets', this.tickets); }
    if (!k || k.exp < t || !this.p || !this.p.j[k.r] || this.p.phase === 'fin') return new Response(null, { status: 403 });
    for (const ws of this.ctx.getWebSockets(k.r)) { ws.serializeAttachment({ r: k.r, mort: true }); raccrocher(ws, FERMETURE.remplace, 'ouvert ailleurs'); }
    const [client, serveur] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket];
    this.ctx.acceptWebSocket(serveur, [k.r]); serveur.serializeAttachment({ r: k.r, depuis: t });
    J.arrive(this.p, k.r, t); await this.garder(); return new Response(null, { status: 101, webSocket: client });
  }
  private vivants(r: Role) { return this.ctx.getWebSockets(r).filter(ws => ws.readyState === WebSocket.OPEN && !ws.deserializeAttachment()?.mort); }
  private suivi(r: Role, t: number) { return t - (this.sondes[r] ?? 0) < 10_000; }
  private guetter(t: number) {                            // téléphone sorti du réseau : la connexion a l'air ouverte mais ne parle plus
    for (const r of ['a', 'b'] as const) {
      const L = this.vivants(r), vif = L.some(ws => t - Math.max(ws.deserializeAttachment()?.depuis ?? 0, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0) < J.SILENCE) || this.suivi(r, t);
      if (this.p?.j[r]) vif ? this.p.j[r]!.absent = null : J.part(this.p, r, t);
    }
  }
  private diffuser() {
    const p = this.p; if (!p || p.mode !== 'direct') return; const t = Date.now();
    for (const r of ['a', 'b'] as const) if (p.j[r]) for (const ws of this.vivants(r)) try { ws.send(JSON.stringify(J.vue(p, r, t))); } catch { /* fermé entre-temps */ }
  }
  private fermer() { const p = this.p!, c = p.statut === 'termine' || p.motif ? FERMETURE.finie : FERMETURE.close; for (const ws of this.ctx.getWebSockets()) if (!ws.deserializeAttachment()?.mort) raccrocher(ws, c, p.statut); }

  private agir(p: P, r: Role, m: { t?: unknown; n?: unknown; choix?: unknown }, t: number): Code | null {
    this.guetter(t); J.arrive(p, r, t); if (p.phase === 'fin') return null;
    switch (m.t) {
      case 'pret': if (p.phase === 'invitation') return 'pas_accepte'; J.pret(p, r, t); if (p.statut === 'en_cours') this.ctx.waitUntil(this.noter()); return null;
      case 'repondre': return J.repondreDirect(p, r, m.n, m.choix, t);
      case 'suite': J.suite(p, r, m.n, t); return null;
      case 'quitter': delete this.sondes[r]; if (J.actif(p)) J.abandonner(p, r); else J.part(p, r, t); return null;
      default: return 'requete_invalide';
    }
  }
  /** Le direct sans WebSocket : le joueur passe environ une fois par seconde, par l'adresse du site. Rien n'est écrit tant que rien ne change. */
  async sonder(id: string, user: string, message: unknown): Promise<Resultat<{ etat: J.Vue; erreur?: Code }>> {
    const e = await this.entrer(id, user), finale = this.finales.get(user); if ('code' in e) return finale ? { ok: { etat: finale } } : e; const p = this.p!, r = e.ok, t = Date.now(), absents = () => `${p.j.a.absent} ${p.j.b?.absent}`, avant = absents(); if (p.mode !== 'direct') return { code: 'mauvais_mode' };
    this.sondes[r] = t; this.guetter(t); let erreur: Code | null = null;
    if (message !== undefined) erreur = message && typeof message === 'object' ? this.agir(p, r, message, t) : 'requete_invalide';
    const etat = J.vue(p, r, t); if (message !== undefined || absents() !== avant) await this.garder(); return { ok: { etat, ...(erreur ? { erreur } : {}) } };
  }

  async webSocketMessage(ws: WebSocket, brut: string | ArrayBuffer) {
    const at = ws.deserializeAttachment() as { r: Role; mort?: boolean; depuis: number } | null, t = Date.now(), p = this.p; if (!at || at.mort || !p || p.phase === 'fin') return;
    const d = this.debit.get(ws); if (!d || t - d.t > 10_000) this.debit.set(ws, { t, n: 1 }); else if (++d.n > 40) return ws.close(1008, 'trop de messages');
    ws.serializeAttachment({ ...at, depuis: t });
    const non = (code: Code) => ws.send(JSON.stringify({ t: 'erreur', code, message: phrase(code) }));
    if (typeof brut !== 'string' || brut.length > 500) return non('requete_invalide');
    let m: { t?: unknown; n?: unknown; choix?: unknown }; try { m = JSON.parse(brut); } catch { return non('requete_invalide'); } if (!m || typeof m !== 'object') return non('requete_invalide');
    const e = this.agir(p, at.r, m, t); if (e) non(e); if (m.t === 'quitter' && !e && (p.phase as string) !== 'fin') ws.close(1000, 'sorti');
    await this.garder();
  }
  async webSocketClose(ws: WebSocket) { try { ws.close(); } catch { /* déjà fermé */ } await this.perdu(ws); }
  async webSocketError(ws: WebSocket) { await this.perdu(ws); }
  private async perdu(ws: WebSocket) {
    const at = ws.deserializeAttachment() as { r: Role; mort?: boolean } | null; if (!at || at.mort || !this.p || this.p.phase === 'fin') return;
    if (this.vivants(at.r).some(x => x !== ws) || this.suivi(at.r, Date.now())) return; J.part(this.p, at.r, Date.now()); await this.garder();
  }
  async alarm() {
    this.prevu = 0; const p = this.p; if (!p) return; const t = Date.now(); if (p.phase !== 'fin') { if (J.actif(p)) this.guetter(t); J.avancer(p, t); } await this.garder();
  }
}
