import '../../vitrine/vitrine.css';
import Entete from '../../vitrine/Entete.jsx';
import Pied from '../../vitrine/Pied.jsx';
export default function Vitrine({ children }) { return <div className="v"><a className="saut" href="#vue">Aller au contenu</a><Entete /><main id="vue" tabIndex={-1}>{children}</main><Pied /></div>; }
