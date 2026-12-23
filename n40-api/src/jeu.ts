// Les règles d'un défi, sans réseau ni base : chaque fonction reçoit l'heure et modifie la partie.
import { correction, publique, type QDefi } from './banque.ts';
import type { Code } from './outils.ts';

export const LIMITE = 20_000, GRACE = 1_000, DECOMPTE = 3_000, CORRECTION = 8_000, ABANDON = 45_000, SILENCE = 25_000;
// Le temps de lire la question, à voix haute ou non, passe avant les 20 s de réponse : le même pour les deux joueurs, qu'ils écoutent ou pas.
export const lecture = (q: Pick<QDefi, 'q' | 'a' | 'ok'>) => Math.min(35_000, 1_000 + 70 * (q.q.length + q.a.reduce((s, r) => s + r.length + 13, 0) + (q.ok.length > 1 ? 22 : 0)));      // 13 : « Réponse A : » ; 22 : « 2 réponses attendues »
const duree = (q: QDefi) => lecture(q) + LIMITE;
export type Role = 'a' | 'b';                             // a : hôte, b : invité
export const autre = (r: Role): Role => r === 'a' ? 'b' : 'a';
export interface Rep { c: number[]; j: 0 | 1; h?: 1 }     // choix, juste, hors délai
export interface Joueur { id: string; pseudo: string; rep: Rep[]; debut: number | null; pret: boolean; suite: boolean; absent: number | null }
export interface P {
  id: string; mode: 'direct' | 'differe'; statut: string; questions: QDefi[]; j: { a: Joueur; b: Joueur | null };
  phase: 'invitation' | 'salle' | 'decompte' | 'question' | 'correction' | 'fin'; n: number; fin: number | null; expire: number;
  gagnant: Role | 'nul' | 'aucun' | null; motif: 'score' | 'abandon' | 'delai' | null; ecrit: boolean;               // ecrit : la base connaît la fin
}
export const joueur = (id: string, pseudo: string): Joueur => ({ id, pseudo, rep: [], debut: null, pret: false, suite: false, absent: 0 });
export const score = (j: Joueur | null) => j ? j.rep.reduce((s, r) => s + r.j, 0) : 0;
export const aFini = (p: P, r: Role) => (p.j[r]?.rep.length ?? 0) >= p.questions.length;
export const actif = (p: P) => p.phase === 'decompte' || p.phase === 'question' || p.phase === 'correction';
export const commence = (p: P) => p.mode === 'direct' ? actif(p) || p.phase === 'fin' : (['a', 'b'] as const).some(r => p.j[r] && (p.j[r]!.debut !== null || p.j[r]!.rep.length > 0));

/** Un choix valable : positions distinctes, dans les bornes. */
export function lireChoix(x: unknown, q: QDefi): number[] | null {
  if (!Array.isArray(x) || x.length > q.a.length || new Set(x).size !== x.length || !x.every(i => Number.isInteger(i) && i >= 0 && i < q.a.length)) return null;
  return [...x].sort((a, b) => a - b);
}
const juste = (q: QDefi, c: number[]): 0 | 1 => c.length === q.ok.length && c.every(i => q.ok.includes(i)) ? 1 : 0;

export function finir(p: P, gagnant: P['gagnant'], motif: P['motif'], statut = 'termine') { p.phase = 'fin'; p.fin = null; p.gagnant = gagnant; p.motif = motif; p.statut = statut; p.ecrit = false; }
function auScore(p: P) { const a = score(p.j.a), b = score(p.j.b); finir(p, a > b ? 'a' : b > a ? 'b' : 'nul', 'score'); }
export function abandonner(p: P, r: Role) { if (p.phase !== 'fin') commence(p) ? finir(p, autre(r), 'abandon') : finir(p, null, null, 'annule'); }

/* ---- Différé : chacun son horloge ---- */
export function servir(p: P, r: Role, t: number) {
  const j = p.j[r]!, manquees: number[] = [];
  if (j.debut !== null && t > j.debut + duree(p.questions[j.rep.length]!)) { manquees.push(j.rep.length); j.rep.push({ c: [], j: 0, h: 1 }); j.debut = null; }
  if (aFini(p, r)) { finDiffere(p); return { fini: true as const, manquees }; }
  j.debut ??= t; const n = j.rep.length, q = p.questions[n]!, d = duree(q);
  return { fini: false as const, n, total: p.questions.length, question: publique(q), restant_ms: j.debut + d - t, lecture_ms: Math.max(0, j.debut + d - LIMITE - t), limite_ms: LIMITE, manquees };
}
export type Servi = ReturnType<typeof servir>;
export function repondre(p: P, r: Role, n: unknown, choix: unknown, t: number): Code | { n: number; juste: boolean; hors_delai: boolean; choix: number[]; correction: ReturnType<typeof correction>; score: number; fini: boolean } {
  const j = p.j[r]!; if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n >= p.questions.length) return 'requete_invalide';
  const q = p.questions[n]!;
  if (n === j.rep.length && j.debut !== null) {
    const c = lireChoix(choix, q); if (!c) return 'requete_invalide';
    const tard = t > j.debut + duree(q) + GRACE; j.rep.push(tard ? { c: [], j: 0, h: 1 } : { c, j: juste(q, c) }); j.debut = null; finDiffere(p);
  } else if (n >= j.rep.length) return 'mauvaise_question';
  const rep = j.rep[n]!; return { n, juste: !!rep.j, hors_delai: !!rep.h, choix: rep.c, correction: correction(q), score: score(j), fini: aFini(p, r) };
}
function finDiffere(p: P) { if (p.phase !== 'fin' && p.j.b && aFini(p, 'a') && aFini(p, 'b')) auScore(p); }

