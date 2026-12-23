import Ico from './Ico.jsx';
/* L'insigne d'un jeu : la même forme, la même couleur et le même dessin partout (route, défis, résultats, panneaux du bas). */
const F = {
  faute: ['jaune', 'defis'], chrono: ['noir rond', 'examens'], question: ['bleu rond', 'question'], jour: ['rouge', 'calendrier'], duel: ['bleu', 'duel'],
  croix: ['danger', 'croisement'], ami: ['blanc', 'envoyer'], code: ['blanc', 'code'], revoir: ['rouge rond', 'rejouer'], serie: ['blanc', 'series'], theme: ['blanc', 'series'], examen: ['noir', 'series'], examens: ['noir', 'series']
};
export const aInsigne = n => n in F;
export default function Insigne({ n, petit }) { const f = F[n]; return f ? <i className={`insigne ${f[0]}${petit ? ' petit' : ''}`} aria-hidden="true"><Ico n={f[1]} /></i> : null; }
