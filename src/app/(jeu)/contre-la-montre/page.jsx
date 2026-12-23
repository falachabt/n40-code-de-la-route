import { Suspense } from 'react';
import Chrono from '../../../composants/Chrono.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Panneaux contre la montre', index: false });
export default function Page() { return <Suspense fallback={<p className="charge">Prêt ?</p>}><Chrono /></Suspense>; }
