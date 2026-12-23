import { typo } from '../lib/textes.js';
export default function Gras({ children }) { return typo(children).split(/\*\*(.+?)\*\*/g).map((m, i) => i % 2 ? <b key={i}>{m}</b> : m); }
