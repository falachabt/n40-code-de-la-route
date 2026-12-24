import Link from 'next/link';
import Ico from './Ico.jsx';
import Lancer from './Lancer.jsx';
/* Une liste groupée : un cadre pour tout le groupe, un filet entre les lignes. Voir DESIGN.md. */
export function Liste({ titre, children, className = '', ...reste }) { return <section className={'groupe ' + className} {...reste}>{titre && <h2>{titre}</h2>}<ul className="liste-g">{children}</ul></section>; }
/* Une ligne qui se touche en entier : un lien (href), une série à lancer (type), ou un geste (onClick). */
export function Rangee({ href, type, args, onClick, ico, avant, titre, note, valeur, ton = '', disabled }) {
  const dedans = <>{ico ? <Ico n={ico} className="ico" /> : avant}<span className="mots"><b>{titre}</b>{note && <small>{note}</small>}</span>{valeur != null && <span className={'valeur ' + ton}>{valeur}</span>}<Ico n="chevron" className="chev" /></>;
  return <li>{href ? <Link className="rangee" href={href}>{dedans}</Link> : type ? <Lancer className="rangee" type={type} args={args} disabled={disabled}>{dedans}</Lancer> : <button type="button" className="rangee" onClick={onClick} disabled={disabled}>{dedans}</button>}</li>;
}
