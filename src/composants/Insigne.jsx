import Ico from './Ico.jsx';
/* L'icône d'un jeu : le même dessin partout (liste, résultat, panneau du bas), d'une seule couleur. */
const F = { faute: 'defis', chrono: 'examens', question: 'question', jour: 'calendrier', duel: 'duel', croix: 'croisement', ami: 'envoyer', code: 'code', revoir: 'rejouer', serie: 'series', theme: 'series', examen: 'series', mesure: 'reglages', examens: 'series' };
export const icone = n => F[n];
export default function Insigne({ n, petit }) { return F[n] ? <Ico n={F[n]} className={'insigne' + (petit ? ' petit' : '')} /> : null; }
