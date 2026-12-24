// Progression de l'élève, gardée sur l'appareil. Le format est celui du serveur : deux copies se fusionnent sans perte.
const CLE = 'n40-etat', CLE_SERIE = 'n40-serie', CLE_APP = 'n40-appareil', CLE_BILAN = 'n40-bilan';
const vide = () => ({ v: 1, raz: 0, q: {}, jours: {}, lecons: {}, peages: {}, sess: [], badges: {}, jour: {}, rec: {}, mesure: {}, conduite: {}, reg: { ts: 0, son: false, but: 20, examen: '' } });
const lire = c => { try { return JSON.parse(localStorage.getItem(c)); } catch { return null; } };
const ecrire = (c, v) => { try { v == null ? localStorage.removeItem(c) : localStorage.setItem(c, JSON.stringify(v)); } catch { /* stockage refusé : la séance continue en mémoire */ } };

/* Conduite : par situation, [n essais, m moins de points perdus, r première réussite, puis le dernier essai : t quand, d points perdus, h façon, f fautes, l leçons à revoir]. Le permis p est le plus récent. */
export function fusionConduite(a = {}, b = {}) {
  const s = { ...a.s }; for (const k in b.s) { const x = s[k], y = b.s[k]; s[k] = !x ? y : { ...(x.t >= y.t ? x : y), n: Math.max(x.n, y.n), m: Math.min(x.m, y.m), ...(x.r || y.r ? { r: Math.min(x.r || Infinity, y.r || Infinity) } : {}) }; }
  const p = (a.p?.t ?? 0) >= (b.p?.t ?? 0) ? a.p : b.p; return { ...(Object.keys(s).length ? { s } : {}), ...(p ? { p } : {}) };
}
export function fusion(a, b) {
  a = { ...vide(), ...a }; b = { ...vide(), ...b };
  if (a.raz !== b.raz) return a.raz > b.raz ? a : b;
  const r = { ...a, ...b, ...vide() }; r.raz = a.raz;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!(k in vide())) r[k] = b[k] ?? a[k];
  for (const s of [a, b]) {
    for (const k in s.q) if (!r.q[k] || s.q[k][4] > r.q[k][4]) r.q[k] = s.q[k];
    for (const d in s.jours) for (const j in s.jours[d]) { (r.jours[d] ??= {})[j] = Math.max(r.jours[d][j] ?? 0, s.jours[d][j]); }
    for (const c of ['lecons', 'badges']) for (const k in s[c]) r[c][k] = Math.min(r[c][k] ?? Infinity, s[c][k]);
    for (const c of ['peages', 'rec']) for (const k in s[c]) r[c][k] = Math.max(r[c][k] ?? 0, s[c][k]);
    for (const k in s.mesure) if (!r.mesure[k] || s.mesure[k].ts > r.mesure[k].ts) r.mesure[k] = s.mesure[k];
    r.conduite = fusionConduite(r.conduite, s.conduite);
    for (const k in s.jour) if (!r.jour[k] || s.jour[k].ts < r.jour[k].ts) r.jour[k] = s.jour[k];
  }
  const vus = new Set();
  r.sess = [...a.sess, ...b.sess].filter(s => !vus.has(s.id) && vus.add(s.id)).sort((x, y) => x.t - y.t).slice(-80);
  r.reg = (a.reg?.ts ?? 0) >= (b.reg?.ts ?? 0) ? a.reg : b.reg;
  return r;
}

// Vide au départ, sur le serveur comme au premier rendu : la page affichée et la page calculée sont identiques.
export let etat = vide();
let appareil = '', version = 0;
// Créé à la première réponse seulement : une simple visite ne dépose rien.
const monAppareil = () => { if (!appareil) { appareil = lire(CLE_APP) ?? Math.random().toString(36).slice(2, 8); ecrire(CLE_APP, appareil); } return appareil; };
const ecoute = new Set();
const previens = () => { version++; ecoute.forEach(f => f()); };
export const abonner = f => { ecoute.add(f); return () => ecoute.delete(f); };
export const laVersion = () => version;

export function demarrer() {                             // une fois, dans le navigateur
  if (version) return;
  appareil = lire(CLE_APP) ?? '';
  etat = fusion(lire(CLE) ?? {}, {}); previens();
  addEventListener('storage', e => { if (e.key === CLE) { etat = e.newValue ? fusion(etat, lire(CLE) ?? {}) : vide(); previens(); } });
}
export function sauver() { ecrire(CLE, etat); previens(); }

