import brut from './banque.json';
import { hasard, melanger } from './outils.ts';

interface QBanque { id: string; t: string; le: string; q: string; a: string[]; ok: number[]; x: string; v: unknown; ref: string; g: string }
const BANQUE = brut as unknown as QBanque[];
/** Question figée dans un défi : réponses déjà mélangées, `ok` en positions affichées. Ne sort jamais telle quelle. */
export interface QDefi { id: string; q: string; a: string[]; ok: number[]; x: string; v: unknown; ref: string; le: string }

const REPARTITION: Record<string, number> = { L: 9, C: 5, R: 5, U: 6, D: 3, A: 2, P: 3, M: 3, S: 2, E: 2 };   // la même que l'examen blanc du site
export const THEMES = ['mixte', ...Object.keys(REPARTITION)];
const PANNEAU_RARE = /^P(M|B9[ce]|B4[1-4]|CE)/;
const groupe = (t: string, g: string) => BANQUE.filter(q => q.t === t && q.g === g && !(g === 'pan' && PANNEAU_RARE.test(q.id)));

// Même règle d'affichage que le site : mélangé, sauf nombres et oui/non, et « aucun » en dernier.
function ordre(a: string[]) {
  const I = a.map((_, i) => i); if (a.some(r => /^(Oui|Non)\b| : (oui|non)$/.test(r)) || a.every(r => /^[+-]?\d/.test(r))) return I;
  const fin = I.filter(i => /^(À )?[Aa]ucun/.test(a[i]!)); return [...melanger(I.filter(i => !fin.includes(i))), ...fin];
}
function figer(q: QBanque): QDefi {
  const o = ordre(q.a); return { id: q.id, q: q.q, a: o.map(i => q.a[i]!), ok: o.flatMap((i, k) => q.ok.includes(i) ? [k] : []), x: q.x, v: q.v, ref: q.ref, le: q.le };
}
export function tirer(theme: string, nb: number): QDefi[] {
  const places = theme === 'mixte' ? melanger(Object.entries(REPARTITION).flatMap(([t, n]) => Array<string>(n).fill(t))).slice(0, nb) : Array<string>(nb).fill(theme);
  const pris = new Set<string>(), L: QBanque[] = [];
  for (const t of places) {
    const h = hasard(10), g = t !== 'L' ? 'ecr' : h < 6 ? 'ecr' : h < 8 ? 'pan' : 'gen';                                    // code de la route : 60 % rédigées, 20 % panneaux, 20 % carrefours
    let choix = groupe(t, g).filter(q => !pris.has(q.id)); if (!choix.length) choix = BANQUE.filter(q => q.t === t && !pris.has(q.id));
    const q = choix[hasard(choix.length)]!; pris.add(q.id); L.push(q);
  }
  return L.map(figer);
}

/** Ce que voit un joueur avant de valider : ni identifiant, ni explication, ni ordre de passage du carrefour. */
export function publique(q: QDefi) {
  let v = q.v; if (v && typeof v === 'object' && 'ordre' in v) { const { ordre: _, ...reste } = v as Record<string, unknown>; v = reste; }
  return { q: q.q, a: q.a, v, multi: q.ok.length };
}
export const correction = (q: QDefi) => ({ id: q.id, ok: q.ok, x: q.x, ref: q.ref, le: q.le, v: q.v });
