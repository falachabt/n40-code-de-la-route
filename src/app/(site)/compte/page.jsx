import Compte from '../../../composants/Compte.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Profil et réglages', description: 'Compte, appareils connectés, lecture audio et objectif du jour.', index: false });
export default function Page() { return <Compte />; }
