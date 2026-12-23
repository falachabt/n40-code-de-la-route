// Client du serveur N40, sans dépendance. À copier dans le site. Voir CONTRAT.md.
export type Role = 'hote' | 'invite'; export type Issue = 'gagne' | 'perdu' | 'egalite' | 'sans_vainqueur' | null; export type Motif = 'score' | 'abandon' | 'delai' | null;
export type Statut = 'attente' | 'accepte' | 'en_cours' | 'termine' | 'refuse' | 'annule' | 'expire'; export type Mode = 'direct' | 'differe';
export interface Moi { id: string; pseudo: string; cree: number }
export interface Defi {
  id: string; mode: Mode; nb: number; theme: string; statut: Statut; role: Role; adversaire: { pseudo: string } | null; code: string | null; cree: number; expire: number;
  moi: { repondu: number; fini: boolean; score: number }; autre: { fini: boolean; score: number | null }; issue: Issue; motif: Motif;
}
export interface Invitation { de: string; mode: Mode; nb: number; theme: string; statut: Statut; expire: number; a_moi: boolean; defi_id: string | null }
export interface Question { q: string; a: string[]; v: unknown; multi: number }
export interface Correction { id: string; ok: number[]; x: string; ref: string; le: string; v: unknown }
export type Servie = { fini: false; n: number; total: number; question: Question; restant_ms: number; lecture_ms: number; limite_ms: number; manquees: number[] } | { fini: true; defi: Defi; manquees: number[] };
export interface Verdict { n: number; juste: boolean; hors_delai: boolean; choix: number[]; correction: Correction; score: number; fini: boolean }
export interface Cote { pseudo: string; present: boolean; pret: boolean; repondu: boolean; choix: number[] | null; juste: boolean | null; score: number; suite: boolean }
export interface EtatDirect {
  t: 'etat'; phase: 'invitation' | 'salle' | 'decompte' | 'question' | 'correction' | 'fin'; restant_ms: number | null; lecture_ms: number; n: number; total: number; question: Question | null; correction: Correction | null;
  moi: Cote; autre: Cote | null; retour_avant_ms: number | null; issue: Issue; motif: Motif; statut: Statut;
}
export class ErreurN40 extends Error { code: string; http: number; constructor(code: string, message: string, http: number) { super(message); this.code = code; this.http = http; } }

