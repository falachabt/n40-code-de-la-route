import { notFound } from 'next/navigation';
import InvitationDuel from '../../../../composants/InvitationDuel.jsx';
import { meta } from '../../../../lib/seo.jsx';
export const metadata = meta({ titre: 'On te défie au code de la route', description: 'Les mêmes questions pour vous deux. Accepte le défi pour jouer.', index: false });
export default async function Page({ params }) { if (process.env.COMPTES !== '1') notFound(); const { code } = await params; return <InvitationDuel code={decodeURIComponent(code)} />; }
