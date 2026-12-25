import { typo } from '../lib/textes.js';
import { symbole } from '../moteur/js/figures.js';

// Quand un texte nomme un feu ou un voyant, le symbole réel suit le nom, une fois par terme et par texte.
const TERMES = [
  [/feux? de croisement/i, 'croisement'], [/feux? de route/i, 'route'], [/feux? de position/i, 'position'],
  [/feux? de brouillard arrière/i, 'brouAR'], [/feux? de brouillard avant|antibrouillards?/i, 'brouAV'],
  [/feux? de détresse|warnings?/i, 'detresse'], [/clignotants?/i, 'clignotant'],
  [/pression d’huile|voyant d’huile/i, 'huile'], [/voyant (de )?batterie/i, 'batterie'],
  [/voyant moteur/i, 'moteur'], [/voyant (de )?frein/i, 'frein'], [/frein à main/i, 'freinMain'],
  [/\bABS\b/, 'abs'], [/\bESP\b/, 'esp'], [/airbags?/i, 'airbag'], [/préchauffage/i, 'prechauffage'],
  [/réserve de carburant/i, 'carburant'], [/pression des pneus/i, 'pneu'], [/ceinture( de sécurité)?/i, 'ceinture']
];
function orner(texte, vus) {
  let reste = texte; const out = [];
  while (reste) {
    let best = null;
    for (const [re, code] of TERMES) { if (vus.has(code)) continue; const m = reste.match(re); if (m && (!best || m.index < best.m.index)) best = { m, code }; }
    if (!best) { out.push(reste); break; }
    const fin = best.m.index + best.m[0].length;
    out.push(reste.slice(0, fin), <span key={out.length} className="symbole" dangerouslySetInnerHTML={{ __html: symbole(best.code) }} />);
    vus.add(best.code); reste = reste.slice(fin);
  }
  return out;
}
export default function Gras({ children }) {
  const vus = new Set();
  return typo(children).split(/\*\*(.+?)\*\*/g).map((m, i) => i % 2 ? <b key={i}>{orner(m, vus)}</b> : <span key={i}>{orner(m, vus)}</span>);
}
