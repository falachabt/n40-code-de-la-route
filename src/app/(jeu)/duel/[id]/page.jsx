import { notFound } from 'next/navigation';
import Duel from '../../../../composants/Duel.jsx';
import { meta } from '../../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Défi à deux', description: 'Défi à deux sur le code de la route.', index: false });
export default async function Page({ params }) { if (process.env.COMPTES !== '1') notFound(); const { id } = await params; return <Duel key={id} id={decodeURIComponent(id)} />; }
