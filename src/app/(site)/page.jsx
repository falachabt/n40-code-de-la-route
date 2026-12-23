import Accueil from '../../composants/Accueil.jsx';
import { meta, Donnees, SITE } from '../../lib/seo.jsx';
const description = 'Révise le code de la route gratuitement et sans compte : 37 leçons, séries corrigées, examens blancs de 40 questions, situations en 3D et tous les panneaux.';
export const metadata = meta({ absolu: 'Code de la route gratuit, permis B : cours, tests et panneaux · N40', description, chemin: '/' });
export default function Page() { return <><Donnees d={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'N40', url: SITE, inLanguage: 'fr', description }} /><Accueil /></>; }
