// La progression d'un compte. Même format et même fusion que js/etat.js du site, avec un contrôle de tout ce qui arrive.
import { Refus } from './outils.ts';
type Obj = Record<string, any>;
const CLE = /^[\w.\-:]{1,48}$/, JOUR = /^\d{4}-\d{2}-\d{2}$/, num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const obj = (x: unknown): x is Obj => !!x && typeof x === 'object' && !Array.isArray(x);
const CONNUS = ['v', 'raz', 'q', 'jours', 'lecons', 'peages', 'sess', 'badges', 'jour', 'rec', 'reg'];
export const vide = (): Obj => ({ v: 1, raz: 0, q: {}, jours: {}, lecons: {}, peages: {}, sess: [], badges: {}, jour: {}, rec: {}, reg: { ts: 0, son: false, but: 20, examen: '' } });

function table(x: unknown, garde: (v: any) => unknown, cle = CLE, max = 8000): Obj {
  const r: Obj = {}; if (!obj(x)) return r; let n = 0;
  for (const k of Object.keys(x)) { if (!cle.test(k) || k === '__proto__' || k === 'constructor' || k === 'prototype') continue; const v = garde(x[k]); if (v === undefined) continue; if (++n > max) throw new Refus('trop_gros'); r[k] = v; }
  return r;
}
const nombres = (v: unknown) => num(v) ? v : undefined;
/** Ne garde que ce qui a la bonne forme. Un état bancal ne doit ni bloquer la personne, ni salir la base. */
export function nettoyer(x: Obj, t: number): Obj {
  const r = vide(), demain = t + 864e5;
  r.v = num(x.v) ? x.v : 1; r.raz = num(x.raz) ? Math.min(x.raz, demain) : 0;
  r.q = table(x.q, v => Array.isArray(v) && v.length >= 5 && v.length <= 10 && v.every(num) ? v : undefined);
  r.jours = table(x.jours, v => obj(v) ? table(v, nombres, CLE, 60) : undefined, JOUR);
  for (const c of ['lecons', 'badges', 'peages', 'rec']) r[c] = table(x[c], nombres);
  r.sess = Array.isArray(x.sess) ? x.sess.filter(s => obj(s) && typeof s.id === 'string' && CLE.test(s.id) && num(s.t) && JSON.stringify(s).length < 3000).slice(-80) : [];
  r.jour = table(x.jour, v => obj(v) && num(v.ts) && JSON.stringify(v).length < 500 ? v : undefined, JOUR);
  if (obj(x.reg) && num(x.reg.ts) && JSON.stringify(x.reg).length < 4000) r.reg = x.reg;
  for (const k of Object.keys(x)) if (!CONNUS.includes(k) && /^[a-z]\w{0,20}$/i.test(k) && k !== 'constructor') r[k] = x[k];           // champ ajouté plus tard par le site
  return r;
}
export function fusion(a: Obj, b: Obj): Obj {
  a = { ...vide(), ...a }; b = { ...vide(), ...b };
  if (a.raz !== b.raz) return a.raz > b.raz ? a : b;
  const r = vide(); for (const s of [a, b]) for (const k of Object.keys(s)) if (!CONNUS.includes(k)) r[k] = s[k];
  r.v = Math.max(a.v, b.v); r.raz = a.raz;
  for (const s of [a, b]) {
    for (const k in s.q) if (!r.q[k] || s.q[k][4] > r.q[k][4]) r.q[k] = s.q[k];
    for (const d in s.jours) for (const j in s.jours[d]) (r.jours[d] ??= {})[j] = Math.max(r.jours[d][j] ?? 0, s.jours[d][j]);
    for (const c of ['lecons', 'badges']) for (const k in s[c]) r[c][k] = Math.min(r[c][k] ?? Infinity, s[c][k]);
    for (const c of ['peages', 'rec']) for (const k in s[c]) r[c][k] = Math.max(r[c][k] ?? 0, s[c][k]);
    for (const k in s.jour) if (!r.jour[k] || s.jour[k].ts < r.jour[k].ts) r.jour[k] = s.jour[k];
  }
  const vus = new Set<string>(); r.sess = [...a.sess, ...b.sess].filter((s: Obj) => !vus.has(s.id) && vus.add(s.id)).sort((x: Obj, y: Obj) => x.t - y.t).slice(-80);
  r.reg = (a.reg?.ts ?? 0) >= (b.reg?.ts ?? 0) ? a.reg : b.reg; return r;
}

export async function lire(db: D1Database, user: string) {
  const l = await db.prepare('SELECT version, etat FROM progressions WHERE user_id = ?').bind(user).first<{ version: number; etat: string }>();
  return l ? { version: l.version, etat: JSON.parse(l.etat) as Obj } : { version: 0, etat: null };
}
export async function envoyer(db: D1Database, user: string, recu: unknown) {
  if (!obj(recu)) throw new Refus('requete_invalide'); const t = Date.now(), neuf = nettoyer(recu, t);
  for (let essai = 0; essai < 5; essai++) {                // deux appareils en même temps : le second recommence sur la version du premier
    const avant = await lire(db, user), etat = avant.etat ? fusion(avant.etat, neuf) : neuf, texte = JSON.stringify(etat); if (texte.length > 1_000_000) throw new Refus('trop_gros');
    if (avant.etat && texte === JSON.stringify(avant.etat)) return avant;
    const w = avant.version
      ? await db.prepare('UPDATE progressions SET etat = ?, version = version + 1, maj = ? WHERE user_id = ? AND version = ?').bind(texte, t, user, avant.version).run()
      : await db.prepare('INSERT INTO progressions (user_id, version, etat, maj) VALUES (?, 1, ?, ?) ON CONFLICT (user_id) DO NOTHING').bind(user, texte, t).run();
    if (w.meta.changes) return { version: avant.version + 1, etat };
  }
  throw new Refus('indisponible');
}
