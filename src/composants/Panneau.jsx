import version from '../moteur/version.json';
import { TITRES } from '../lib/panneaux.js';

/* Un panneau officiel, servi en SVG. « decrire » donne son nom ; sinon le texte ne révèle pas la réponse. */
export const adressePanneau = code => `/panneaux/${code}.svg?v=${version.panneaux}`;
export default function Panneau({ code, decrire, deco, presse }) {
  return <img className="pn" width="100" height="100" src={adressePanneau(code)} alt={deco ? '' : decrire ? TITRES.get(code) ?? 'Panneau' : 'Panneau à reconnaître'} loading={presse ? 'eager' : 'lazy'} decoding="async" draggable="false" />;
}
