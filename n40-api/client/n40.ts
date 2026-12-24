// Client du serveur N40, sans dépendance. À copier dans le site. Voir CONTRAT.md.
export type Role = 'hote' | 'invite'; export type Issue = 'gagne' | 'perdu' | 'egalite' | 'sans_vainqueur' | null; export type Motif = 'score' | 'abandon' | 'delai' | null;
export type Statut = 'attente' | 'accepte' | 'en_cours' | 'termine' | 'refuse' | 'annule' | 'expire'; export type Mode = 'direct' | 'differe';
export interface Moi { id: string; pseudo: string; cree: number; photo: string | null; photo_visible: boolean; session: 'google' | 'code' }
export interface Appareil { id: string; nom: string; type: 'google' | 'code'; cree: number; vu: number; actuel: boolean }
export interface CodeAppareil { code: string; lien: string; expire: number; intervalle_ms: number }
export interface Defi {
  id: string; mode: Mode; nb: number; theme: string; statut: Statut; role: Role; adversaire: { pseudo: string; ami_id: string | null; photo: string | null } | null; code: string | null; sans_lien: boolean; cree: number; expire: number; fini_le: number | null; detail: boolean;
  moi: { repondu: number; fini: boolean; score: number }; autre: { fini: boolean; score: number | null }; issue: Issue; motif: Motif;
}
export interface Ami { id: string; pseudo: string; photo: string | null; bilan: { joues: number; gagnes: number; perdus: number; egalites: number }; dernier: number | null }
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
    /** Ses amis voient-ils sa photo ? Elle, la voit toujours. */
    montrerPhoto: async (photo_visible: boolean) => (await appel<{ moi: Moi }>('PATCH', 'moi', { photo_visible })).moi,
    /** Toutes ses données, en JSON : à enregistrer en fichier. Session Google seulement. */
    exporter: () => appel<Record<string, unknown>>('GET', 'moi/export'),
    deconnecter: (partout = false) => appel<{ ok: true }>('POST', 'deconnexion', { partout }),
    supprimerCompte: () => appel<{ ok: true }>('DELETE', 'moi', { confirmer: 'SUPPRIMER' }),
    appareils: async () => (await appel<{ appareils: Appareil[] }>('GET', 'appareils')).appareils,
    retirerAppareil: (id: string) => appel<{ ok: true }>('DELETE', `appareils/${e(id)}`),
    /** Sur l'ordinateur sans Google : le code à afficher, puis `attendreAppareil` toutes les `intervalle_ms`. */
    demanderCode: () => appel<CodeAppareil>('POST', 'appareil'),
    attendreAppareil: async () => (await appel<{ etat: 'attente' | 'ok' | 'refuse' | 'expire' }>('POST', 'appareil/attente')).etat,
    /** Sur le téléphone : à qui est ce code, puis la confirmation. Toujours montrer l'avertissement avant de confirmer. */
    voirAppareil: async (code: string) => (await appel<{ appareil: { nom: string; cree: number } }>('POST', 'appareil/voir', { code })).appareil,
    confirmerAppareil: (code: string, accepter: boolean) => appel<{ ok: true }>('POST', 'appareil/confirmer', { code, accepter }),
    lireProgression: <E>() => appel<{ version: number; etat: E | null }>('GET', 'progression'),
    /** `quitte` : quand la page se ferme. Le navigateur limite alors l'envoi à 64 Ko, au-delà il part normalement. */
    envoyerProgression: <E>(etat: E, quitte = false) => appel<{ version: number; etat: E }>('POST', 'progression', { etat }, quitte && JSON.stringify(etat).length < 60_000 ? { keepalive: true } : {}),
    creerDefi: (d: { mode: Mode; nb: 10 | 20 | 40; theme?: string; ami?: string }) => appel<{ defi: Defi; lien: string | null; existant: boolean }>('POST', 'defis', d),
    defis: async () => (await appel<{ defis: Defi[] }>('GET', 'defis')).defis,
    /** La pastille : `nombre`. À l'ouverture et au retour au premier plan, pas plus d'une fois toutes les 30 s. */
    recus: () => appel<{ nombre: number; recus: Defi[]; a_jouer: Defi[] }>('GET', 'defis/recus'),
    accepterDefi: async (id: string) => (await appel<{ defi: Defi }>('POST', `defis/${e(id)}/accepter`)).defi,
    refuserDefi: (id: string) => appel<{ ok: true }>('POST', `defis/${e(id)}/refuser`),
    historique: ({ avant, ami }: { avant?: number; ami?: string } = {}) => appel<{ defis: Defi[]; suite: number | null }>('GET', 'historique' + (avant || ami ? '?' + new URLSearchParams({ ...(avant ? { avant: String(avant) } : {}), ...(ami ? { ami } : {}) }) : '')),
    amis: () => appel<{ amis: Ami[]; bloques: { id: string; pseudo: string }[] }>('GET', 'amis'),
    changerAmi: (id: string, action: 'retirer' | 'bloquer' | 'debloquer') => appel<{ ok: true }>('POST', `amis/${e(id)}`, { action }),
    defi: async (id: string) => (await appel<{ defi: Defi }>('GET', `defis/${e(id)}`)).defi,
    detail: async (id: string) => (await appel<{ questions: { question: Question; correction: Correction; moi: { choix: number[]; juste: boolean } | null; autre: { choix: number[]; juste: boolean } | null }[] }>('GET', `defis/${e(id)}/detail`)).questions,
    annuler: async (id: string) => (await appel<{ defi: Defi }>('POST', `defis/${e(id)}/annuler`)).defi,
    invitation: async (code: string) => (await appel<{ invitation: Invitation }>('GET', `invitations/${e(code)}`)).invitation,
    accepter: async (code: string) => (await appel<{ defi: Defi }>('POST', `invitations/${e(code)}/accepter`)).defi,
    refuser: (code: string) => appel<{ ok: true }>('POST', `invitations/${e(code)}/refuser`),
    question: (id: string) => appel<Servie>('POST', `defis/${e(id)}/question`),
    repondre: (id: string, n: number, choix: number[]) => appel<Verdict>('POST', `defis/${e(id)}/reponse`, { n, choix }),

    /** Le direct, avec reconnexion. Si le réseau bloque le WebSocket, passe seul par l'adresse du site. `fin` est appelé une seule fois : il n'y a plus rien à attendre. */
    direct(id: string, { etat, liaison, erreur, fin }: { etat: (s: EtatDirect) => void; liaison?: (ok: boolean) => void; erreur?: (code: string, message: string) => void; fin?: (raison: 'finie' | 'close' | 'ailleurs' | 'impossible') => void }) {
      let ws: WebSocket | null = null, ping: ReturnType<typeof setInterval> | undefined, retente: ReturnType<typeof setTimeout> | undefined, essais = 0, arrete = false, dernier = 0, vu = false, rates = 0, relais = false, file: object[] = [], enCours = false;
      const stop = (r?: 'finie' | 'close' | 'ailleurs' | 'impossible') => { if (arrete) return; arrete = true; clearInterval(ping); clearTimeout(retente); if (r) fin?.(r); };
      const plusTard = () => { if (arrete) return; liaison?.(false); clearTimeout(retente); retente = setTimeout(relier, Math.min(8000, 500 * 2 ** essais++) + Math.random() * 300); };
      const definitif = (x: unknown) => { const c = (x as ErreurN40).code; if (c === 'deja_fini') stop('finie'); else if (['introuvable', 'non_connecte', 'mauvais_mode'].includes(c)) { erreur?.(c, (x as Error).message); stop('impossible'); } else return false; return true; };
      /* Sans WebSocket : on demande l'état environ une fois par seconde, et tout de suite après chaque geste. */
      async function passer() {
        if (arrete || enCours) return; enCours = true; clearTimeout(retente); const m = file[0]; let attente = 1100;
        try {
          const o = await appel<{ etat: EtatDirect; erreur?: { code: string; message: string } }>('POST', `defis/${e(id)}/direct`, m ? { message: m } : {});
          if (m) file.shift(); if (essais) liaison?.(true); essais = 0; if (!arrete) { if (o.erreur) erreur?.(o.erreur.code, o.erreur.message); etat(o.etat); if (o.etat.phase === 'fin') stop(o.etat.statut === 'termine' || o.etat.motif ? 'finie' : 'close'); }
        } catch (x) { if (!definitif(x)) { if (!essais) liaison?.(false); attente = Math.min(8000, 1100 * 2 ** essais++); } }
        enCours = false; if (!arrete) retente = setTimeout(passer, file.length && !essais ? 0 : attente);
      }
      const basculer = () => { if (arrete || relais) return; relais = true; clearInterval(ping); clearTimeout(retente); const s = ws; ws = null; try { s?.close(); } catch { /* jamais ouvert */ } liaison?.(true); passer(); };
      async function relier() {
        if (arrete || relais) return; let url: string;
        try { url = (await appel<{ url: string }>('POST', `defis/${e(id)}/ticket`)).url; }
        catch (x) { return definitif(x) ? undefined : plusTard(); }
        if (arrete) return; let s: WebSocket; try { s = ws = ouvrir(url); } catch { return basculer(); } dernier = Date.now(); let ferme = false;
        const delai = vu ? undefined : setTimeout(() => { if (!vu && !ferme) { ferme = true; basculer(); } }, 5000);           // rien reçu : ce réseau ne laisse pas passer
        const perdu = (code = 0) => { if (ferme) return; ferme = true; clearInterval(ping); clearTimeout(delai); if (code === 4000) return stop('ailleurs'); if (code === 4001) return stop('finie'); if (code === 4002) return stop('close'); if (!vu && ++rates >= 2) return basculer(); plusTard(); };
        s.onopen = () => { if (ferme) return s.close(); liaison?.(true); s.send('ping'); clearInterval(ping); ping = setInterval(() => { if (Date.now() - dernier > 25_000) { try { s.close(); } catch { /* déjà fermé */ } return perdu(); } if (s.readyState === 1) s.send('ping'); }, 10_000); };
        s.onmessage = m => { if (relais) return; dernier = Date.now(); if (typeof m.data !== 'string' || m.data === 'pong') return; const o = JSON.parse(m.data); if (o.t === 'etat') { essais = 0; vu = true; clearTimeout(delai); if (!arrete) etat(o); } else if (o.t === 'erreur') erreur?.(o.code, o.message); else if (o.t === 'ferme') { perdu(o.code); try { s.close(); } catch { /* déjà fermé */ } } };
        s.onclose = c => perdu(c.code);
      }
      const dire = (o: object) => { if (relais) { if (!arrete) { file.push(o); passer(); } } else if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
      relier();
      return { pret: () => dire({ t: 'pret' }), repondre: (n: number, choix: number[]) => dire({ t: 'repondre', n, choix }), suite: (n: number) => dire({ t: 'suite', n }), quitter: () => dire({ t: 'quitter' }), fermer: () => { stop(); ws?.close(1000); if (relais && file.some(m => (m as { t: string }).t === 'quitter')) appel('POST', `defis/${e(id)}/direct`, { message: { t: 'quitter' } }, { keepalive: true }).catch(() => {}); } };
    },
  };
}
export type ClientN40 = ReturnType<typeof clientN40>;
