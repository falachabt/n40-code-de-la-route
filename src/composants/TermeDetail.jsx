import DETAILS from '../lib/termes-details.js';
import { TERMES } from '../lib/termes.js';
import { image, PORTEE } from '../lib/symboles.js';
import { typo } from '../lib/textes.js';
import { adressePanneau } from './Panneau.jsx';
import Tiroir from './Tiroir.jsx';
import Visuel from './Visuel.jsx';

/* La petite image en grand : ce que c'est, à quoi ça sert, quand. Pour un feu, ce qu'il éclaire. */
export default function TermeDetail({ code, fermer }) {
  const t = TERMES[code], [sert, quand, photo] = DETAILS[code], portees = t.images.map(i => i[0] === 'v' && PORTEE[i.slice(2)]).filter(Boolean);
  return <Tiroir titre={t.nom} fermer={fermer} className="etroite terme-detail">
    <div className={'terme-grand n' + t.images.length}>{t.images.map(i => i[0] === 'p' ? <span key={i} className="clair"><img src={adressePanneau(i.slice(2))} alt="" decoding="async" /></span> : <span key={i} className={i[0] === 'v' ? 'nuit' : 'clair'} dangerouslySetInnerHTML={{ __html: image(i) }} />)}</div>
    <p>{typo(sert)}</p>
    {portees.map(p => <div key={p.length} className="terme-portee" dangerouslySetInnerHTML={{ __html: p }} />)}
    {photo && <Visuel v={photo} decrire complet />}
    {quand && <p><b>Quand&nbsp;?</b> {typo(quand)}</p>}
  </Tiroir>;
}
