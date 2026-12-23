// Progression : gardée sur l'appareil, et dans l'espace privé de la personne quand elle est connectée.
// Tout se fusionne sans perte entre deux appareils : on garde le plus récent, l'union ou le maximum.
const CLE = 'n40-etat', CLE_SERIE = 'n40-serie', CLE_APP = 'n40-appareil';
const vide = () => ({ v: 1, raz: 0, q: {}, jours: {}, lecons: {}, peages: {}, sess: [], badges: {}, jour: {}, rec: {}, reg: { ts: 0, son: false, but: 20, examen: '' } });
const lire = c => { try { return JSON.parse(localStorage.getItem(c)); } catch { return null; } };
const ecrire = (c, v) => { try { v == null ? localStorage.removeItem(c) : localStorage.setItem(c, JSON.stringify(v)); } catch { /* stockage refusé */ } };
const appareil = lire(CLE_APP) ?? Math.random().toString(36).slice(2, 8); ecrire(CLE_APP, appareil);

export function fusion(a, b) {
  a = { ...vide(), ...a }; b = { ...vide(), ...b };
  if (a.raz !== b.raz) return a.raz > b.raz ? a : b;
  const r = vide(); r.raz = a.raz;
  for (const s of [a, b]) {
    for (const k in s.q) if (!r.q[k] || s.q[k][4] > r.q[k][4]) r.q[k] = s.q[k];
    for (const d in s.jours) for (const j in s.jours[d]) { (r.jours[d] ??= {})[j] = Math.max(r.jours[d][j] ?? 0, s.jours[d][j]); }
    for (const c of ['lecons', 'badges']) for (const k in s[c]) r[c][k] = Math.min(r[c][k] ?? Infinity, s[c][k]);
    for (const c of ['peages', 'rec']) for (const k in s[c]) r[c][k] = Math.max(r[c][k] ?? 0, s[c][k]);
    for (const k in s.jour) if (!r.jour[k] || s.jour[k].ts < r.jour[k].ts) r.jour[k] = s.jour[k];
  }
  const vus = new Set(); r.sess = [...a.sess, ...b.sess].filter(s => !vus.has(s.id) && vus.add(s.id)).sort((x, y) => x.t - y.t).slice(-80);
  r.reg = (a.reg?.ts ?? 0) >= (b.reg?.ts ?? 0) ? a.reg : b.reg; return r;
}
export let etat = fusion(lire(CLE) ?? {}, {});
const ecoute = new Set(); export const surChange = f => (ecoute.add(f), () => ecoute.delete(f));
export let nuage = 'local';                              // local | connexion | ok | erreur
let doc, enCours = false, encore = false, attente;
const previens = () => ecoute.forEach(f => f());
export function sauver() { ecrire(CLE, etat); previens(); if (doc) { clearTimeout(attente); attente = setTimeout(envoyer, 2500); } }
async function envoyer() {
  if (enCours) { encore = true; return; } enCours = true;
  try {
    const s = await doc.get(); if (s.metadata?.fromCache) throw new Error('hors ligne');
    if (s.exists) etat = fusion(etat, JSON.parse(s.data().json)); ecrire(CLE, etat);
    await doc.set({ json: JSON.stringify(etat), maj: Date.now() }); nuage = 'ok';
  } catch { nuage = 'erreur'; }
  enCours = false; previens(); if (encore) { encore = false; envoyer(); }
}
export async function connecter() {
  try {
    if (!globalThis.claude?.use) return; nuage = 'connexion';
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); const id = await user?.id?.();
    if (!db || !id) { nuage = 'local'; return previens(); }
    doc = db.doc(`data/users/${id}/etat`);
    const limite = new Promise((_, non) => setTimeout(() => non(new Error('délai')), 10000)), s = await Promise.race([doc.get(), limite]);
    if (s.exists) { etat = fusion(etat, JSON.parse(s.data().json)); ecrire(CLE, etat); }
    nuage = 'ok'; previens(); if (Object.keys(etat.q).length) sauver();
  } catch { nuage = doc ? 'erreur' : 'local'; previens(); }
}

/* ---- Dates et activité ---- */
export const jourDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const plusJours = (n, d = new Date()) => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + n); return x; };
export const faitLe = j => Object.values(etat.jours[j] ?? {}).reduce((a, b) => a + b, 0);
export function serieJours() { let n = 0, d = faitLe(jourDe()) ? 0 : -1; while (faitLe(jourDe(plusJours(d - n)))) n++; return n; }

/* ---- Réponses : cinq paliers de révision ---- */
const REPOS = [0, 1, 3, 7, 16, 35];
export function noter(id, juste) {
  const [vu = 0, ok = 0, box = 0] = etat.q[id] ?? [], b = juste ? Math.min(5, box + 1) : 0, d = plusJours(REPOS[b]); d.setHours(0, 0, 0, 0);
  etat.q[id] = [vu + 1, ok + (juste ? 1 : 0), b, juste ? Math.floor(d / 6e4) : 0, Date.now()];
  const j = jourDe(); (etat.jours[j] ??= {})[appareil] = (etat.jours[j][appareil] ?? 0) + 1; sauver();
}
export const vu = id => !!etat.q[id], su = id => (etat.q[id]?.[2] ?? 0) > 0;
export const aRevoir = id => { const s = etat.q[id]; return !!s && (s[2] === 0 || s[3] * 6e4 <= Date.now()); };
export const rate = id => etat.q[id]?.[2] === 0;
export function finLecon(id) { etat.lecons[id] ??= Date.now(); sauver(); }
export function finPeage(t, score) { etat.peages[t] = Math.max(etat.peages[t] ?? 0, score); sauver(); }
export function record(k, n) { const avant = etat.rec[k] ?? 0; if (n > avant) { etat.rec[k] = n; sauver(); } return n > avant; }
export function finSession(s) { etat.sess = [...etat.sess, { id: appareil + Date.now().toString(36), t: Date.now(), ...s }].slice(-80); sauver(); }
export function finJour(score, n) { const j = jourDe(); etat.jour[j] ??= { score, n, ts: Date.now() }; sauver(); }
export function regler(o) { etat.reg = { ...etat.reg, ...o, ts: Date.now() }; sauver(); }
export function badge(id) { if (etat.badges[id]) return false; etat.badges[id] = Date.now(); sauver(); return true; }
export function toutEffacer() { etat = { ...vide(), raz: Date.now(), reg: { ...etat.reg, ts: Date.now() } }; garderSerie(null); sauver(); }
export const garderSerie = s => ecrire(CLE_SERIE, s), serieGardee = () => lire(CLE_SERIE);