/* ---- Dates et activité ---- */
export const jourDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const plusJours = (n, d = new Date()) => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + n); return x; };
export const faitLe = j => Object.values(etat.jours[j] ?? {}).reduce((a, b) => a + b, 0);
export function serieJours() { let n = 0; const d = faitLe(jourDe()) ? 0 : -1; while (faitLe(jourDe(plusJours(d - n)))) n++; return n; }

/* ---- Réponses : cinq paliers de révision ---- */
const REPOS = [0, 1, 3, 7, 16, 35];
export function noter(id, juste) {
  const [vues = 0, ok = 0, box = 0] = etat.q[id] ?? [], b = juste ? Math.min(5, box + 1) : 0, d = plusJours(REPOS[b]); d.setHours(0, 0, 0, 0);
  etat.q[id] = [vues + 1, ok + (juste ? 1 : 0), b, juste ? Math.floor(d / 6e4) : 0, Date.now()];
  const j = jourDe(); const a = monAppareil(); (etat.jours[j] ??= {})[a] = (etat.jours[j][a] ?? 0) + 1; sauver();
}
export const vu = id => !!etat.q[id], su = id => (etat.q[id]?.[2] ?? 0) > 0;
export const aRevoir = id => { const s = etat.q[id]; return !!s && (s[2] === 0 || s[3] * 6e4 <= Date.now()); };
export const rate = id => etat.q[id]?.[2] === 0;
export function finLecon(id) { etat.lecons[id] ??= Date.now(); sauver(); }
export function finPeage(t, score) { etat.peages[t] = Math.max(etat.peages[t] ?? 0, score); sauver(); }
export function record(k, n) { const avant = etat.rec[k] ?? 0; if (n > avant) { etat.rec[k] = n; sauver(); } return n > avant; }
export function finSession(s) { etat.sess = [...etat.sess, { id: monAppareil() + Date.now().toString(36), t: Date.now(), ...s }].slice(-80); sauver(); }
export function finJour(score, n) { etat.jour[jourDe()] ??= { score, n, ts: Date.now() }; sauver(); }
export const nouvelId = () => monAppareil() + Date.now().toString(36);
export function garderMesure(id, o) { etat.mesure = { ...etat.mesure, [id]: { ...o, ts: Date.now() } }; sauver(); }
/* Un essai de conduite, tel que le jeu le rend (voir n40-conduite/SITE.md). Une conduite libre ne compte que pour le permis. */
export function noterConduite(o) {
  const t = Date.now(), nb = x => Number.isFinite(x) && x > 0 ? Math.round(x) : 0, F = Array.isArray(o.fautes) ? o.fautes : [], neuf = {};
  if (o.situation) { const x = etat.conduite.s?.[o.situation], d = nb(o.points), bon = !!o.fini && !F.some(f => nb(f.points)), l = [...new Set(F.map(f => f.lecon).filter(Boolean))].slice(0, 6);
    neuf.s = { [o.situation]: { n: (x?.n ?? 0) + 1, m: o.fini ? d : 99, t, d, h: o.facon, fini: o.fini ? 1 : 0, f: F.map(f => f.id).slice(0, 12), l, ...(bon ? { r: t } : {}) } }; }
  if (o.permis && Number.isFinite(o.permis.pts)) neuf.p = { prob: !!o.permis.prob, pts: Math.max(0, Math.min(12, o.permis.pts)), t };
  etat.conduite = fusionConduite(etat.conduite, neuf); sauver();
}
export function regler(o) { etat.reg = { ...etat.reg, ...o, ts: Date.now() }; sauver(); }
export function badge(id) { if (etat.badges[id]) return false; etat.badges[id] = Date.now(); sauver(); return true; }
export function toutEffacer() { etat = { ...vide(), raz: Date.now(), reg: { ...etat.reg, ts: Date.now() } }; garderSerie(null); garderBilan(null); sauver(); }

/* ---- Série en cours et dernier résultat ---- */
export const garderSerie = s => ecrire(CLE_SERIE, s), serieGardee = () => lire(CLE_SERIE);
export const garderBilan = b => ecrire(CLE_BILAN, b), bilanGarde = () => lire(CLE_BILAN);
export function adopter(nouveau) { etat = nouveau; sauver(); }      // progression revenue du compte
