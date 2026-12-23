import { nomTheme } from '../lib/avancement.js';
export default function Barres({ T }) {
  return <ul className="barres">{Object.entries(T).map(([t, [a, n]]) => <li key={t}><span>{nomTheme(t)}</span><b>{a} / {n}</b><div className="j"><i className={a / n < .7 ? 'bas' : ''} style={{ width: `${100 * a / n}%` }} /></div></li>)}</ul>;
}
