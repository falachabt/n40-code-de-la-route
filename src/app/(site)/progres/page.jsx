import Progres from '../../../composants/Progres.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Mes progrès', chemin: '/progres', index: false });
export default function Page() { return <Progres />; }
