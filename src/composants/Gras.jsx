export default function Gras({ children }) { return String(children).split(/\*\*(.+?)\*\*/g).map((m, i) => i % 2 ? <b key={i}>{m}</b> : m); }
