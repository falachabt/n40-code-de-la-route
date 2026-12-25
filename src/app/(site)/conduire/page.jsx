import Conduire from '../../../composants/Conduire.jsx';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Simulateur de conduite gratuit pour le permis B', description: 'Conduis pour de vrai le code que tu apprends : ville, autoroute, montagne, créneau, pluie, nuit, pannes et examen blanc. À la manette, au clavier ou au doigt.', chemin: '/conduire' });
export default function Page() { return <><Donnees d={fil([['Conduire', '/conduire']])} /><Conduire /></>; }
