import Lecteur from '../../../composants/Lecteur.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Série en cours', index: false });
export default function Page() { return <Lecteur />; }
