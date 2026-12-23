import Entete from '../../composants/Entete.jsx';
import Pied from '../../composants/Pied.jsx';
export default function Site({ children }) { return <><a className="saut" href="#vue">Aller au contenu</a><Entete /><main id="vue" tabIndex={-1}>{children}<Pied /></main></>; }
