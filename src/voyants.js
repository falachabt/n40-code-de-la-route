// Voyants du tableau de bord : les mêmes dessins que ceux des leçons N40, tracés dans leur couleur réelle.
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="Overpass, Arial, sans-serif" font-size="${o.s || 18}" font-weight="${o.w || 700}" fill="${o.f}" text-anchor="middle">${s}</text>`;
const tr = (d, c, w = 4, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const pl = (d, c, x = '') => `<path d="${d}" fill="${c}" stroke="none" ${x}/>`;
const ro = (x, y, r, c, s = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none" ${s}/>`;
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
  regul: ['vert', 'Régulateur de vitesse', c => tr('M22 66a30 30 0 1 1 56 0M50 58l16-20', c, 6) + tr('M14 40l10 6', c, 6)],
  detresse: ['rouge', 'Feux de détresse', c => tr('M50 20l34 58H16zM50 40l16 28H34z', c, 5)],
  clignotant: ['vert', 'Clignotants', c => pl('M44 28v14h-2v16h2v14L14 50zM56 28v14h2v16h-2v14l30-22z', c)]
};
const rond = (c, r = 24) => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${c}" stroke-width="5"/>`, bras = c => tr('M22 26a34 34 0 0 0 0 48M78 26a34 34 0 0 1 0 48', c, 5);
Object.assign(VOYANTS, {
  freinMain: ['rouge', 'Frein à main serré', c => bras(c) + rond(c) + t(50, 60, 'P', { s: 30, f: c, w: 800 })],
  clignG: ['vert', 'Clignotant gauche', c => pl('M52 22v18h32v20H52v18L16 50z', c)],
  clignD: ['vert', 'Clignotant droit', c => pl('M48 22v18H16v20h32v18l36-28z', c)],
  essuie: ['blanc', 'Essuie-glaces', c => tr('M12 40c22-20 54-20 76 0L74 72c-14-10-34-10-48 0zM50 70L34 40', c, 5) + ro(50, 71, 4, c)],
  lave: ['blanc', 'Lave-glace', c => tr('M12 52c22-20 54-20 76 0L76 80c-14-10-38-10-52 0z', c, 5) + tr('M50 44V22M50 24c-6-8-14-8-18 0M50 24c6-8 14-8 18 0', c, 5)],
  porte: ['rouge', 'Porte ouverte', c => tr('M34 16h32l6 22v40H28V38zM28 44L10 60M72 44l18 16', c, 5)],
  telephone: ['blanc', 'Téléphone', c => tr('M34 14h32v72H34zM46 76h8', c, 5)],
  klaxon: ['blanc', 'Klaxon', c => tr('M18 40v20h12l28 18V22L30 40zM70 38c6 7 6 17 0 24M80 28c11 13 11 31 0 44', c, 5)],
  cle: ['blanc', 'Moteur', c => tr('M50 18v26M32 28a30 30 0 1 0 36 0', c, 6)],
  vue: ['blanc', 'Changer de vue', c => tr('M12 34h16l8-12h28l8 12h16v44H12z', c, 5) + `<circle cx="50" cy="55" r="13" fill="none" stroke="${c}" stroke-width="5"/>`],
  aide: ['blanc', 'Toutes les commandes', c => tr('M36 38c0-20 30-20 30-2 0 12-16 12-16 26', c, 6) + ro(50, 78, 4.500, c)],
  oeil: ['blanc', 'Regarder derrière', c => tr('M10 50c20-30 60-30 80 0-20 30-60 30-80 0z', c, 5) + ro(50, 50, 10, c)]
});
export const TEINTE = { rouge: '#ff3b30', orange: '#ffa41b', vert: '#35d06a', bleu: '#4aa3ff', blanc: '#ffffff' };
export const dessin = (k, c) => `<svg viewBox="0 0 100 100" aria-hidden="true">${VOYANTS[k][2](c ?? TEINTE[VOYANTS[k][0]])}</svg>`;
