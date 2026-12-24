'use client';
import Visuel from '../composants/Visuel.jsx';
/* Image d'une étape sans animation 3D : panneau, voyant, schéma du site, ou dessin animé propre au détail. « f:appui? » montre l'image d'avant la réponse. */
export default function Image({ v }) { return typeof v === 'string' ? <Visuel v={v.replace('?', '')} decrire complet={!v.endsWith('?')} /> : <div className="schema" role="img" aria-label={v.nom} dangerouslySetInnerHTML={{ __html: v.svg }} />; }
