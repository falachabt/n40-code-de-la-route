// Le nom des touches change d'une manette à l'autre : les textes sont écrits pour la PS5, puis traduits à l'affichage.
export const marque = { v: 'ps', id: '' };
export const lireMarque = id => { if (id === marque.id) return marque.v; marque.id = id; return marque.v = /054c|dualsense|dualshock|playstation|0ce6|0df2|^wireless controller/i.test(id) ? 'ps' : /057e|nintendo|pro controller|joy-?con/i.test(id) ? 'switch' : 'xbox'; };
const N = { xbox: { '✕': 'A', '○': 'B', '□': 'X', '△': 'Y', L1: 'LB', R1: 'RB', L2: 'LT', R2: 'RT', Options: 'Menu', Create: 'Affichage' }, switch: { '✕': 'B', '○': 'A', '□': 'Y', '△': 'X', L1: 'L', R1: 'R', L2: 'ZL', R2: 'ZR', Options: '+', Create: '−' } };
export const nomme = t => { const m = N[marque.v]; return m && typeof t === 'string' ? t.replace(/[✕○□△]|\b[LR][12]\b|\bOptions\b|\bCreate\b/g, k => m[k] ?? k) : t; };
