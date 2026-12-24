import type { Partie } from './partie.ts';

export interface Env {
  DB: D1Database; PARTIES: DurableObjectNamespace<Partie>;
  SITE: string; GOOGLE_CLIENT_ID: string; GOOGLE_CLIENT_SECRET: string;
  GOOGLE_AUTORISATION?: string; GOOGLE_JETON?: string;                       // faux Google des essais locaux seulement
  LIMITE_CODE?: RateLimit; PHOTOS?: string;                                  // PHOTOS : domaine des photos dans les essais locaux
  LIMITE?: RateLimit; LIMITE_PROGRESSION?: RateLimit; LIMITE_ANONYME?: RateLimit;
}

export type Resultat<T> = { code: Code } | { ok: T };

const ERREURS = {
  requete_invalide: [400, 'Cette demande n’est pas valable.'],
  pseudo_invalide: [400, 'Choisis un pseudo de 2 à 20 caractères : lettres, chiffres, espace, tiret, apostrophe ou point.'],
  non_connecte: [401, 'Connecte-toi pour continuer.'],
  origine_refusee: [403, 'Ouvre n40code.fr pour te connecter et jouer à deux.'],
  pas_ami: [403, 'Vous n’êtes pas amis. Envoie-lui un lien.'],
  google_requis: [403, 'À faire depuis l’appareil connecté avec Google.'],
  ticket_refuse: [403, 'Ce lien de connexion au direct n’est plus valable.'],
  introuvable: [404, 'Introuvable.'],
  detail_efface: [410, 'Le détail des questions est gardé 90 jours.'],
  code_inconnu: [404, 'Ce code n’existe pas ou a expiré. Affiche-en un nouveau sur l’ordinateur.'],
  deja_pris: [409, 'Quelqu’un d’autre a déjà accepté ce défi.'],
  propre_defi: [409, 'C’est ton propre défi. Envoie le lien à quelqu’un.'],
  pas_accepte: [409, 'Ton adversaire n’a pas encore accepté.'],
  pas_encore: [409, 'Finis d’abord ta partie.'],
  mauvaise_question: [409, 'Cette question n’est pas celle en cours.'],
  mauvais_mode: [409, 'Ce défi ne se joue pas de cette façon.'],
  deja_commence: [409, 'La partie a déjà commencé.'],
  deja_fini: [409, 'Ce défi est terminé.'],
  invitation_expiree: [410, 'Cette invitation a expiré. Demande un nouveau lien.'],
  invitation_close: [410, 'Cette invitation n’est plus ouverte.'],
  trop_gros: [413, 'Envoi trop volumineux.'],
  trop_de_requetes: [429, 'Trop de demandes d’un coup. Réessaie dans une minute.'],
  trop_de_defis: [429, 'Tu as trop de défis ouverts. Termine ou annule-en un.'],
  erreur_serveur: [500, 'Un problème est survenu. Réessaie dans un instant.'],
  indisponible: [503, 'Le service est momentanément indisponible.'],
} as const satisfies Record<string, readonly [number, string]>;
export type Code = keyof typeof ERREURS;
export const phrase = (c: Code) => ERREURS[c][1];
export class Refus extends Error { readonly code: Code; constructor(code: Code) { super(code); this.code = code; } }

const ENTETES = {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'CDN-Cache-Control': 'no-store', 'Vary': 'Cookie',
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
};
export const json = (corps: unknown, statut = 200, plus: Record<string, string> = {}) => new Response(JSON.stringify(corps), { status: statut, headers: { ...ENTETES, ...plus } });
export const refuser = (c: Code) => json({ erreur: { code: c, message: phrase(c) } }, ERREURS[c][0], c === 'trop_de_requetes' ? { 'Retry-After': '60' } : {});

// Corps JSON borné, lu au fil de l'eau : la taille annoncée n'est jamais crue sur parole.
export async function corps(req: Request, max = 4096): Promise<Record<string, unknown>> {
  if (+(req.headers.get('Content-Length') ?? 0) > max) throw new Refus('trop_gros');
  const morceaux: Uint8Array[] = []; let n = 0;
  if (req.body) for await (const m of req.body as unknown as AsyncIterable<Uint8Array>) { n += m.byteLength; if (n > max) throw new Refus('trop_gros'); morceaux.push(m); }
  if (!n) return {};
  let o: unknown; try { o = JSON.parse(await new Blob(morceaux).text()); } catch { throw new Refus('requete_invalide'); }
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Refus('requete_invalide');
  return o as Record<string, unknown>;
}

const b64 = (o: Uint8Array) => btoa(String.fromCharCode(...o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const aleatoire = (octets = 32) => b64(crypto.getRandomValues(new Uint8Array(octets)));
export const empreinte = async (s: string) => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
export function debase64url(s: string) { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); }

export function cookie(req: Request, nom: string) {
  for (const p of (req.headers.get('Cookie') ?? '').split(';')) { const i = p.indexOf('='); if (i > 0 && p.slice(0, i).trim() === nom) return p.slice(i + 1).trim(); }
  return null;
}
// __Host- : le navigateur refuse ce cookie s'il n'est pas sûr, limité à ce domaine exact et à tout le site.
export const poserCookie = (nom: string, valeur: string, duree: number) => `${nom}=${valeur}; Path=/; Max-Age=${duree}; HttpOnly; Secure; SameSite=Lax`;

// « Chrome sur Windows » : deux mots choisis dans une liste, jamais le texte envoyé par l'appareil.
export function nomAppareil(req: Request) {
  const u = req.headers.get('User-Agent') ?? '', choix = (L: [RegExp, string][]) => L.find(([r]) => r.test(u))?.[1];
  const nav = choix([[/EdgA?\/|EdgiOS/, 'Edge'], [/OPR\/|OPT\//, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox\/|FxiOS/, 'Firefox'], [/Chrome\/|CriOS/, 'Chrome'], [/Safari\//, 'Safari']]);
  const os = choix([[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/CrOS/, 'Chromebook'], [/Windows/, 'Windows'], [/Macintosh/, 'Mac'], [/Linux/, 'Linux']]);
  return nav && os ? `${nav} sur ${os}` : nav ?? os ?? 'Appareil inconnu';
}

export function hasard(n: number) {                       // entier de 0 à n - 1, sans biais, non devinable
  const max = Math.floor(2 ** 32 / n) * n, t = new Uint32Array(1); do crypto.getRandomValues(t); while (t[0]! >= max); return t[0]! % n;
}
export function melanger<T>(L: readonly T[]): T[] { const M = [...L]; for (let i = M.length - 1; i > 0; i--) { const j = hasard(i + 1); [M[i], M[j]] = [M[j]!, M[i]!]; } return M; }
