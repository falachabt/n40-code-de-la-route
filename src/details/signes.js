// Raconte un panneau : je le vois de loin, je lis le dessin, ce qu'il change sur la route, ce que je fais.
// Écriture courte d'une étape : [titre, phrase, vue, déplacement, options]
//   vue           'p' au volant, 'n' tout près du panneau, 'd' vu d'en haut (par défaut), 'c' d'un peu plus haut que ma voiture, ou une vue de film.js
//   déplacement   route : 24 (je roule jusqu'à 24 m), [24, 40], [[-1.75, 20], …]. Croisement : 'ligne', 'passe' ou un nombre. Un objet passe tel quel dans « va »
import { parCode } from '../moteur/js/banque.js';
const VUES = { p: 'pov', n: 'panneau', d: 'drone', c: 'pres' };
export const m = (D, ...L) => ({ moi: L.map(b => Array.isArray(b) ? b : [D, b]) });
export const pas = (E, croix, voie = 1.75) => E.map(([t, x, c = 'd', v, o]) => ({ t, x, cam: VUES[c] ?? c, ...(v == null ? {} : { va: typeof v === 'object' && !Array.isArray(v) ? v : croix ? { S: v } : m(voie, ...[].concat(typeof v === 'number' ? [v] : v)) }), ...o }));
const voie = s => 1.75 - 3.5 * ((s.el ?? 1) - 1) + (s.dec ?? 0);
export const film = (nom, scene, E, o) => ({ nom, scene, etapes: pas(E, 'xto'.includes(scene.r), voie(scene)), ...o });
export const images = (nom, E) => ({ nom, etapes: E.map(([t, x, img]) => ({ t, x, img })) });
const maj = s => s[0].toUpperCase() + s.slice(1);

/* famille : { vu: [titre, phrase], scene: {…}, signes: { CODE: [scène en plus, le dessin, [étapes…], ce que je fais] } } */
export const famille = F => (code => {
  const S = F.signes[code]; if (!S) return null; const [plus, dessin, effets = [], fin] = S, c = parCode.get(code), base = { ...F.scene, ...plus }, croix = 'xto'.includes(base.r);
  const objet = /^K\d/.test(code), scene = { ...base, sg: base.sg ?? (/^K\d/.test(code) ? [] : [croix ? [code, 'S', { d: 13 }] : [code, 15]]) }, vu = plus?.vu ?? F.vu; delete scene.vu; delete scene.nu3d;
  const E = [[...vu, 'p', croix ? 22 : 5], ['Je lis le dessin', `${maj(c[2])}. ${dessin}`, 'n', undefined, objet ? { img: 'p:' + code } : undefined], ...effets, ...(fin === 0 || !fin && !c[3] ? [] : [fin ? [].concat(fin).length > 1 ? fin : ['Ce que je fais', fin] : ['Ce que je fais', c[3]]])];
  if (plus?.nu3d) return { nom: 'Ce panneau', etapes: E.slice(1).map(([t, x, , , o]) => ({ t, x, img: o?.img ?? 'p:' + code })) };
  return { nom: 'Ce panneau', libre: 1, scene, etapes: pas(E, croix, voie(scene)) };
});
