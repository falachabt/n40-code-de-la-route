import Series from '../../../composants/Series.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Tests de code de la route par thème', description: 'Entraîne-toi au code de la route par séries de 10 questions corrigées une par une, sur les 10 thèmes de l’examen. Tes erreurs reviennent au bon moment.', chemin: '/series' });
export default function Page() { return <Series />; }
