// N40 a changé d'adresse. La progression d'un invité vit dans le navigateur, adresse par adresse : une simple redirection la laisserait derrière.
// Ici, l'ancienne adresse la fait suivre, après le # (cette partie ne part jamais au serveur). La nouvelle l'ajoute à la sienne, sans rien effacer. L'ancienne garde sa copie.
import * as E from './etat.js';
export const ANCIENNE = 'https://n40-code.vercel.app', WWW = 'https://www.n40code.fr', NOUVELLE = 'https://n40code.fr';
const MARQUE = '#n40=', MAX = 2e6;
// Le serveur n'accepte que n40code.fr : à toute autre adresse du site, la connexion et les défis à deux échoueraient.
export const ailleurs = () => typeof location !== 'undefined' && (location.origin === WWW || /\.vercel\.app$/.test(location.hostname));

const passer = async (octets, flux) => new Uint8Array(await new Response(new Blob([octets]).stream().pipeThrough(flux)).arrayBuffer());
async function plier(o) { const u = await passer(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('deflate-raw')); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function deplier(t) { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); return JSON.parse(new TextDecoder().decode(await passer(Uint8Array.from(s, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')))); }
const nonVide = e => Object.keys(e.q).length > 0 || e.sess.length > 0 || Object.keys(e.lecons).length > 0;

/* ---- À une autre adresse ---- */
// La nouvelle répond-elle, d'ici ? Sinon on ne propose rien : mieux vaut rester que tomber sur une page morte.
export async function nouvelleOuverte() { try { return (await fetch(NOUVELLE + '/version', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(6000) })).ok; } catch { return false; } }
/* L'adresse de la même page là-bas, avec la progression. suit : elle part avec. reste : elle n'a pas pu être jointe (vieux navigateur). */
export async function adresseSuivante() {
  const page = NOUVELLE + location.pathname + location.search; if (!nonVide(E.etat)) return { url: page };
  try { return { url: page + MARQUE + await plier({ e: E.etat, s: E.serieGardee() }), suit: true }; } catch { return { url: page, reste: true }; }
}

/* ---- À la nouvelle ---- */
const objet = x => x && typeof x === 'object' && !Array.isArray(x), nombre = Number.isFinite, texte = v => typeof v === 'string';
const garde = (o, ok) => Object.fromEntries(Object.entries(objet(o) ? o : {}).filter(([k, v]) => k.length < 60 && ok(v)));
// Une adresse peut être écrite par n'importe qui : on ne prend que ce qui a la forme attendue.
export function propre(x) {
  if (!objet(x)) return null;
  return {
    q: garde(x.q, v => Array.isArray(v) && v.length === 5 && v.every(nombre)), jours: Object.fromEntries(Object.entries(garde(x.jours, objet)).map(([j, v]) => [j, garde(v, nombre)])),
    lecons: garde(x.lecons, nombre), badges: garde(x.badges, nombre), peages: garde(x.peages, nombre), rec: garde(x.rec, nombre),
    jour: garde(x.jour, v => objet(v) && nombre(v.ts) && nombre(v.score) && nombre(v.n)), mesure: garde(x.mesure, v => objet(v) && nombre(v.ts)),
    sess: (Array.isArray(x.sess) ? x.sess : []).filter(s => objet(s) && [s.id, s.titre, s.type].every(texte) && [s.t, s.ok, s.n].every(nombre)).slice(-80)
  };
}
const serieLisible = s => objet(s) && [s.titre, s.type].every(texte) && nombre(s.i) && objet(s.rep) && Array.isArray(s.ids) && s.ids.length > 0 && s.ids.every(texte) && (s.retour == null || /^\/(?!\/)/.test(s.retour));
let arrivee = null;
/* Lit et retire la partie après le #. Rend null, ou { direct } : direct si on vient bien de l'ancienne adresse, sinon la page demande d'abord. */
export async function lireArrivee() {
  if (!location.hash.startsWith(MARQUE)) return null;
  const t = location.hash.slice(MARQUE.length); history.replaceState(history.state, '', location.pathname + location.search);
  if (t.length > MAX) return null;
  try { const o = await deplier(t), e = propre(o?.e); if (!e || !nonVide(e)) return null; arrivee = { e, s: serieLisible(o.s) ? o.s : null }; } catch { return null; }
  let d = ''; try { d = new URL(document.referrer).origin; } catch { /* rien : on demandera */ }
  return { direct: d === ANCIENNE || d === WWW };
}
export function reprendre() {
  if (!arrivee) return false; const { e, s } = arrivee; arrivee = null;
  E.adopter(E.fusion(E.etat, { ...e, raz: E.etat.raz, reg: E.etat.reg })); if (s && !E.serieGardee()) E.garderSerie(s);
  return true;
}
