import { Suspense } from 'react';
import Volant from '../../../composants/Volant.jsx';
import { meta } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Au volant', index: false });
export default function Page() { return <Suspense fallback={<p className="charge">Le jeu arrive…</p>}><Volant /></Suspense>; }
