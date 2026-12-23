import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Appareil from '../../../composants/Appareil.jsx';
import { clientN40 } from '../../../lib/client-api.js';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Connecter un autre appareil', description: 'Ouvrir son compte N40 sur un ordinateur sans accès à Google.', index: false });
export default function Page() { if (process.env.COMPTES !== '1' || !clientN40().demanderCode) notFound(); return <Suspense fallback={<p className="charge">Un instant…</p>}><Appareil /></Suspense>; }
