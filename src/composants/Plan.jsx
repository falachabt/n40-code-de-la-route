import { adressePanneau } from './Panneau.jsx';
/* Carrefour vu de haut, dessiné à plat : remplace la 3D quand le navigateur ne la gère pas. Même situation, mêmes couleurs. */
const TOUR = { S: 0, W: 90, N: 180, E: 270 }, TEINTE = { bleu: '#0b4ea2', rouge: '#d3202b', vert: '#1d8a4a', orange: '#ef7d1a', noir: '#23262c', blanc: '#f7f7f7', jaune: '#f4c21f' }, FEU = { vert: '#22c06a', orange: '#ff9d1c', rouge: '#ff4040' };
const TAILLE = { voiture: [15, 30], utilitaire: [17, 36], camion: [18, 48], bus: [18, 52], moto: [8, 20] };
const VOIE = 13, BORD = 27, ARRET = 40;                  // axe de la voie, demi-chaussée, ligne d'effet
const TRAJET = { T: `M${VOIE} 34V-52`, D: `M${VOIE} 34V24Q${VOIE} ${VOIE} 24 ${VOIE}H46`, G: `M${VOIE} 34V2Q${VOIE} -${VOIE} 0 -${VOIE}H-46` };
export const planPossible = s => s?.r === 'x' && s.v?.every(v => v[2] in TOUR && v[3] in TRAJET);
export default function Plan({ spec }) {
  const autos = [['voiture', 'bleu', 'S', spec.mvS ?? 'T'], ...spec.v], ou = (b, x, y) => { const a = TOUR[b] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
  return <svg className="plan" viewBox="-160 -100 320 200" role="img" aria-label="Le carrefour vu de haut">
    <path d={`M-160 0H160M0 -100V100`} stroke="#eef0f2" strokeWidth={BORD * 2 + 14} /><path d="M-160 0H160M0 -100V100" stroke="#4a4e56" strokeWidth={BORD * 2} />
    {Object.entries(TOUR).map(([b, a]) => <g key={b} transform={`rotate(${a})`}><path d={`M0 ${ARRET + 4}V170`} stroke="#fff" strokeWidth="1.6" strokeDasharray="9 7" />{spec.lg?.[b] && <path d={`M2 ${ARRET}H${BORD - 1}`} stroke="#fff" strokeWidth={spec.lg[b] === 'stop' ? 4 : 3} strokeDasharray={spec.lg[b] === 'stop' ? undefined : '4 3'} />}</g>)}
    {autos.map(([g, c, b, m], i) => { const [l, h] = TAILLE[g] ?? TAILLE.voiture; return <g key={i} transform={`rotate(${TOUR[b]})`}>
      <path d={TRAJET[m]} fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" opacity=".9" /><path d={TRAJET[m]} fill="none" stroke={TEINTE[c] ?? '#666'} strokeWidth="3" strokeLinecap="round" /><path d={m === 'T' ? `M${VOIE - 5} -50l5 -9 5 9z` : m === 'D' ? `M44 ${VOIE - 5}l9 5 -9 5z` : `M-44 -${VOIE + 5}l-9 5 9 5z`} fill={TEINTE[c]} stroke="#fff" strokeWidth="1" />
      <rect x={VOIE - l / 2} y={ARRET + 5} width={l} height={h} rx={g === 'moto' ? 4 : 5} fill={TEINTE[c] ?? '#666'} stroke="#fff" strokeWidth="1.6" /><rect x={VOIE - l / 2 + 2.5} y={ARRET + 11} width={l - 5} height={g === 'moto' ? 4 : 6} rx="1.5" fill={c === 'noir' ? '#8b929c' : '#16181d'} opacity=".75" /></g>; })}
    {spec.sg?.map(([code, b], i) => { const [x, y] = ou(b, BORD + 21, ARRET + 14); return <image key={i} href={adressePanneau(code)} x={x - 13} y={y - 13} width="26" height="26" />; })}
    {spec.fx && Object.entries(spec.fx).map(([b, c]) => { const [x, y] = ou(b, BORD + 21, ARRET - 9); return <g key={b}><rect x={x - 7} y={y - 7} width="14" height="14" rx="4" fill="#16181d" /><circle cx={x} cy={y} r="4.6" fill={FEU[c] ?? '#888'} /></g>; })}
  </svg>;
}
