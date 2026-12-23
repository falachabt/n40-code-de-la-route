// Le parcours, sans écran : ordre des bornes, prochaine étape, kilomètres. Toutes les fonctions reçoivent l'état de progression.
import { ETAPES, KM_TOTAL } from '../data/cours.js'; import HALTES from '../data/haltes.js';
export { HALTES };
export const SEUIL = 80, TAILLE_HALTE = 10;
const note = (etat, id) => etat.peages[id] ?? 0;                 // les haltes se rangent avec les péages : même fusion entre appareils
export const leconFaite = (etat, l) => !!etat.lecons[l.id], peageFait = (etat, e) => note(etat, e.id) >= SEUIL, halteFaite = (etat, h) => note(etat, h.id) >= SEUIL;
export const nbPeages = etat => ETAPES.filter(e => peageFait(etat, e)).length;   // ne compte jamais une halte

// Les pas d'une étape, dans l'ordre de la route : { type: 'lecon' | 'halte' | 'peage', id, titre, fait, lecon | halte | etape }
export function pas(etat, e) {
  const L = [];
  for (const l of e.lecons) {
    L.push({ type: 'lecon', id: l.id, titre: l.titre, fait: leconFaite(etat, l), lecon: l });
    for (const h of HALTES) if (h.etape === e.id && h.apres === l.id) L.push({ type: 'halte', id: h.id, titre: h.titre, fait: halteFaite(etat, h), halte: h });
  }
  L.push({ type: 'peage', id: e.id, titre: `Péage de ${e.ville}`, fait: peageFait(etat, e), etape: e }); return L;
}
// Prochain pas conseillé. Une halte n'est proposée que si sa leçon est faite et le péage pas encore passé : une progression ancienne ne recule jamais.
export function suivant(etat) {
  for (const e of ETAPES) { const P = pas(etat, e), fini = P.at(-1).fait; const p = P.find((p, i) => !p.fait && (p.type !== 'halte' || (!fini && P.slice(0, i).findLast(x => x.type === 'lecon').fait))); if (p) return { e, ...p }; }
  return null;
}
const longueur = i => (ETAPES[i + 1]?.km ?? KM_TOTAL) - ETAPES[i].km;
// Les kilomètres viennent des leçons et des péages, comme avant. Les haltes sont un entraînement en plus.
export const km = etat => Math.round(ETAPES.reduce((s, e, i) => s + longueur(i) * (e.lecons.filter(l => leconFaite(etat, l)).length + (peageFait(etat, e) ? 1 : 0)) / (e.lecons.length + 1), 0));
// Questions d'une halte : dix panneaux, d'abord ceux jamais vus, puis ceux ratés, puis les autres. Rend des identifiants de js/banque.js.
export function serieHalte(etat, h, melange) { const r = c => { const s = etat.q['P' + c]; return !s ? 0 : s[2] === 0 ? 1 : 2; }; return melange(h.codes).sort((a, b) => r(a) - r(b)).slice(0, TAILLE_HALTE).map(c => 'P' + c); }
