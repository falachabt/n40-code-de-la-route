// Code d'un défi entre amis : graine en base 32, score, et un caractère de contrôle. Il se suffit à lui-même, sans serveur.
const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const controle = s => ALPHA[[...s].reduce((a, c, i) => a + ALPHA.indexOf(c) * (i + 3), 7) % 32];
export const GRAINES = 32 ** 4;
export function codeAmi(g, score) { let s = ''; for (let i = 0; i < 4; i++) { s += ALPHA[g % 32]; g = Math.floor(g / 32); } s += ALPHA[score]; return s + controle(s); }
export function lireCode(c) {
  c = String(c).toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (c.length !== 6 || [...c].some(x => !ALPHA.includes(x)) || controle(c.slice(0, 5)) !== c[5]) return null;
  const score = ALPHA.indexOf(c[4]); if (score > 10) return null;
  return { g: [...c.slice(0, 4)].reverse().reduce((a, x) => a * 32 + ALPHA.indexOf(x), 0), score };
}
