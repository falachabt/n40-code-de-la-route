import Cours from '../../../composants/Cours.jsx';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Cours de code de la route gratuits', description: 'Toutes les leçons du code de la route pour le permis B, classées par thème officiel : priorités, panneaux, vitesse, alcool, autoroute, premiers secours.', chemin: '/cours' });
export default function Page() { return <><Donnees d={fil([['Cours', '/cours']])} /><Cours /></>; }
