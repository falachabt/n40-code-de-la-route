import Examens from '../../../composants/Examens.jsx';
import { NB_EXAMENS } from '../../../lib/examens.js';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Mes examens blancs', description: `${NB_EXAMENS} examens blancs gratuits du code de la route, comme le jour J : 40 questions, 20 secondes chacune, 35 bonnes réponses pour réussir.`, chemin: '/examens', index: false });
export default function Page() { return <Examens />; }
