import Accueil from '../../../composants/Accueil.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = { ...meta({ titre: 'Ma route', description: 'Les 10 étapes du code de la route, de Strasbourg à Arcachon : leçons, haltes panneaux et péages.', chemin: '/route', index: false }) };
export default function Page() { return <Accueil />; }
