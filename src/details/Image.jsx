'use client';
import Visuel from '../composants/Visuel.jsx';
/* Image d'une étape sans animation 3D : panneau, voyant, schéma du site, ou dessin animé propre au détail. */
export default function Image({ v }) { return typeof v === 'string' ? <Visuel v={v} decrire complet /> : <div className="schema" role="img" aria-label={v.nom} dangerouslySetInnerHTML={{ __html: v.svg }} />; }
