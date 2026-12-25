import Labo from '../../../composants/Labo.jsx';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Calcul de la distance d’arrêt selon la vitesse', description: 'Calcule ta distance d’arrêt de 30 à 130 km/h, sur route sèche, mouillée ou enneigée : distance de réaction, distance de freinage et total.', chemin: '/distance-arret' });
export default function Page() { return <><Donnees d={fil([['Distance d’arrêt', '/distance-arret']])} /><Labo /></>; }
