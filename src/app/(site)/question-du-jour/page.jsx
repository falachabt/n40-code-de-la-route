import QuestionDuJour from '../../../composants/QuestionDuJour.jsx';
import Titre from '../../../composants/Titre.jsx';
import { meta, fil, Donnees } from '../../../lib/seo.jsx';
export const metadata = meta({ titre: 'Question du jour : qui passe en premier ?', description: 'Chaque jour, un carrefour en 3D et une question de priorité. La correction montre l’ordre de passage.', chemin: '/question-du-jour' });
export default function Page() { return <><Donnees d={fil([['Question du jour', '/question-du-jour']])} /><div className="page"><Titre insigne="question" intro="Un nouveau carrefour chaque jour, le même pour tout le monde. Tu es dans la voiture bleue.">Question du jour</Titre><QuestionDuJour /></div></>; }
