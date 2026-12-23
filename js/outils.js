// Petits outils d'affichage partagés par les écrans.
import { monter } from './vue3d.js'; import { voyant, schema } from './figures.js'; import { SCENES, parCode } from './banque.js';
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const vue = () => $('#vue');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const gras = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const pl = (n, mot, plus = mot + 's') => `${n} ${n > 1 ? plus : mot}`;
export const annoncer = t => { $('#annonce').textContent = ''; setTimeout(() => { $('#annonce').textContent = t; }, 60); };
const TRACES = {
  route: 'M7 21L10 3M17 21L14 3M12 5v2M12 11v3M12 18v3', cours: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', series: 'M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M13 6h8M13 13h8M13 20h8',
  examens: 'M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v5l3 2M9 1h6', defis: 'M5 22V3M5 4h13l-3 4 3 4H5', panneaux: 'M12 3l9 16H3z', progres: 'M4 21V11M10 21V4M16 21v-7M21 21H2',
  fleche: 'M4 12h15M13 5l7 7-7 7', retour: 'M20 12H5M11 5l-7 7 7 7', fermer: 'M5 5l14 14M19 5L5 19', coche: 'M4 13l5 5L20 6', son: 'M4 9v6h4l6 5V4L8 9zM17 9c2 2 2 4 0 6M20 6c4 4 4 8 0 12', grand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', haut: 'M12 3v18M5 10l7-7 7 7', rejouer: 'M4 12a8 8 0 1 0 3-6M7 2v5h5'
};
export const ico = (n, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true"><path d="${TRACES[n]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

let PAN = {}; export const poserPanneaux = p => { PAN = p; };
let n0 = 0;
export function svgPanneau(code, decrire) {               // chaque copie reçoit ses propres identifiants internes
  const u = 'p' + (n0++) + '-', nom = parCode.get(code)?.[2] ?? 'Panneau';
  return (PAN[code] ?? '').replace(/\bid="([^"]+)"/g, `id="${u}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${u}$1)`).replace(/href="#([^"]+)"/g, `href="#${u}$1"`).replace('<svg ', `<svg role="img" aria-label="${decrire ? esc(nom) : 'Panneau à reconnaître'}" `);
}
// Affiche l'image d'une question ou d'une carte. Rend de quoi la faire évoluer après la réponse.
export function visuel(boite, v, { rev = false, decrire = false, outils = true } = {}) {
  boite.className = 'visuel'; boite.replaceChildren(); const cadre = document.createElement('div'); boite.append(cadre); let sc;
  const type = typeof v === 'object' ? 's' : v[0], code = typeof v === 'object' ? v : v.slice(2);
  if (type === 's') sc = monter(cadre, typeof code === 'object' ? code : SCENES[code]);
  else if (type === 'p') { const L = code.split(' '); cadre.className = 'panneaux' + (L.length > 1 ? ' n' + L.length : ''); cadre.innerHTML = L.map(c => `<i>${svgPanneau(c, decrire)}</i>`).join(''); }
  else { cadre.className = 'schema' + (type === 'v' ? ' voyant' : ''); cadre.innerHTML = type === 'v' ? voyant(code) : schema(code, rev); }
  const spec = typeof code === 'object' ? code : SCENES[code];
  const barre = document.createElement('div'); barre.className = 'outils'; if (outils && type === 's') boite.append(barre);
  const bouton = (nom, icone, f) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = ico(icone) + `<span class="sr">${nom}</span>`; b.title = nom; b.onclick = () => f(b); barre.append(b); return b; };
  const grand = b => { const g = boite.classList.toggle('grand'); b.innerHTML = ico(g ? 'fermer' : 'grand') + `<span class="sr">${g ? 'Réduire' : 'Agrandir'}</span>`; b.title = g ? 'Réduire' : 'Agrandir'; };
  if (type === 's') { const b = bouton('Agrandir', 'grand', grand); boite.onkeydown = e => { if (e.key === 'Escape' && boite.classList.contains('grand')) { e.stopPropagation(); grand(b); } }; }
  let ouvert = false;
  return {
    scene: sc,
    reveler() {                                         // après la réponse : schéma complet, vue d'en haut, ordre de passage
      if (ouvert) return; ouvert = true;
      if (type === 'f') cadre.innerHTML = schema(code, true);
      if (sc && spec.r && (spec.cam ?? 'pov') === 'pov') bouton('Voir d’en haut', 'haut', b => { const v2 = sc.vue(); const n = v2 === 'pov' ? 'Voir d’en haut' : 'Revenir au volant'; b.title = n; b.lastChild.textContent = n; });
      if (spec?.ordre) { bouton('Revoir le passage', 'rejouer', () => sc.rejouer()); sc.pret.then(() => sc.rejouer()); }
    },
    detruire() { sc?.detruire(); }
  };
}
export const visuelFixe = v => { const d = document.createElement('div'); return [d, visuel(d, v, { rev: true, decrire: true })]; };

/* ---- Lecture à voix haute ---- */
let voix; export async function preparerVoix() { try { voix = await globalThis.claude?.use?.('tts'); } catch { voix = null; } }
export const peutParler = () => !!voix || 'speechSynthesis' in globalThis;
export function dire(t) {
  taire(); if (voix) return voix.speak(t.slice(0, 1900), { language: 'fr' }).catch(e => { if (e?.code === 'not_granted') voix = null; });
  try { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; speechSynthesis.speak(u); } catch { /* pas de voix ici */ }
}
export function taire() { try { voix?.stop?.(); globalThis.speechSynthesis?.cancel(); } catch { /* rien à arrêter */ } }