/* ---- Direct : une horloge commune ---- */
function poser(p: P, n: number, t: number) { p.phase = 'question'; p.n = n; p.fin = t + duree(p.questions[n]!) + GRACE; p.j.a.suite = p.j.b!.suite = false; }
function corriger(p: P, t: number) {
  for (const r of ['a', 'b'] as const) { const j = p.j[r]!; if (j.rep.length <= p.n) j.rep.push({ c: [], j: 0, h: 1 }); }
  p.phase = 'correction'; p.fin = t + CORRECTION;
}
function suivante(p: P, t: number) { p.n + 1 < p.questions.length ? poser(p, p.n + 1, t) : auScore(p); }
const present = (j: Joueur | null) => !!j && j.absent === null;

export function pret(p: P, r: Role, t: number) {
  if (p.phase !== 'salle') return; p.j[r]!.pret = true;
  if (p.j.a.pret && p.j.b!.pret && present(p.j.a) && present(p.j.b)) { p.phase = 'decompte'; p.fin = t + DECOMPTE; p.statut = 'en_cours'; }
}
export function repondreDirect(p: P, r: Role, n: unknown, choix: unknown, t: number): Code | null {
  const j = p.j[r]!; if (p.phase !== 'question' || n !== p.n) return 'mauvaise_question'; if (j.rep.length > p.n) return null;      // déjà répondu : rien ne change
  const q = p.questions[p.n]!, c = lireChoix(choix, q); if (!c) return 'requete_invalide';
  j.rep.push({ c, j: juste(q, c) }); if (p.j[autre(r)]!.rep.length > p.n) corriger(p, t); return null;
}
export function suite(p: P, r: Role, n: unknown, t: number) { if (p.phase !== 'correction' || n !== p.n) return; p.j[r]!.suite = true; if (p.j.a.suite && p.j.b!.suite) suivante(p, t); }
export function arrive(p: P, r: Role, t: number) { const j = p.j[r]!; j.absent = null; avancer(p, t); }
export function part(p: P, r: Role, t: number) { const j = p.j[r]; if (!j || j.absent !== null) return; j.absent = t; j.pret = false; }

/** Fait avancer la partie jusqu'à l'instant t. Appelée à chaque réveil et avant chaque action. */
export function avancer(p: P, t: number) {
  if (p.phase === 'fin') return;
  if (p.mode === 'differe' || !actif(p)) {
    if (t < p.expire) return;
    const a = p.mode === 'differe' && aFini(p, 'a'), b = p.mode === 'differe' && aFini(p, 'b');
    return p.phase === 'invitation' ? finir(p, null, null, 'expire') : a !== b ? finir(p, a ? 'a' : 'b', 'delai') : finir(p, 'aucun', 'delai', 'expire');
  }
  const perdu = (r: Role) => { const x = p.j[r]!.absent; return x !== null && t >= x + ABANDON; }, a = perdu('a'), b = perdu('b');
  if (a && b) return finir(p, 'aucun', 'abandon'); if (a && present(p.j.b)) return finir(p, 'b', 'abandon'); if (b && present(p.j.a)) return finir(p, 'a', 'abandon');
  for (let garde = 0; actif(p) && p.fin !== null && t >= p.fin && garde < 200; garde++) {                                   // garde-fou : réveil très tardif
    const f = p.fin; if (p.phase === 'decompte') poser(p, 0, Math.max(f, t - 500)); else if (p.phase === 'question') corriger(p, Math.max(f, t - 500)); else suivante(p, Math.max(f, t - 500));
  }
}
/** Prochain instant où il faudra se réveiller. */
export function reveil(p: P): number | null {
  if (p.phase === 'fin') return null; if (p.mode === 'differe' || !actif(p)) return p.expire;
  return Math.min(p.fin ?? Infinity, ...(['a', 'b'] as const).map(r => p.j[r]?.absent != null ? p.j[r]!.absent! + ABANDON : Infinity));
}

/** L'état complet du direct, vu par un joueur. Ce qu'il n'a pas le droit de voir n'y est pas. */
export function vue(p: P, moi: Role, t: number) {
  const corr = p.phase === 'correction', q = p.phase === 'question' || corr ? p.questions[p.n]! : null;
  const cote = (j: Joueur, aMoi: boolean) => {
    const r = q ? j.rep[p.n] : undefined, vus = p.phase === 'question' ? j.rep.slice(0, p.n) : j.rep;                       // pendant une question, le score ne compte pas la réponse en cours
    return { pseudo: j.pseudo, present: j.absent === null, pret: j.pret, repondu: !!r, choix: corr || (aMoi && r) ? r!.c : null, juste: corr ? !!r!.j : null, score: vus.reduce((s, x) => s + x.j, 0), suite: j.suite };
  };
  const lui = p.j[autre(moi)], absent = actif(p) && lui?.absent != null ? Math.max(0, lui.absent + ABANDON - t) : null;
  const reste = p.fin === null ? null : Math.max(0, p.fin - (p.phase === 'question' ? GRACE : 0) - t);
  return {
    t: 'etat', phase: p.phase, restant_ms: reste, lecture_ms: p.phase === 'question' ? Math.max(0, reste! - LIMITE) : 0, n: p.n, total: p.questions.length, question: q && publique(q), correction: corr ? correction(q!) : null,
    moi: cote(p.j[moi]!, true), autre: lui && cote(lui, false), retour_avant_ms: absent, issue: issue(p.gagnant, moi), motif: p.motif, statut: p.statut,
  };
}
export type Vue = ReturnType<typeof vue>;
export const issue = (g: string | null, moi: Role) => g === null ? null : g === 'nul' ? 'egalite' : g === 'aucun' ? 'sans_vainqueur' : g === moi ? 'gagne' : 'perdu';