export interface Options { base?: string; fetch?: typeof fetch; WebSocket?: (url: string) => WebSocket }
export function clientN40({ base = '', fetch: f = (...a) => fetch(...a), WebSocket: ouvrir = u => new WebSocket(u) }: Options = {}) {
  async function appel<T>(methode: string, chemin: string, corps?: unknown, plus: RequestInit = {}): Promise<T> {
    let r: Response;
    try { r = await f(base + '/api/' + chemin, { method: methode, credentials: 'same-origin', cache: 'no-store', ...(methode === 'GET' ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps ?? {}) }), ...plus }); }
    catch { throw new ErreurN40('hors_ligne', 'Pas de connexion. Réessaie dans un instant.', 0); }
    const o = await r.json().catch(() => null) as (T & { erreur?: { code: string; message: string } }) | null;
    if (!r.ok || !o) throw new ErreurN40(o?.erreur?.code ?? 'indisponible', o?.erreur?.message ?? 'Le service est momentanément indisponible.', r.status); return o;
  }
  const e = encodeURIComponent;
  return {
    lienConnexion: (retour = '/') => `${base}/api/auth/google?retour=${e(retour)}`,
    moi: async () => { const r = await appel<{ connecte: boolean; moi?: Moi }>('GET', 'moi'); return r.moi ?? null; },
    renommer: async (pseudo: string) => (await appel<{ moi: Moi }>('PATCH', 'moi', { pseudo })).moi,
    deconnecter: (partout = false) => appel<{ ok: true }>('POST', 'deconnexion', { partout }),
    supprimerCompte: () => appel<{ ok: true }>('DELETE', 'moi', { confirmer: 'SUPPRIMER' }),
    lireProgression: <E>() => appel<{ version: number; etat: E | null }>('GET', 'progression'),
    /** `quitte` : quand la page se ferme. Le navigateur limite alors l'envoi à 64 Ko, au-delà il part normalement. */
    envoyerProgression: <E>(etat: E, quitte = false) => appel<{ version: number; etat: E }>('POST', 'progression', { etat }, quitte && JSON.stringify(etat).length < 60_000 ? { keepalive: true } : {}),
    creerDefi: (d: { mode: Mode; nb: 10 | 20 | 40; theme?: string }) => appel<{ defi: Defi; lien: string }>('POST', 'defis', d),
    defis: async () => (await appel<{ defis: Defi[] }>('GET', 'defis')).defis,
    defi: async (id: string) => (await appel<{ defi: Defi }>('GET', `defis/${e(id)}`)).defi,
    detail: async (id: string) => (await appel<{ questions: { question: Question; correction: Correction; moi: { choix: number[]; juste: boolean } | null; autre: { choix: number[]; juste: boolean } | null }[] }>('GET', `defis/${e(id)}/detail`)).questions,
    annuler: async (id: string) => (await appel<{ defi: Defi }>('POST', `defis/${e(id)}/annuler`)).defi,
    invitation: async (code: string) => (await appel<{ invitation: Invitation }>('GET', `invitations/${e(code)}`)).invitation,
    accepter: async (code: string) => (await appel<{ defi: Defi }>('POST', `invitations/${e(code)}/accepter`)).defi,
    refuser: (code: string) => appel<{ ok: true }>('POST', `invitations/${e(code)}/refuser`),
    question: (id: string) => appel<Servie>('POST', `defis/${e(id)}/question`),
    repondre: (id: string, n: number, choix: number[]) => appel<Verdict>('POST', `defis/${e(id)}/reponse`, { n, choix }),

    /** Le direct, avec reconnexion. `fin` est appelé une seule fois : il n'y a plus rien à attendre. */
    direct(id: string, { etat, liaison, erreur, fin }: { etat: (s: EtatDirect) => void; liaison?: (ok: boolean) => void; erreur?: (code: string, message: string) => void; fin?: (raison: 'finie' | 'close' | 'ailleurs' | 'impossible') => void }) {
      let ws: WebSocket | null = null, ping: ReturnType<typeof setInterval> | undefined, retente: ReturnType<typeof setTimeout> | undefined, essais = 0, arrete = false, dernier = 0;
      const stop = (r?: 'finie' | 'close' | 'ailleurs' | 'impossible') => { if (arrete) return; arrete = true; clearInterval(ping); clearTimeout(retente); if (r) fin?.(r); };
      const plusTard = () => { if (arrete) return; liaison?.(false); clearTimeout(retente); retente = setTimeout(relier, Math.min(8000, 500 * 2 ** essais++) + Math.random() * 300); };
      async function relier() {
        if (arrete) return; let url: string;
        try { url = (await appel<{ url: string }>('POST', `defis/${e(id)}/ticket`)).url; }
        catch (x) { const c = (x as ErreurN40).code; if (c === 'deja_fini') return stop('finie'); if (['introuvable', 'non_connecte', 'mauvais_mode'].includes(c)) { erreur?.(c, (x as Error).message); return stop('impossible'); } return plusTard(); }
        if (arrete) return; const s = ws = ouvrir(url); dernier = Date.now(); let ferme = false;
        const perdu = (code = 0) => { if (ferme) return; ferme = true; clearInterval(ping); if (code === 4000) return stop('ailleurs'); if (code === 4001) return stop('finie'); if (code === 4002) return stop('close'); plusTard(); };
        s.onopen = () => { liaison?.(true); s.send('ping'); clearInterval(ping); ping = setInterval(() => { if (Date.now() - dernier > 25_000) { try { s.close(); } catch { /* déjà fermé */ } return perdu(); } if (s.readyState === 1) s.send('ping'); }, 10_000); };
        s.onmessage = m => { dernier = Date.now(); if (typeof m.data !== 'string' || m.data === 'pong') return; const o = JSON.parse(m.data); if (o.t === 'etat') { essais = 0; if (!arrete) etat(o); } else if (o.t === 'erreur') erreur?.(o.code, o.message); else if (o.t === 'ferme') { perdu(o.code); try { s.close(); } catch { /* déjà fermé */ } } };
        s.onclose = c => perdu(c.code);
      }
      const dire = (o: object) => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
      relier();
      return { pret: () => dire({ t: 'pret' }), repondre: (n: number, choix: number[]) => dire({ t: 'repondre', n, choix }), suite: (n: number) => dire({ t: 'suite', n }), quitter: () => dire({ t: 'quitter' }), fermer: () => { stop(); ws?.close(1000); } };
    },
  };
}
export type ClientN40 = ReturnType<typeof clientN40>;
