import Panneaux from '../../../composants/Panneaux.jsx';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Panneaux du code de la route : signification, liste complète', description: 'Les 205 panneaux et panonceaux du code de la route avec leur signification : danger, priorité, interdiction, obligation, indication, travaux.', chemin: '/panneaux' });
export default function Page() { return <><Donnees d={fil([['Panneaux', '/panneaux']])} /><Panneaux /></>; }
