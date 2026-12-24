import Conduire from '../../../composants/Conduire.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Simulateur de conduite gratuit pour le permis B', description: 'Mets le code de la route en pratique dans un simulateur : priorités, ville, autoroute, météo, manœuvres et imprévus. À la manette, au clavier ou au doigt.', chemin: '/conduire' });
export default function Page() { return <Conduire />; }
