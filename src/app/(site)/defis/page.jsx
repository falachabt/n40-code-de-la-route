import Defis from '../../../composants/Defis.jsx';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Défis et jeux sur le code de la route', description: 'Défi du jour, série sans faute, panneaux contre la montre, carrefours en 3D et défi entre amis avec les mêmes questions.', chemin: '/defis' });
export default function Page() { return <><Donnees d={fil([['Défis', '/defis']])} /><Defis /></>; }
