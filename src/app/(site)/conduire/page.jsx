import Conduire from '../../../composants/Conduire.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Simulateur de conduite gratuit pour le permis B', description: 'Conduis pour de vrai le code que tu apprends : démarrer, passer les vitesses, feux, stop, priorité à droite, giratoire. À la manette, au clavier ou au doigt.', chemin: '/conduire' });
export default function Page() { return <Conduire />; }
