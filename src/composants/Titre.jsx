/* Titre d'écran. Sur téléphone il tient sur une ligne, et l'explication passe sous le contenu : l'utile est visible tout de suite. */
export default function Titre({ children, intro, extra }) { return <><div className="titre"><h1>{children}</h1>{extra}</div>{intro && <p className="intro apres">{intro}</p>}</>; }
