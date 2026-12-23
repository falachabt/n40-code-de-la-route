import { notFound } from 'next/navigation';
import Compte from '../../../composants/Compte.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Mon compte', description: 'Retrouver sa progression sur ses appareils.', index: false });
export default function Page() { if (process.env.COMPTES !== '1') notFound(); return <Compte />; }
