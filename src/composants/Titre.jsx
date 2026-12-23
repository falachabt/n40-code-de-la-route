/* Titre d'écran. Sur téléphone il tient sur une ligne, et l'explication passe sous le contenu : l'utile est visible tout de suite. */
import Insigne from './Insigne.jsx';
export default function Titre({ children, intro, extra, insigne }) { return <><div className={'titre' + (insigne ? ' avec-insigne' : '')}>{insigne && <Insigne n={insigne} />}<h1>{children}</h1>{extra}</div>{intro && <p className="intro apres">{intro}</p>}</>; }
