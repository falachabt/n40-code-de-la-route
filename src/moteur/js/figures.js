// Voyants du tableau de bord et schémas, dessinés en SVG.
// Un schéma reçoit « rev » : false avant la réponse, il masque alors les valeurs qui donneraient la solution.
const N = '#16181d', B = '#0b4ea2', R = '#d5202a', J = '#f7c600', V = '#16833f', O = '#f08a00', G = '#8d939c', C = '#eef1f4';
const svg = (w, h, c, titre) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${titre}" xmlns="http://www.w3.org/2000/svg">${c}</svg>`;
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="Overpass, Arial, sans-serif" font-size="${o.s || 18}" font-weight="${o.w || 700}" fill="${o.f || N}" text-anchor="${o.a || 'middle'}">${s}</text>`;
const tr = (d, c = N, w = 4, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const pl = (d, c = N, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const ro = (x, y, r, c = N, s = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${s}/>`;
const re = (x, y, w, h, c = N, r = 0, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${s}/>`;

/* ---------- Voyants : 100 x 100, tracés dans la couleur réelle ---------- */
const phare = 'M52 24c20 0 32 11 32 26S72 76 52 76c-5 0-7-5-7-26s2-26 7-26z';
const phareD = 'M48 24c-20 0-32 11-32 26s12 26 32 26c5 0 7-5 7-26s-2-26-7-26z';
export const VOYANTS = {
  huile: ['rouge', 'Pression d’huile', c => tr('M22 48h34l8 8 22-12-20 26H34L22 48zM22 48l-10-6M40 48V38M32 36h16', c, 5) + pl('M89 58c4 6 5 8 5 10a5 5 0 0 1-10 0c0-2 1-4 5-10z', c)],
  temp: ['rouge', 'Température du liquide de refroidissement', c => tr('M50 18v36', c, 7) + ro(50, 62, 9, c) + tr('M54 22h12M54 33h12M54 44h12M14 66c6-6 11 5 18 0M68 66c7 5 12-6 18 0M14 80c8-7 14 6 24 0s16 6 24 0 16 6 24 0', c, 5)],
  batterie: ['rouge', 'Charge de la batterie', c => tr('M16 34h68v42H16zM26 34v-8h12v8M62 34v-8h12v8M26 54h14M60 54h14M67 47v14', c, 5)],
  frein: ['rouge', 'Freins', c => tr('M22 26a34 34 0 0 0 0 48M78 26a34 34 0 0 1 0 48M50 38v16', c, 5) + `<circle cx="50" cy="50" r="24" fill="none" stroke="${c}" stroke-width="5"/>` + ro(50, 62, 3.4, c)],
  abs: ['orange', 'ABS', c => tr('M22 26a34 34 0 0 0 0 48M78 26a34 34 0 0 1 0 48', c, 5) + `<circle cx="50" cy="50" r="24" fill="none" stroke="${c}" stroke-width="5"/>` + t(50, 56, 'ABS', { s: 17, f: c, w: 800 })],
  moteur: ['orange', 'Moteur ou antipollution', c => tr('M28 38h12v-8h-8m0 0h24m-10 0v8h14l8 8h8v-6h8v30h-8v-6h-8l-8 8H36l-8-8v-8H18M18 46v20', c, 5)],
  pneu: ['orange', 'Pression des pneus', c => tr('M30 74C18 58 18 36 30 22M70 74c12-16 12-38 0-52M28 74h44M34 80v-6M45 80v-6M55 80v-6M66 80v-6M50 34v20', c, 5) + ro(50, 64, 3.4, c)],
  brouAR: ['orange', 'Feux de brouillard arrière', c => tr(phareD.replace(/z$/, 'z'), c, 5, 'transform="translate(100 0) scale(-1 1) translate(38 0)"').replace('translate(38 0)', 'translate(36 0)') + tr('M62 34h28M62 50h28M62 66h28', c, 5) + tr('M76 24c6 8-6 12 0 20s-6 12 0 20 0 8 0 12', c, 5)],
  brouAV: ['vert', 'Feux de brouillard avant', c => tr(phare, c, 5) + tr('M38 34L12 42M38 50L12 58M38 66L12 74', c, 5) + tr('M26 26c6 8-6 14 0 22s-6 14 0 22 0 8 0 10', c, 5)],
  croisement: ['vert', 'Feux de croisement', c => tr(phare, c, 5) + tr('M38 30L12 38M38 43L12 51M38 56L12 64M38 69L12 77', c, 5)],
  route: ['bleu', 'Feux de route', c => tr(phare, c, 5) + tr('M38 30H12M38 43H12M38 57H12M38 70H12', c, 5)],
  position: ['vert', 'Feux de position', c => tr('M44 36a14 14 0 1 0 0 28zM56 36a14 14 0 1 1 0 28z', c, 5) + tr('M22 34l-8-6M18 50H8M22 66l-8 6M78 34l8-6M82 50h10M78 66l8 6', c, 5)],
  ceinture: ['rouge', 'Ceinture non attachée', c => ro(48, 24, 9, c) + tr('M34 84V54c0-10 6-14 14-14s14 4 14 14v30M34 72h28', c, 5) + tr('M62 40L30 70', c, 5) + ro(74, 66, 0, c)],
  airbag: ['rouge', 'Airbag', c => ro(30, 26, 9, c) + tr('M26 42l8 30h24l6 14M34 56h16', c, 6) + `<circle cx="68" cy="44" r="16" fill="none" stroke="${c}" stroke-width="5"/>`],
  prechauffage: ['orange', 'Préchauffage du moteur diesel', c => tr('M12 62h18c-14-10-10-30 4-30s16 20 6 30h20c-10-10-8-30 6-30s18 20 4 30h18', c, 5.5)],
  esp: ['orange', 'Contrôle de stabilité (ESP)', c => tr('M28 50l6-16h32l6 16v14H28zM28 50h44M34 64v6M66 64v6', c, 5) + tr('M36 76c-10 4 6 8-6 14M64 76c-10 4 6 8-6 14', c, 4.5)],
  carburant: ['orange', 'Réserve de carburant', c => tr('M28 80V24h28v56M22 80h40M34 32h16v14H34zM56 50h8v18a6 6 0 0 0 12 0V40L66 30', c, 5)],
  detresse: ['rouge', 'Feux de détresse', c => tr('M50 20l34 58H16zM50 40l16 28H34z', c, 5)],
  clignotant: ['vert', 'Clignotants', c => pl('M44 28v14h-2v16h2v14L14 50zM56 28v14h2v16h-2v14l30-22z', c)]
};
const TEINTE = { rouge: '#ff3b30', orange: '#ffa41b', vert: '#35d06a', bleu: '#4aa3ff' };
export function voyant(code) {
  const v = VOYANTS[code]; if (!v) return null;
  return svg(320, 180, re(0, 0, 320, 180, '#171a20', 14) + `<g transform="translate(95 25) scale(1.3)">${v[2](TEINTE[v[0]])}</g>`, 'Voyant ' + v[0]);
}

/* Petit symbole inline, pour accompagner le nom dans un texte : fond sombre, couleur réelle. */
export function symbole(code) { const v = VOYANTS[code]; return v ? `<svg viewBox="0 0 100 100" role="img" aria-label="${v[1]}">${v[2](TEINTE[v[0]])}</svg>` : ''; }

/* ---------- Schémas ---------- */
const carte = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">` + re(0, 0, 170, 108, '#f6d9de', 10, `stroke="${N}" stroke-width="3"`) + re(12, 26, 44, 56, '#fff', 4) + ro(34, 46, 10, G) + pl('M16 82c2-16 34-16 36 0z', G) + t(114, 24, 'PERMIS', { s: 14 }) + [0, 1, 2, 3].map(i => re(68, 36 + i * 13, i === 3 ? 50 : 86, 5, '#c98d98', 2)).join('') + re(12, 90, 146, 6, '#c98d98', 2) + '</g>';
const auto = (x, y, k = 1, c = B) => `<g transform="translate(${x} ${y}) scale(${k})">` + pl('M4 40c0-10 6-12 18-14L36 8c2-3 5-4 9-4h32c5 0 8 2 11 5l14 16c14 1 20 4 20 14v7H4z', c) + pl('M42 12h16v13H32zM63 12h12l12 13H63z', '#dfe9f5') + ro(30, 47, 10) + ro(30, 47, 4, '#fff') + ro(96, 47, 10) + ro(96, 47, 4, '#fff') + '</g>';
function arret(v, r, f, max) {
  return rev => {
    const k = 250 / max, a = r * k, b = f * k, x0 = 44;
    return svg(340, 180,
      auto(0, 48, .36) + tr(`M${x0} 78h${a + b}`, G, 2, 'stroke-dasharray="4 6"') +
      re(x0, 96, a, 26, J) + re(x0 + a, 96, b, 26, R) +
      t(x0, 88, 'Je vois', { s: 13, a: 'start' }) + tr(`M${x0 + a + b} 66v60`, N, 3) + t(x0 + a + b + 4, 60, 'Arrêt', { s: 13, a: 'end' }) +
      t(x0 + a / 2, 144, 'Réaction', { s: 13 }) + t(x0 + a + b / 2, 144, 'Freinage', { s: 13 }) +
      (rev ? t(x0 + a / 2, 115, r + ' m', { s: 14 }) + t(x0 + a + b / 2, 115, f + ' m', { s: 14, f: '#fff' }) : '') +
      t(170, 30, v + ' km/h, route sèche' + (rev ? ' : ' + (r + f) + ' m' : ''), { s: 17 }) + t(170, 170, rev ? 'Distance d’arrêt = réaction + freinage' : 'Distance d’arrêt : ? mètres', { s: 13, w: 600 }), 'Distance d’arrêt à ' + v + ' km/h');
  };
}
const jauge = (seuils) => rev => {
  const x = g => 30 + g * 270;
  return svg(340, 180, t(170, 32, 'Alcool dans le sang', { s: 17 }) + re(30, 74, 270, 22, C, 11) +
    seuils.map((s, i) => re(x(s[0]), 74, (i + 1 < seuils.length ? x(seuils[i + 1][0]) : 300) - x(s[0]), 22, s[1], 0)).join('') +
    t(30, 122, '0', { s: 14 }) + t(300, 122, '1 g/l', { s: 14 }) +
    (rev ? seuils.map(s => tr(`M${x(s[0])} 66v38`, N, 3) + t(x(s[0]), 58, s[2], { s: 15 }) + t(x(s[0]) + (s[4] || 0), 144, s[3], { s: 13, w: 600 })).join('') : t(170, 58, '?', { s: 20 })), 'Seuils d’alcool');
};
const medoc = (c, n) => () => svg(240, 180, pl('M120 18l84 142H36z', c, `stroke="${N}" stroke-width="7" stroke-linejoin="round"`) + auto(76, 84, .72, N) + t(120, 154, 'NIVEAU ' + n, { s: 15 }), 'Pictogramme de médicament, niveau ' + n);
const perso = (x, y, k, c = N) => `<g transform="translate(${x} ${y}) scale(${k})">` + ro(0, 0, 11, c) + pl('M-12 16h24l4 34H8v36H-8V50h-8z', c) + '</g>';
const couche = (x, y, c = N) => ro(x, y, 12, c) + pl(`M${x + 16} ${y - 10}h62l66 6v14l-66 2h-62z`, c);

export const SCHEMAS = {
  alcool: jauge([[.5, O, '0,5', 'contravention', -14], [.8, R, '0,8', 'délit', 0]]),
  alcoolP: jauge([[.2, O, '0,2', 'probatoire', 0], [.5, O, '0,5', 'autres', 0], [.8, R, '0,8', 'délit', 0]]),
  verres: () => svg(340, 180,
    pl('M40 40h44l-5 92H45z', '#fff', `stroke="${N}" stroke-width="4"`) + pl('M42 58h40l-4 72H46z', J) + re(38, 38, 48, 18, '#fff', 8, `stroke="${N}" stroke-width="4"`) +
    pl('M140 40h60c2 36-8 52-26 54v32h16v8h-40v-8h16V94c-18-2-28-18-26-54z', '#fff', `stroke="${N}" stroke-width="4"`) + pl('M142 60h56c-2 20-12 32-28 32s-26-12-28-32z', '#a11d38') +
    pl('M254 74h44l-6 60h-32z', '#fff', `stroke="${N}" stroke-width="4"`) + pl('M258 100h36l-3 32h-29z', '#d98324') +
    t(62, 158, '25 cl à 5°', { s: 14 }) + t(170, 158, '10 cl à 12°', { s: 14 }) + t(276, 158, '3 cl à 40°', { s: 14 }) + t(170, 24, 'Trois verres, la même dose d’alcool', { s: 15 }), 'Verres standards'),
  permis: () => svg(240, 180, carte(35, 36), 'Permis de conduire'),
  stup: rev => svg(300, 180, re(40, 70, 170, 44, '#fff', 22, `stroke="${N}" stroke-width="4"`) + re(70, 80, 70, 24, C, 6, `stroke="${N}" stroke-width="2"`) + tr('M88 84v16M106 84v16', R, 4) + tr('M210 92h40', N, 6) + re(244, 80, 22, 24, G, 8) + (rev ? t(150, 150, 'Test salivaire', { s: 15 }) : ''), rev ? 'Test salivaire' : 'Dépistage'),
  medoc1: medoc(J, 1), medoc2: medoc(O, 2), medoc3: medoc(R, 3),
  tel: () => svg(300, 180, `<circle cx="104" cy="96" r="62" fill="none" stroke="${N}" stroke-width="12"/>` + ro(104, 96, 16) + tr('M44 90h44M120 90h44M104 112v44', N, 9) + re(196, 36, 62, 112, N, 10) + re(203, 48, 48, 82, '#fff', 3) + re(210, 58, 30, 12, B, 6) + re(216, 78, 30, 12, C, 6) + re(210, 98, 24, 12, B, 6) + ro(227, 139, 4, '#fff'), 'Téléphone au volant'),
  arret: rev => svg(340, 180, auto(8, 46, .5) + re(76, 96, 92, 30, J) + re(168, 96, 140, 30, R) + tr('M308 60v72', N, 4) + (rev ? t(122, 117, 'Réaction', { s: 15 }) + t(238, 117, 'Freinage', { s: 15, f: '#fff' }) + t(192, 156, 'Distance d’arrêt', { s: 16 }) : '') + tr('M76 138h232M76 132v12M308 132v12', N, 2), rev ? 'Distance d’arrêt' : 'Une voiture s’arrête'),
  arret50: arret(50, 14, 14, 60), arret80: arret(80, 22, 35, 80), arret130: arret(130, 36, 93, 135),
  vue: () => svg(300, 180, ['E', 'F P', 'T O Z', 'L P E D'].map((l, i) => t(90, 52 + i * 34, l, { s: 38 - i * 8, w: 800 })).join('') + `<circle cx="196" cy="96" r="28" fill="none" stroke="${B}" stroke-width="7"/><circle cx="262" cy="96" r="28" fill="none" stroke="${B}" stroke-width="7"/>` + tr('M224 92q5-8 10 0', B, 6), 'Test de vue'),
  constat: () => svg(300, 180, re(64, 14, 172, 154, '#fff', 4, `stroke="${N}" stroke-width="4"`) + t(150, 36, 'CONSTAT AMIABLE', { s: 13 }) + re(74, 46, 48, 76, '#cfe0f5') + re(178, 46, 48, 76, '#fdeeb0') + t(98, 64, 'A', { s: 16 }) + t(202, 64, 'B', { s: 16 }) + [0, 1, 2, 3, 4].map(i => re(128, 50 + i * 15, 8, 8, '#fff', 1, `stroke="${N}" stroke-width="1.5"`) + re(164, 50 + i * 15, 8, 8, '#fff', 1, `stroke="${N}" stroke-width="1.5"`) + re(141, 53 + i * 15, 18, 3, G)).join('') + tr('M84 150q10-14 18 0t20-4', B, 3) + tr('M182 150q10-10 16 0t22-6', B, 3), 'Constat amiable'),
  ct: () => svg(320, 180, auto(76, 34, 1.3) + tr('M40 118h240', N, 8) + tr('M110 122l100 40M210 122L110 162', G, 7) + tr('M60 166h200', N, 6) + ro(268, 44, 26, B) + t(268, 51, 'CT', { s: 20, f: '#fff' }), 'Contrôle technique'),
  num: () => svg(300, 180, pl('M70 42c10-10 22-8 28 2l12 20c4 8 0 14-8 20 6 16 20 30 36 36 6-8 12-12 20-8l20 12c10 6 12 18 2 28-14 14-40 8-70-22S56 56 70 42z', R) + tr('M150 62a34 34 0 0 1 30 30M154 40a56 56 0 0 1 48 48', N, 7), 'Appel d’urgence'),
  hemo: rev => svg(300, 180, pl('M20 112l110-34c12-4 20-2 34 0l70 10c16 2 16 24 0 24l-70 2-114 34z', '#e9b48e') + (rev ? re(136, 72, 50, 48, '#fff', 6, `stroke="${N}" stroke-width="4"`) + ro(161, 96, 10, R) + pl('M146 24h30v30h16l-31 26-31-26h16z', B) + t(240, 50, 'Appuyer', { s: 18 }) : pl('M150 88c10-6 24-2 26 6s-10 14-20 10-14-12-6-16z', R) + pl('M160 100h8v34a4 4 0 0 1-8 0z', R)), 'Compression d’une plaie'),
  pls: rev => svg(320, 180, !rev ? tr('M20 150h280', G, 4) + couche(90, 134) : tr('M20 150h280', G, 4) + ro(68, 112, 17) + pl('M88 98c30-8 70-6 104 2l36 26 50 8v14l-60-2-34-14c-30 8-70 8-96 0z') + pl('M176 104l44-22 34 44-14 8-26-30-30 18z', B) + tr('M96 108L70 138h-24', B, 12), 'Position latérale de sécurité'),
  rcp: rev => svg(320, 180, !rev ? tr('M16 158h288', G, 4) + couche(90, 138) : tr('M16 158h288', G, 4) + couche(60, 138) + ro(166, 34, 14, B) + pl('M150 52h34l-6 26 40 30 34 38-14 10-40-34-46-26z', B) + tr('M160 60l-34 40v18', B, 11) + tr('M176 60l-40 44v14', B, 11) + pl('M118 116h26v10h-26z', B), 'Massage cardiaque'),
  siege: () => svg(320, 180, pl('M70 30c10-4 18 0 20 10l18 84h74c8 0 12 6 12 12v14H96c-8 0-14-4-16-12L58 44c-2-6 4-12 12-14z', G) + ro(118, 38, 16, B) + pl('M104 58c16-6 28 0 32 12l12 42h52l34 40-14 12-32-32h-60c-8 0-12-4-14-10z', B) + tr('M136 74l44 10 36-12', B, 11) + tr('M212 48l14 42', N, 7) + tr('M246 122l16 34', N, 7), 'Position de conduite'),
  appui: rev => svg(300, 180, pl('M150 84c20 0 28 10 28 26v58H90v-20z', B) + ro(130, 58, 30, B) + re(180, rev ? 28 : 40, 28, 54, G, 10) + tr('M194 84v84', G, 26) + (rev ? tr('M70 28h150', R, 3, 'stroke-dasharray="8 6"') + t(60, 33, 'Haut', { s: 14, f: R, a: 'end' }) : ''), 'Appuie-tête'),
  ceinture: () => svg(280, 180, ro(140, 36, 20, B) + pl('M100 176V94c0-20 14-32 40-32s40 12 40 32v82z', B) + tr('M176 66L104 150', '#fff', 13) + tr('M176 66L104 150', N, 9) + tr('M102 150h76', N, 9) + re(94, 142, 18, 18, R, 3), 'Ceinture de sécurité'),
  boite: () => svg(240, 180, re(60, 12, 120, 156, N, 16) + ['P', 'R', 'N', 'D'].map((l, i) => t(96, 48 + i * 34, l, { s: 24, f: '#fff' })).join('') + re(126, 30, 24, 122, '#3a3f48', 12) + ro(138, 142, 15, J), 'Boîte automatique'),
  pneu: () => svg(280, 180, re(74, 14, 132, 152, N, 26) + [100, 124, 148, 172].map(x => re(x, 14, 7, 152, '#5a616c')).join('') + [0, 1, 2, 3, 4, 5].map(i => tr(`M80 ${30 + i * 25}l14-8M200 ${30 + i * 25}l-14-8`, '#5a616c', 5)).join('') + re(100, 86, 7, 10, J) + re(124, 86, 7, 10, J) + re(148, 86, 7, 10, J) + re(172, 86, 7, 10, J) + tr('M216 91h20', N, 3) + t(256, 96, '?', { s: 18 }), 'Pneu et témoins d’usure').replace('>?<', '>TWI<'),
  'pneu-bosse': () => svg(280, 180, `<ellipse cx="76" cy="84" rx="20" ry="24" fill="${N}"/>` + re(74, 14, 132, 152, N, 26) + [100, 124, 148, 172].map(x => re(x, 14, 7, 152, '#5a616c')).join('') + [0, 1, 2, 3, 4, 5].map(i => tr(`M80 ${30 + i * 25}l14-8M200 ${30 + i * 25}l-14-8`, '#5a616c', 5)).join('') + tr('M22 84h24M38 76l9 8l-9 8', R, 4), 'Pneu avec une bosse sur le flanc'),
  capot: () => svg(320, 180, pl('M20 150V96c0-14 10-20 26-22l70-12h100c40 2 70 14 80 40v48z', B) + pl('M120 62L196 8l12 10-66 44z', '#3f78bf') + re(130, 74, 60, 40, G, 6) + re(200, 84, 34, 28, J, 4) + ro(100, 92, 11, R) + ro(76, 150, 22) + ro(76, 150, 9, '#fff') + ro(238, 150, 22) + ro(238, 150, 9, '#fff'), 'Sous le capot'),
  enfant: () => svg(280, 180, pl('M84 22c10-6 24-2 26 10l12 88h56c10 0 16 8 16 18v20H102c-10 0-16-6-18-14L72 42c-2-8 4-16 12-20z', G) + ro(146, 52, 17, B) + pl('M130 74h32l8 44h38v16h-72z', B) + tr('M166 78L132 124', N, 7), 'Enfant sur un siège adapté'),
  bebe: () => svg(320, 180, pl('M218 20c-10-6-24-2-26 10l-10 100h-62c-10 0-14 6-14 14v16h106c10 0 16-6 18-14L240 40c0-8-14-14-22-20z', G) + pl('M96 58c0 60 20 74 90 74l-6-20c-40 0-58-10-62-56z', R) + ro(134, 62, 14, B) + pl('M126 78c6 26 20 34 48 34l10-14-24-4-14-20z', B) + tr('M44 40v90M44 60h28', N, 8) + t(44, 158, 'Avant', { s: 14 }), 'Siège bébé dos à la route'),
  gilet: () => svg(320, 180, pl('M50 40l24-14c4 12 28 12 32 0l24 14v112H50z', J, `stroke="${N}" stroke-width="4"`) + re(50, 92, 80, 12, '#d8dce2') + re(50, 118, 80, 12, '#d8dce2') + tr('M90 38v112', N, 3) + pl('M226 34l62 108H164z', R) + pl('M226 68l32 56h-64z', '#fff') + tr('M190 154h72', N, 6), 'Gilet et triangle'),
  regul: () => svg(300, 180, `<path d="M50 140a100 100 0 0 1 200 0" fill="none" stroke="${N}" stroke-width="10"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => { const a = Math.PI * (1 - i / 6); return tr(`M${150 + 84 * Math.cos(a)} ${140 - 84 * Math.sin(a)}L${150 + 96 * Math.cos(a)} ${140 - 96 * Math.sin(a)}`, N, 4); }).join('') + tr('M150 140l46-64', R, 7) + ro(150, 140, 12) + pl('M208 56l18-10-4 20z', V) + t(150, 172, '110 km/h', { s: 18 }), 'Compteur de vitesse'),
  crit: () => svg(240, 180, ro(120, 90, 74, '#fff', `stroke="${G}" stroke-width="4"`) + ro(120, 90, 64, '#7a4b9a') + t(120, 112, '1', { s: 62, f: '#fff', w: 800 }) + t(120, 48, 'Crit’Air', { s: 15, f: '#fff' }), 'Vignette de qualité de l’air')
};
export const schema = (code, rev = true) => SCHEMAS[code] ? SCHEMAS[code](rev) : null;
