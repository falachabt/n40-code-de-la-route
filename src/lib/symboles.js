/* Les petites images posées à côté des mots, et leur version en grand. Tout tient dans un carré de 100 x 100.
   v:CODE  voyant du tableau de bord ou commande, sur fond sombre, dans sa couleur réelle
   p:CODE  panneau officiel (public/panneaux)
   o:CODE  objet ou marquage dessiné ici */
import { VOYANTS } from '../moteur/js/figures.js';

const N = '#16181d', B = '#0b4ea2', R = '#d5202a', J = '#f7c600', O = '#f08a00', G = '#8d939c', A = '#4a5058', V = '#12853f', W = '#fff';
const tr = (d, c = N, w = 5, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const dr = (d, c = W, w = 6, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;                         // trait de peinture, bouts francs
const pl = (d, c = N, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const ro = (x, y, r, c = N, s = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${s}/>`;
const re = (x, y, w, h, c = N, r = 0, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${s}/>`;
const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="Overpass, Arial, sans-serif" font-size="${o.s ?? 18}" font-weight="${o.w ?? 800}" fill="${o.f ?? N}" text-anchor="middle">${s}</text>`;

/* ---------- Voyants et commandes ---------- */
const TEINTE = { rouge: '#ff3b30', orange: '#ffa41b', vert: '#35d06a', bleu: '#4aa3ff', blanc: '#ffffff' };
const cadran = c => tr('M24 74a34 34 0 1 1 52 0', c, 6) + tr('M50 56l15-19', c, 6);
const flechette = (d, c) => tr(d, c, 5);
const VOY = {
  ...VOYANTS,
  // Les deux flèches vertes : c'est ce qu'on voit au tableau de bord.
  clignotant: ['vert', 'Clignotants', c => pl('M34 22v16h12v24H34v16L6 50zM66 22v16H54v24h12v16l28-28z', c)],
  freinMain: ['rouge', 'Frein à main serré', c => tr('M20 24a36 36 0 0 0 0 52M80 24a36 36 0 0 1 0 52', c, 6) + `<circle cx="50" cy="50" r="26" fill="none" stroke="${c}" stroke-width="6"/>` + tx(50, 62, 'P', { s: 34, f: c })],
  airbagB: ['blanc', 'Airbag', VOYANTS.airbag[2]],
  regul: ['vert', 'Régulateur de vitesse', c => cadran(c) + flechette('M10 30l14 9M12 42l12-3-4-12', c)],
  limit: ['blanc', 'Limiteur de vitesse', c => cadran(c) + tx(50, 94, 'LIM', { s: 24, f: c })],
  essuie: ['blanc', 'Essuie-glaces', c => tr('M8 38c24-22 60-22 84 0L77 74c-16-11-38-11-54 0zM50 72L32 38', c, 6) + ro(50, 73, 5, c)],
  lave: ['blanc', 'Lave-glace', c => tr('M8 50c24-20 60-20 84 0L78 82c-16-10-40-10-56 0z', c, 6) + tr('M50 58V26M50 27c-7-10-17-10-21 0M50 27c7-10 17-10 21 0', c, 5)],
  buee: ['blanc', 'Air chaud sur le pare-brise', c => tr('M8 40c24-22 60-22 84 0L77 74c-16-11-38-11-54 0z', c, 6) + [34, 50, 66].map(x => tr(`M${x} 90c-9-11 9-17 0-28s9-15 0-24M${x - 7} 44l7-8 7 8`, c, 4)).join('')],
  clim: ['blanc', 'Climatisation', c => [0, 60, 120].map(a => `<g transform="rotate(${a} 50 50)">${tr('M50 10v80M38 18l12 11 12-11M38 82l12-11 12 11', c, 6)}</g>`).join('')],
  sos: ['blanc', 'Bouton SOS', c => re(8, 26, 84, 48, '#c61f28', 12) + tx(50, 62, 'SOS', { s: 34, f: c })],
  retroAngle: ['orange', 'Alerte d’angle mort, dans le rétroviseur', c => tr('M14 28c0-8 5-12 12-12h52c8 0 12 4 12 12v32c0 14-8 22-22 22H38c-14 0-24-8-24-22z', '#cfd6de', 5) + tr('M62 28l16 28H46z', c, 5) + tr('M62 39v7', c, 5) + ro(62, 51, 2.6, c)]
};

/* ---------- Marquages, sur l'asphalte ---------- */
const sol = c => re(4, 4, 92, 92, A, 14) + c, velo = (x, y, k, c = W) => `<g transform="translate(${x} ${y}) scale(${k})">${`<circle cx="11" cy="30" r="9" fill="none" stroke="${c}" stroke-width="4"/><circle cx="45" cy="30" r="9" fill="none" stroke="${c}" stroke-width="4"/>` + tr('M11 30l9-17h17l8 17M20 13l9 17 8-17M15 8h9M37 13l-2-7h7', c, 4)}</g>`;
const bord = c => re(4, 4, 92, 92, A, 14) + pl('M70 4h12a14 14 0 0 1 14 14v64a14 14 0 0 1-14 14H70z', '#c9ced6') + dr('M70 4v92', '#e8ebef', 5) + c;                          // trottoir à droite
const auto = (x, y, k = 1, c = B) => `<g transform="translate(${x} ${y}) scale(${k})">${re(0, 0, 20, 36, c, 6) + re(3, 8, 14, 7, '#dce8f5', 2) + re(4, 26, 12, 5, '#dce8f5', 2)}</g>`;    // voiture vue d'en haut
/* ---------- Objets ---------- */
const phares = (c, l) => pl('M20 46l9-20c2-4 5-6 9-6h24c4 0 7 2 9 6l9 20z', B) + pl('M29 44l6-13c1-3 3-4 6-4h18c3 0 5 1 6 4l6 13z', '#dce8f5') + re(10, 44, 80, 30, B, 8) + re(16, 72, 14, 10, N, 3) + re(70, 72, 14, 10, N, 3) + l;
const pedales = k => [[8, 34], [38, 34], [70, 22]].map(([x, w], i) => tr(`M${x + w / 2} 8v36`, i === k ? N : '#b4bac3', 6) + re(x - (i === 2 ? 0 : 2), i === 2 ? 38 : 44, i === 2 ? 22 : 28, i === 2 ? 50 : 30, i === k ? B : '#c9ced6', 5) + (i === k ? dr(i === 2 ? 'M75 50h12M75 60h12M75 70h12' : `M${x + 4} 54h16M${x + 4} 64h16`, W, 4) : '')).join('');
const beacon = (c, l) => tr('M50 6v10M16 20l8 8M84 20l-8 8M6 52h10M94 52H84', l, 6) + pl('M26 72V50a24 24 0 0 1 48 0v22z', c) + tr('M38 62V50a12 12 0 0 1 8-11', W, 5, 'opacity=".7"') + re(18, 72, 64, 14, N, 5);
const boite = c => pl('M50 8c3 0 5 1 7 4l36 64c3 6 0 12-7 12H14c-7 0-10-6-7-12l36-64c2-3 4-4 7-4z', N) + pl('M50 18l33 60H17z', c, `stroke="${c}" stroke-width="4" stroke-linejoin="round"`) + pl('M27 66c0-6 3-8 8-9l5-9c1-2 3-3 5-3h11c2 0 4 1 5 3l5 9c5 1 8 3 8 9v3H27z', N) + ro(37, 70, 6, N) + ro(64, 70, 6, N) + pl('M44 49h12l4 8H40z', c);
const levier = (L, x, y) => re(6, 6, 88, 88, '#2a2f37', 16) + L + ro(x, y, 15, W) ;
export const OBJETS = {
  formeDanger: pl('M50 14L90 84H10z', W, `stroke="${R}" stroke-width="13" stroke-linejoin="round"`),
  formeInterdit: ro(50, 50, 38, W, `stroke="${R}" stroke-width="15"`),
  formeOblige: ro(50, 50, 45, B),
  formeInfo: re(6, 6, 88, 88, B, 12),
  continue: sol(dr('M50 4v92', W, 11)),
  discontinue: sol(dr('M50 8v24M50 42v24M50 76v20', W, 11)),
  jauneC: bord(dr('M61 4v92', J, 10)),
  jauneD: bord(dr('M61 8v24M61 42v24M61 76v20', J, 10)),
  ligneStop: sol(dr('M10 34h80', W, 20) + tr('M50 88V56M38 68l12-12 12 12', '#aeb5be', 6)),
  ligneCedez: sol(dr('M10 34h17M42 34h17M74 34h17', W, 20) + tr('M50 88V56M38 68l12-12 12 12', '#aeb5be', 6)),
  triBlancs: sol(pl('M12 84l13-60 13 60zM37 84l13-60 13 60zM62 84l13-60 13 60z', W)),
  zebras: sol(dr('M10 6L50 92 90 6', W, 6, 'stroke-linejoin="round"') + dr('M29 24l21 22 21-22M23 8l27 18L77 8M38 46l12 16 12-16', W, 7)),
  rabattement: sol(dr('M30 8v18M30 40v18M30 72v18', W, 7) + tr('M42 90C42 62 50 48 70 36', W, 11) + pl('M58 24l30 2-14 26z', W)),
  sas: sol(dr('M8 16h84M8 82h84', W, 6, 'stroke-dasharray="9 7"') + velo(22, 26, 1)),
  bau: re(4, 4, 92, 92, A, 14) + pl('M66 4h16a14 14 0 0 1 14 14v64a14 14 0 0 1-14 14H66z', '#6d747e') + dr('M64 6v36M64 56v36', W, 9) + auto(24, 32, 1) + tr('M81 76V28M72 38l9-10 9 10', J, 6),
  insertion: re(4, 4, 92, 92, A, 14) + dr('M58 8v14M58 30v14M58 52v14M58 74v14', W, 6) + tr('M78 86C78 58 72 48 44 34', J, 8) + pl('M58 24L30 26l14 24z', J) + dr('M88 10v80', W, 5),
  sortie: re(4, 4, 92, 92, A, 14) + dr('M42 8v14M42 30v14M42 52v14M42 74v14', W, 6) + tr('M24 90V66C24 50 50 52 62 34', J, 8) + pl('M52 28l26-14-2 30z', J),
  separees: re(4, 4, 38, 92, A, 10) + re(58, 4, 38, 92, A, 10) + re(44, 4, 12, 92, '#4c9a5b', 3) + tr('M23 24v52M13 64l10 12 10-12M77 76V24M67 36l10-12 10 12', W, 6),
  angleMort: pl('M40 44L2 74v22h24zM60 44l38 30v22H74z', R, 'opacity=".75"') + auto(36, 14, 1.4),
  feuxStop: phares(R, re(15, 50, 18, 12, '#ff2b22', 4) + re(67, 50, 18, 12, '#ff2b22', 4) + re(38, 30, 24, 6, '#ff2b22', 2) + re(38, 56, 24, 10, W, 2) + tr('M4 48l-1-4M4 64l-1 4M96 48l1-4M96 64l1 4', '#ff2b22', 4)),
  feuxJour: phares(W, re(15, 50, 18, 11, '#fff', 4) + re(67, 50, 18, 11, '#fff', 4) + re(38, 54, 24, 12, N, 3) + tr('M2 46l5 3M1 57h6M98 46l-5 3M99 57h-6', '#e0a800', 4)),
  triangle: pl('M50 16L84 76H16z', W, `stroke="${R}" stroke-width="13" stroke-linejoin="round"`) + tr('M24 90h52M50 82v8', N, 6),
  gilet: pl('M24 12l16-4c2 12 18 12 20 0l16 4 12 30-14 6v42H26V48l-14-6z', '#d9e021', `stroke="#a3aa12" stroke-width="3" stroke-linejoin="round"`) + dr('M27 58h46M27 76h46', '#aab0b8', 8) + tr('M50 20v68', '#a3aa12', 3),
  borneSos: re(28, 4, 44, 88, O, 10) + re(34, 12, 32, 18, W, 3) + tx(50, 26, 'SOS', { s: 14 }) + ro(50, 48, 11, W) + ro(50, 48, 5, N) + dr('M38 70h24M38 78h24', N, 4) + re(20, 90, 60, 7, G, 2),
  glissiere: re(20, 40, 10, 54, G, 2) + re(70, 40, 10, 54, G, 2) + re(2, 18, 96, 34, '#c3c9d1', 4) + dr('M2 28h96M2 42h96', '#8d939c', 5) + ro(25, 35, 3, N) + ro(75, 35, 3, N),
  ethylotest: re(42, 2, 16, 20, '#dfe3e8', 4, `stroke="${G}" stroke-width="3"`) + re(24, 18, 52, 78, N, 12) + re(32, 28, 36, 20, '#cfe8c9', 3) + tx(50, 43, '0,00', { s: 15 }) + ro(50, 70, 11, '#4aa3ff'),
  extincteur: tr('M44 22C28 20 22 34 24 54', N, 6) + pl('M18 54h12l3 14H15z', N) + re(38, 28, 32, 66, R, 10) + re(48, 16, 12, 14, N, 2) + tr('M40 14l30-6M44 19h24', N, 6) + re(44, 50, 20, 22, W, 2),
  disqueA: ro(50, 50, 46, W, `stroke="${G}" stroke-width="3"`) + pl('M43 20h14l21 58H64l-4-12H40l-4 12H22zM50 37l-6 18h12z', R, 'fill-rule="evenodd"'),
  critair: ro(50, 50, 46, '#7a3f98') + ro(50, 50, 38, 'none', `stroke="${W}" stroke-width="2.500"`) + tx(50, 70, '1', { s: 56, f: W, w: 900 }),
  disqueBleu: re(10, 4, 80, 92, B, 8) + ro(50, 44, 28, W) + tr('M50 44V26M50 44l12 7', N, 6) + re(26, 80, 48, 8, W, 2),
  gyroO: beacon(O, O), gyroB: beacon('#1f6fe0', '#1f6fe0'),
  tpmsf: tr('M4 90L28 26l9 18L50 8l13 36 9-18 24 64z', N, 6) + [0, 60, 120].map(a => `<g transform="rotate(${a} 50 64)">${tr('M50 46v36M45 50l5 4 5-4M45 78l5-4 5 4', N, 4)}</g>`).join(''),
  embrayage: pedales(0), pedFrein: pedales(1), accelerateur: pedales(2),
  pointMort: levier(tr('M24 28v44M50 28v44M76 28v44M24 50h52', '#8d939c', 6), 50, 50) + tx(50, 57, 'N', { s: 20 }),
  levierP: levier(tr('M50 22v58', '#8d939c', 6) + tx(76, 47, 'R', { s: 17, f: '#aeb5be' }) + tx(76, 66, 'N', { s: 17, f: '#aeb5be' }) + tx(76, 85, 'D', { s: 17, f: '#aeb5be' }), 50, 24) + tx(50, 31, 'P', { s: 20 }),
  lunette: pl('M20 46l9-20c2-4 5-6 9-6h24c4 0 7 2 9 6l9 20z', G) + pl('M25 45l8-16c1-3 3-4 6-4h22c3 0 5 1 6 4l8 16z', '#4aa3ff') + re(10, 44, 80, 30, G, 8) + re(16, 72, 14, 10, N, 3) + re(70, 72, 14, 10, N, 3) + re(15, 50, 16, 10, R, 3) + re(69, 50, 16, 10, R, 3) + re(38, 56, 24, 10, W, 2),
  usure: re(8, 6, 84, 88, '#2a2f37', 12) + dr('M30 6v88M50 6v88M70 6v88', '#6d747e', 9) + dr('M25 50h10M45 50h10M65 50h10', J, 11),
  plaquettes: ro(44, 52, 40, '#b4bac3') + ro(44, 52, 13, '#6d747e') + [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a} 44 52)">${ro(44, 32, 3.500, '#6d747e')}</g>`).join('') + pl('M60 12c18 8 32 24 32 42l-6 22-20-8c4-14 0-26-14-34z', R),
  amortisseur: tr('M50 4v14M50 82v14', N, 8) + re(42, 52, 16, 34, G, 3) + tr('M30 20h40M30 74h40', N, 7) + tr('M32 28l36 8-36 8 36 8-36 8 36 8', B, 7),
  essieu: re(20, 44, 60, 12, B, 3) + re(8, 16, 20, 68, N, 7) + re(72, 16, 20, 68, N, 7) + dr('M8 32h20M8 50h12M8 68h20M72 32h20M80 50h12M72 68h20', '#6d747e', 3),
  rondE: ro(50, 50, 42, W, `stroke="${N}" stroke-width="8"`) + tx(50, 62, 'E10', { s: 33 }),
  carreB: re(9, 9, 82, 82, W, 6, `stroke="${N}" stroke-width="8"`) + tx(50, 63, 'B7', { s: 38 }),
  medicJ: boite(J), medicO: boite('#f08a00'), medicR: boite('#e02b33'),
  garrot: pl('M2 40c26-10 48-10 70-4l26 6v22l-26 4c-24 6-46 4-70-2z', '#eab998') + re(34, 26, 16, 52, N, 4) + tr('M26 20l32 12', '#8a5a2b', 8) + ro(84, 53, 6, R),
  dae: re(4, 4, 92, 92, V, 10) + pl('M50 84C22 64 14 52 14 38c0-12 9-20 19-20 7 0 13 4 17 10 4-6 10-10 17-10 10 0 19 8 19 20 0 14-8 26-36 46z', W) + pl('M55 26L36 52h12l-6 22 22-30H51z', V),
  coffre: pl('M14 14h58c10 0 16 5 18 14H12c-3-6-2-11 2-14z', N) + dr('M28 28v8M70 28v8', G, 5) + pl('M4 76V58c0-5 3-7 8-8l12-2 10-10c2-2 5-3 8-3h24c4 0 7 1 10 4l10 10 6 1c4 1 6 4 6 8v18z', B) + pl('M32 48l7-7c1-1 3-2 5-2h7v9zM56 39h9c3 0 5 1 7 3l6 6H56z', '#dce8f5') + ro(26, 77, 10, N) + ro(26, 77, 4, '#c9ced6') + ro(74, 77, 10, N) + ro(74, 77, 4, '#c9ced6')
};

/* Une image : { dessin, type, large } ou null si le code n'existe pas. */
const RATIO = { EB10: 3.2, EB20: 3.2, E42: 2.38, E43: 2.15, K2: 3.2, K8: 3.2, K10: 1.48, M1: 3.6, M2: 3.6, KD69: 2.3, D_AUTO: 2.14, D_VERT: 2.14, D_BLANC: 2.14, KD22D: 2.14 };
export const large = i => i[0] === 'p' ? Math.min(2.2, RATIO[i.slice(2)] ?? 1) : 1;
export function image(i) {
  const c = i.slice(2); if (i[0] === 'p') return null;
  if (i[0] === 'v') { const v = VOY[c]; return v && `<svg viewBox="0 0 100 100" aria-hidden="true">${v[2](TEINTE[v[0]])}</svg>`; }
  return OBJETS[c] && `<svg viewBox="0 0 100 100" aria-hidden="true">${OBJETS[c]}</svg>`;
}

/* ---------- Ce que chaque feu éclaire : la voiture de profil, 340 x 130 ---------- */
const profil = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${pl('M6 40V26c0-5 4-8 10-9l18-3L52 3c3-2 6-3 10-3h26c5 0 9 2 12 5l12 11 14 4c5 1 8 5 8 10v10z', B) + pl('M44 15L56 6c2-2 4-2 6-2h9v11zM76 4h11c4 0 6 1 8 3l8 8H76z', '#dce8f5') + ro(32, 40, 10, N) + ro(32, 40, 4, '#c9ced6') + ro(106, 40, 10, N) + ro(106, 40, 4, '#c9ced6')}</g>`;
const nuit = (c, t, g = '') => `<svg viewBox="0 0 340 130" role="img" aria-label="${t}">${re(0, 0, 340, 130, '#1d2430', 12) + re(0, 92, 340, 38, '#3c4149') + g + c}</svg>`;
const cote = (a, b, s) => tr(`M${a} 106h${b - a}M${a} 101v10M${b} 101v10`, W, 2.500) + tx((a + b) / 2, 124, s, { s: 14, f: W, w: 700 });
const V1 = profil(16, 58, .72), rayons = (x, y, c) => [[-9, -9], [0, -13], [9, -9], [11, 0], [-11, 0]].map(([a, b]) => tr(`M${x + a} ${y + b}l${a * .5} ${b * .5}`, c, 3)).join('');
const brume = [[150, 26], [220, 40], [280, 24], [190, 62], [300, 60]].map(([x, y]) => re(x - 34, y, 68, 9, '#fff', 5, 'opacity=".28"')).join('');
export const PORTEE = {
  croisement: nuit(pl('M108 77L216 92H108z', '#ffe894', 'opacity=".85"') + V1 + cote(108, 216, '30 m'), 'Le faisceau descend vers la route, sur environ 30 mètres.'),
  route: nuit(pl('M108 77L336 40v52H108z', '#ffe894', 'opacity=".85"') + V1 + cote(108, 332, '100 m'), 'Le faisceau part droit devant, sur environ 100 mètres.'),
  position: nuit(V1 + ro(110, 77, 4, '#ffe894') + rayons(110, 77, '#ffe894') + ro(20, 77, 4, '#ff3b30') + pl('M300 66c12-14 30-14 42 0-12 14-30 14-42 0z', W, 'transform="translate(-12 0)"') + ro(309, 66, 5, N) + cote(114, 300, 'vu à 150 m'), 'Une petite lumière qui n’éclaire pas la route, mais se voit à 150 mètres.'),
  brouAV: nuit(brume + pl('M108 84L200 88v4H108z', '#ffe894') + pl('M108 82L200 74v18H108z', '#ffe894', 'opacity=".6"') + V1, 'Un faisceau bas et large, sous le brouillard.'),
  brouAR: nuit(brume + ro(182, 77, 34, '#ff3b30', 'opacity=".25"') + ro(182, 77, 18, '#ff3b30', 'opacity=".45"') + profil(180, 58, .72) + ro(184, 77, 6, '#ff3b30') + tr('M60 77h70M118 69l12 8-12 8', W, 3) + tx(92, 64, 'vu de derrière', { s: 13, f: W, w: 600 }), 'Une lumière rouge très forte à l’arrière, pour être vu dans le brouillard.')
};
