import { typo } from '../lib/textes.js';
import { reperer } from '../lib/termes.js';
import Terme from './Terme.jsx';

/* Un texte de cours ou d'explication : **gras**, et une petite image après chaque mot que l'on ne connaît pas forcément (src/lib/termes.js), une fois par terme.
   carte : « leçon|titre » ou l'identifiant de la question, pour les mots qui n'ont ce sens que là.   deja : termes montrés plus haut, à ne pas répéter.
   simple : l'image sans le détail en grand, là où le texte est déjà dans un bouton. */
export default function Gras({ children, carte, deja, simple }) {
  const brut = typo(children).split(/\*\*(.+?)\*\*/g), texte = brut.join(''), gras = []; let n = 0;
  brut.forEach((m, i) => { if (i % 2) gras.push([n, n + m.length]); n += m.length; });
  const bout = (a, b) => {                               // de a à b, avec ses passages en gras
    const out = []; let k = a;
    for (const [x, y] of gras) { const d = Math.max(k, x), f = Math.min(b, y); if (d >= f) continue; if (d > k) out.push(texte.slice(k, d)); out.push(<b key={d}>{texte.slice(d, f)}</b>); k = f; }
    if (k < b) out.push(texte.slice(k, b)); return out;
  };
  const out = []; let k = 0;
  for (const { code, a, b } of reperer(texte, carte, deja)) {
    const dernier = Math.max(a, texte.lastIndexOf(' ', b - 1) + 1), fin = b + /^\u00a0?[,.;:!?…»)]*/.exec(texte.slice(b))[0].length;
    if (a > k) out.push(<span key={k}>{bout(k, a)}</span>);
    // Le dernier mot, son image et la ponctuation restent ensemble : jamais une image ou une virgule seule en début de ligne.
    out.push(<Terme key={'t' + a} code={code} simple={simple} avant={bout(a, dernier)} mot={bout(dernier, b)} apres={bout(b, fin)} />); k = fin;
  }
  if (k < texte.length) out.push(<span key={k}>{bout(k, texte.length)}</span>);
  return out;
}
