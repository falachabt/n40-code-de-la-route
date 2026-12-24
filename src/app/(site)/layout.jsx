import Bienvenue from '../../composants/Bienvenue.jsx';
import DefiRecu from '../../composants/DefiRecu.jsx';
import Demenagement from '../../composants/Demenagement.jsx';
import Installer from '../../composants/Installer.jsx';
import Entete from '../../composants/Entete.jsx';
export default function Site({ children }) { return <><a className="saut" href="#vue">Aller au contenu</a><Entete /><main id="vue" tabIndex={-1}>{children}</main><Bienvenue /><DefiRecu /><Installer /><Demenagement /></>; }
