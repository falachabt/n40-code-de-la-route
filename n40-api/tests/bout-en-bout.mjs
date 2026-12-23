// Le vrai service (workerd, D1, Durable Objects en local), un faux Google, et des joueurs simulés qui passent par client/n40.ts.
import { after, before, describe, it } from 'node:test'; import assert from 'node:assert/strict'; import { mkdtempSync, readdirSync, readFileSync } from 'node:fs'; import { DatabaseSync } from 'node:sqlite'; import { tmpdir } from 'node:os'; import { fileURLToPath } from 'node:url';
import { fauxGoogle } from '../outils/faux-google.mjs'; import { demarrer } from '../outils/serveur-local.mjs'; import { clientN40 } from '../client/n40.ts';
const PORT = 8901 + Math.floor(Math.random() * 50) * 3, GOOGLE = PORT + 1, BASE = `http://127.0.0.1:${PORT}`, SITE = 'https://n40.exemple', dossier = mkdtempSync(tmpdir() + '/n40-e2e-'), racine = fileURLToPath(new URL('..', import.meta.url));
let S, G; const dodo = ms => new Promise(r => setTimeout(r, ms));
before(async () => { G = await fauxGoogle(GOOGLE, { triche: { Aud: { aud: 'autre-site' }, Nonce: { nonce: 'rejoue' }, Vieux: { exp: 1 }, Iss: { iss: 'https://faux.exemple' } } }); S = await demarrer({ port: PORT, google: GOOGLE, site: SITE, dossier }); });
after(() => { S?.arreter(); G?.close(); });

class Navigateur {                                        // cookies, en-tête Origin, IP : ce que fait un vrai navigateur derrière le relais du site
  constructor(ip = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`) { this.pot = new Map(); this.ip = ip; this.sockets = []; }
  async f(url, o = {}) {
    const h = new Headers(o.headers); h.set('x-real-ip', this.ip); if (this.pot.size) h.set('Cookie', [...this.pot].map(c => c.join('=')).join('; ')); if ((o.method ?? 'GET') !== 'GET' && !h.has('Origin')) h.set('Origin', SITE);
    const r = await fetch(url, { ...o, headers: h, redirect: 'manual', credentials: undefined, cache: undefined });
    for (const c of r.headers.getSetCookie()) { const [kv, ...at] = c.split('; '), i = kv.indexOf('='), k = kv.slice(0, i); assert.ok(at.includes('HttpOnly') && at.includes('Secure') && at.includes('SameSite=Lax') && at.includes('Path=/') && k.startsWith('__Host-'), c); at.includes('Max-Age=0') ? this.pot.delete(k) : this.pot.set(k, kv.slice(i + 1)); }
    return r;
  }
  api = clientN40({ base: BASE, fetch: (u, o) => this.f(u, o), WebSocket: u => { const w = new WebSocket(u, { headers: { Origin: SITE } }); this.sockets.push(w); return w; } });
  brut(m, c, corps, h = {}) { return this.f(`${BASE}/api/${c}`, { method: m, headers: m === 'GET' ? h : { 'Content-Type': 'application/json', ...h }, body: m === 'GET' ? undefined : typeof corps === 'string' ? corps : JSON.stringify(corps ?? {}) }); }
  async connexion(qui, retour = '/') {
    const a = await this.f(`${BASE}/api/auth/google?retour=${encodeURIComponent(retour)}`), g = await fetch(a.headers.get('Location') + '&qui=' + qui, { redirect: 'manual' });
    this.dernierRetour = g.headers.get('Location'); return (await this.f(this.dernierRetour.replace(SITE, BASE))).headers.get('Location');
  }
}
const base = () => { const d = readdirSync(dossier, { recursive: true }).map(String).filter(f => /d1.*\.sqlite$/.test(f) && !f.includes('metadata')); for (const f of d) { const b = new DatabaseSync(dossier + '/' + f); if (b.prepare("SELECT name FROM sqlite_master WHERE name = 'defis'").get()) { b.exec('PRAGMA busy_timeout = 3000'); return b; } b.close(); } throw new Error('base introuvable'); };
let num = 0; const joueur = async nom => { const n = new Navigateur(); n.nom = nom + ++num; assert.equal(await n.connexion(n.nom), SITE + '/?connexion=ok'); return n; };
const duo = async () => [await joueur('Awa'), await joueur('Ben')], code = (p, c) => assert.rejects(p, e => { assert.equal(e.code, c, e.message); return true; });
const BANQUE = new Map(JSON.parse(readFileSync(racine + 'src/banque.json', 'utf8')).map(q => [q.q + JSON.stringify([...q.a].sort()), q])), bonnes = Q => { const q = BANQUE.get(Q.q + JSON.stringify([...Q.a].sort())); return Q.a.flatMap((a, i) => q.ok.some(k => q.a[k] === a) ? [i] : []); };
const SECRET = /"(ok|x|ref|id|ordre|le|correction)":/;

describe('service', { concurrency: 8 }, () => {
it('connexion : cookies, retour sur le site seulement, refus, comptes', async () => {
  const n = new Navigateur(); assert.equal(await n.api.moi(), null);
  assert.equal(await n.connexion('Awa', '/defi/abc?x=1'), SITE + '/defi/abc?x=1&connexion=ok'); const m = await n.api.moi(); assert.equal(m.pseudo, 'Awa'); assert.deepEqual(Object.keys(m).sort(), ['cree', 'id', 'photo', 'pseudo', 'session']);
  for (const r of ['//mal.exemple', 'https://mal.exemple', '/\\mal.exemple', '/%2e%2e//mal.exemple/', 'javascript:alert(1)', '/api/deconnexion']) { const l = new URL(await new Navigateur().connexion('Awa', r)); assert.equal(l.origin, SITE, r); assert.ok(!l.pathname.startsWith('/api') && !l.pathname.startsWith('//'), r + l.href); }
  const x = new Navigateur(); assert.equal(await x.connexion('non'), SITE + '/?connexion=refusee'); assert.equal(await x.api.moi(), null);
  const autre = new Navigateur(); await autre.connexion('Awa'); assert.equal((await autre.api.moi()).id, m.id, 'même compte sur un autre appareil');
  assert.equal((await n.api.renommer('  Awa   D. ')).pseudo, 'Awa D.'); await code(n.api.renommer('<b>'), 'pseudo_invalide'); assert.equal((await autre.api.moi()).pseudo, 'Awa D.');
  await n.api.deconnecter(); assert.equal(await n.api.moi(), null); assert.ok(await autre.api.moi()); await autre.api.deconnecter(true); assert.equal(await autre.api.moi(), null);
});
it('connexion : retours forgés refusés', async () => {
  for (const q of ['Aud', 'Nonce', 'Vieux', 'Iss']) { const n = new Navigateur(); assert.equal(await n.connexion(q), SITE + '/?connexion=erreur', q); assert.equal(await n.api.moi(), null); }
  const a = new Navigateur(), v = new Navigateur(); await a.connexion('Pirate'); await v.f(`${BASE}/api/auth/google`);                                      // la victime reçoit le lien de retour du pirate
  assert.equal((await v.f(a.dernierRetour.replace(SITE, BASE))).headers.get('Location'), SITE + '/?connexion=erreur'); assert.equal(await v.api.moi(), null);
  assert.equal((await a.f(a.dernierRetour.replace(SITE, BASE))).headers.get('Location'), SITE + '/?connexion=erreur', 'un retour ne sert qu’une fois');
});
it('accès : sans session, autre origine, mauvais type, corps trop gros, route inconnue', async () => {
  const n = await joueur('Awa'), z = new Navigateur(); for (const [m, c] of [['GET', 'progression'], ['POST', 'progression'], ['GET', 'defis'], ['POST', 'defis'], ['PATCH', 'moi'], ['DELETE', 'moi']]) assert.equal((await z.brut(m, c)).status, 401, c);
  z.pot.set('__Host-n40', 'A'.repeat(43)); assert.equal((await z.brut('GET', 'defis')).status, 401); z.pot.set('__Host-n40', "' OR 1=1 --"); assert.equal((await z.brut('GET', 'defis')).status, 401);
  assert.equal((await n.brut('POST', 'deconnexion', {}, { Origin: 'https://mal.exemple' })).status, 403); assert.equal((await n.brut('DELETE', 'moi', { confirmer: 'SUPPRIMER' }, { Origin: 'null' })).status, 403); assert.equal((await n.brut('POST', 'defis', {}, { 'Content-Type': 'text/plain' })).status, 400);
  assert.equal((await n.brut('POST', 'defis', '{"mode":"' + 'x'.repeat(5000) + '"}')).status, 413); assert.equal((await n.brut('POST', 'defis', '[1')).status, 400); assert.equal((await n.brut('GET', 'users')).status, 404); assert.equal((await n.brut('DELETE', 'moi', {})).status, 400); assert.ok(await n.api.moi());
  const r = await n.brut('GET', 'moi'); assert.equal(r.headers.get('Access-Control-Allow-Origin'), null); assert.match(r.headers.get('Cache-Control'), /no-store/);
});
it('progression : invité qui se connecte, deux appareils en même temps, compte voisin étanche', async () => {
  const a = await joueur('Awa'), b = new Navigateur(); await b.connexion(a.nom); const c = await joueur('Ben'), e = (k, t, j) => ({ v: 1, raz: 0, q: { [k]: [1, 1, 1, 0, t] }, jours: { '2026-12-23': { [j]: 3 } }, lecons: { [k]: t }, peages: {}, sess: [{ id: j + t, t }], badges: {}, jour: {}, rec: { faute: t % 9 }, reg: { ts: t } });
  assert.deepEqual(await a.api.lireProgression(), { version: 0, etat: null }); await a.api.envoyerProgression(e('L1.aa', 100, 'tel')); const f = await b.api.envoyerProgression(e('L2.bb', 200, 'ordi')); assert.deepEqual(Object.keys(f.etat.q), ['L1.aa', 'L2.bb']); assert.deepEqual(f.etat.jours['2026-12-23'], { tel: 3, ordi: 3 });
  const L = await Promise.allSettled(Array.from({ length: 6 }, (_, i) => (i % 2 ? a : b).api.envoyerProgression(e('C1.x' + i, 300 + i, 'd' + i)))); const ok = L.flatMap((r, i) => r.status === 'fulfilled' ? [i] : []); assert.ok(ok.length >= 4); const g = (await a.api.lireProgression()).etat; for (const i of ok) assert.ok(g.q['C1.x' + i], 'accepté donc gardé'); assert.ok(g.q['L1.aa'] && g.q['L2.bb']);
  assert.equal((await c.api.lireProgression()).etat, null); await code(a.api.envoyerProgression([1]), 'requete_invalide'); assert.equal((await a.brut('POST', 'progression', JSON.stringify({ etat: { x: 'a'.repeat(1.1e6) } }))).status, 413);
});
it('différé : accord des deux, secret, triche, résultat', async () => {
  const [a, b] = await duo(), c = await joueur('Curieux'), { defi, lien } = await a.api.creerDefi({ mode: 'differe', nb: 10 }), k = lien.split('/').pop(); assert.equal(lien, `${SITE}/defi/${defi.code}`); assert.equal(defi.statut, 'attente');
  const i = await new Navigateur().api.invitation(k); assert.match(i.de, /^Awa/); assert.equal(i.defi_id, null); assert.equal((await a.api.invitation(k)).defi_id, defi.id);
  await code(a.api.question(defi.id), 'pas_accepte'); await code(a.api.accepter(k), 'propre_defi'); await code(a.api.refuser(k), 'propre_defi'); await code(new Navigateur().api.accepter(k), 'non_connecte');
  const R = await Promise.allSettled([b.api.accepter(k), c.api.accepter(k)]); assert.equal(R.filter(r => r.status === 'fulfilled').length, 1, 'un seul adversaire'); assert.equal(R.find(r => r.status === 'rejected').reason.code, 'deja_pris'); const [j, x] = R[0].status === 'fulfilled' ? [b, c] : [c, b];
  assert.equal((await j.api.accepter(k)).statut, 'accepte', 'accepter deux fois ne gêne pas');
  for (const p of [() => x.api.defi(defi.id), () => x.api.question(defi.id), () => x.api.repondre(defi.id, 0, [0]), () => x.api.detail(defi.id), () => x.api.annuler(defi.id)]) await code(p(), 'introuvable'); assert.equal((await x.brut('POST', `defis/${defi.id}/ticket`)).status, 404); assert.equal((await x.api.defis()).length, 0);
  await code(j.api.annuler(defi.id), 'introuvable'); await code(a.api.repondre(defi.id, 0, [0]), 'mauvaise_question');
  const brut = await (await a.brut('POST', `defis/${defi.id}/question`)).text(); assert.doesNotMatch(brut, SECRET, 'aucune fuite dans la question'); await code(a.api.annuler(defi.id), 'deja_commence');
  await code(a.api.repondre(defi.id, 1, [0]), 'mauvaise_question'); await code(a.api.repondre(defi.id, 0, [99]), 'requete_invalide'); await code(a.api.repondre(defi.id, 0, 'x'), 'requete_invalide');
  let mauvais; for (let n = 0; n < 10; n++) { const s = await a.api.question(defi.id); assert.equal(s.n, n); const v = await a.api.repondre(defi.id, n, n < 7 ? bonnes(s.question) : []); assert.equal(v.juste, n < 7); assert.deepEqual(v.correction.ok, bonnes(s.question)); if (n === 8) mauvais = v; if (n === 8) assert.equal((await a.api.repondre(defi.id, 8, bonnes(s.question))).juste, false, 'corriger après coup ne marche pas'); }
  assert.ok(mauvais); const vuJ = await j.api.defi(defi.id); assert.equal(vuJ.autre.fini, true); assert.equal(vuJ.autre.score, null, 'score caché'); assert.doesNotMatch(JSON.stringify(vuJ), /"score":7/); await code(j.api.detail(defi.id), 'pas_encore'); await code(a.api.detail(defi.id), 'pas_encore'); assert.equal((await a.api.question(defi.id)).fini, true);
  const s0 = await j.api.question(defi.id); assert.ok(s0.question.a.length >= 2); for (let n = 0; n < 10; n++) { const s = await j.api.question(defi.id); await j.api.repondre(defi.id, n, n < 4 ? bonnes(s.question) : []); }
  const fa = await a.api.defi(defi.id), fj = await j.api.defi(defi.id); assert.deepEqual([fa.statut, fa.issue, fa.moi.score, fa.autre.score, fa.motif], ['termine', 'gagne', 7, 4, 'score']); assert.deepEqual([fj.issue, fj.autre.score], ['perdu', 7]);
  const d = await j.api.detail(defi.id); assert.equal(d.length, 10); assert.equal(d.filter(q => q.autre.juste).length, 7); assert.equal(d.filter(q => q.moi.juste).length, 4); await code(j.api.repondre(defi.id, 9, [0]), 'deja_fini'); assert.equal((await j.api.question(defi.id)).fini, true);
});
it('invitations : refus, annulation, limites, réglages', async () => {
  const [a, b] = await duo(), k = async m => (await a.api.creerDefi({ mode: m, nb: 10 })).defi; const d = await k('differe'); await new Navigateur().api.refuser(d.code); await code(b.api.accepter(d.code), 'invitation_close'); assert.equal((await a.api.defi(d.id)).statut, 'refuse');
  const e = await k('differe'); assert.equal((await a.api.annuler(e.id)).statut, 'annule'); await code(b.api.accepter(e.code), 'invitation_close'); await code(b.api.accepter('A'.repeat(22)), 'introuvable'); await code(b.api.accepter("' OR 1=1"), 'introuvable');
  for (const x of [{ mode: 'x', nb: 10 }, { mode: 'direct', nb: 11 }, { mode: 'direct', nb: 40, theme: 'L' }, { mode: 'direct', nb: 10, theme: 'Z' }, { mode: 'direct', nb: '10' }]) await code(a.api.creerDefi(x), 'requete_invalide');
  const L = await Promise.allSettled(Array.from({ length: 13 }, () => k('direct'))); assert.equal(L.filter(r => r.status === 'fulfilled').length, 10); assert.ok(L.filter(r => r.status === 'rejected').every(r => r.reason.code === 'trop_de_defis')); assert.equal((await a.api.defis()).length, 12);
});

/* ---- Direct ---- */
function assis(n, id, reagir) { const s = { etats: [], erreurs: [], fin: null, liaisons: [] }; s.c = n.api.direct(id, { etat: e => { s.etats.push(e); s.e = e; reagir?.(e, s.c); }, erreur: x => s.erreurs.push(x), liaison: x => s.liaisons.push(x), fin: r => { s.fin = r; } }); s.jusqua = async (f, ms = 15e3) => { const t = Date.now(); while (!f(s)) { if (Date.now() - t > ms) throw new Error('attente trop longue : ' + JSON.stringify(s.e)?.slice(0, 600) + s.fin); await dodo(20); } return s.e; }; return s; }
const pretes = async () => { const [a, b] = await duo(), { defi } = await a.api.creerDefi({ mode: 'direct', nb: 10 }); return { a, b, defi }; };
it('direct : invitation vue en direct, partie complète, secret, égalité', async () => {
  const { a, b, defi } = await pretes(), jouer = n => (e, c) => { if (e.phase === 'question' && !e.moi.repondu) { assert.doesNotMatch(JSON.stringify(e.question), SECRET); assert.equal(e.correction, null); assert.equal(e.autre.choix, null); assert.equal(e.autre.juste, null); c.repondre(e.n, e.n < n ? bonnes(e.question) : []); } if (e.phase === 'correction' && !e.moi.suite) c.suite(e.n); };
  const A = assis(a, defi.id, jouer(6)); await A.jusqua(s => s.e?.phase === 'invitation'); A.c.pret(); await A.jusqua(s => s.erreurs.includes('pas_accepte')); await b.api.accepter(defi.code); await A.jusqua(s => s.e.phase === 'salle' && s.e.autre && !s.e.autre.present);
  const B = assis(b, defi.id, jouer(5)); await B.jusqua(s => s.e?.autre?.present); A.c.pret(); await B.jusqua(s => s.e.autre.pret); assert.equal(B.e.phase, 'salle', 'rien ne part avec un seul prêt'); await dodo(300); assert.equal(B.e.phase, 'salle'); B.c.pret(); await A.jusqua(s => s.e.phase === 'decompte'); await code(a.api.annuler(defi.id), 'deja_commence');
  await A.jusqua(s => s.fin, 40e3); await B.jusqua(s => s.fin); assert.equal(A.fin, 'finie'); assert.deepEqual([A.e.phase, A.e.issue, A.e.moi.score, A.e.autre.score], ['fin', 'gagne', 6, 5]); assert.equal(B.e.issue, 'perdu');
  const QA = A.etats.filter(e => e.phase === 'question').map(e => e.n + e.question.q + e.question.a), QB = new Set(B.etats.filter(e => e.phase === 'question').map(e => e.n + e.question.q + e.question.a)); assert.ok(QA.every(q => QB.has(q)), 'mêmes questions, même ordre'); assert.equal(new Set(QA).size, 10);
  const f = await b.api.defi(defi.id); assert.deepEqual([f.statut, f.issue, f.moi.score, f.autre.score], ['termine', 'perdu', 5, 6]); assert.equal((await b.api.detail(defi.id)).length, 10);
});
it('direct : tickets et intrus', async () => {
  const { a, b, defi } = await pretes(); await b.api.accepter(defi.code); const c = await joueur('Curieux'), essai = (u, o = SITE) => new Promise(r => { const w = new WebSocket(u, { headers: { Origin: o } }); w.onopen = () => { r('ouvert'); }; w.onerror = () => r('refus'); w.onclose = () => r('refus'); }), T = async () => (await (await a.brut('POST', `defis/${defi.id}/ticket`)).json()).url;
  assert.equal((await c.brut('POST', `defis/${defi.id}/ticket`)).status, 404); const u = await T(); assert.equal(await essai(u, 'https://mal.exemple'), 'refus'); assert.equal(await essai(u), 'ouvert'); assert.equal(await essai(u), 'refus', 'une seule fois'); assert.equal(await essai(u.replace(/ticket=.*/, 'ticket=__proto__')), 'refus'); assert.equal(await essai(u.replace(/ticket=.*/, '')), 'refus');
  const autre = (await a.api.creerDefi({ mode: 'direct', nb: 10 })).defi; assert.equal(await essai((await T()).replace(defi.id, autre.id)), 'refus', 'ticket d’une autre partie'); const vieux = await T(); await dodo(30_500); assert.equal(await essai(vieux), 'refus', 'ticket périmé');
});
it('direct : messages piégés, abandon volontaire', async () => {
  const { a, b, defi } = await pretes(); await b.api.accepter(defi.code); const A = assis(a, defi.id), B = assis(b, defi.id); await A.jusqua(s => s.e?.autre?.present && s.e.moi.present); const w = a.sockets.at(-1);
  for (const m of ['{', '[]', 'null', '{"t":"gagner"}', '"x"', 'x'.repeat(600)]) w.send(m); await A.jusqua(s => s.erreurs.filter(e => e === 'requete_invalide').length === 6); A.c.pret(); B.c.pret(); await A.jusqua(s => s.e.phase === 'question');
  A.c.repondre(5, [0]); A.c.repondre(0, [42]); A.c.repondre(0, 'x'); A.c.suite(0); await A.jusqua(s => s.erreurs.includes('mauvaise_question')); assert.equal(A.e.moi.repondu, false); A.c.quitter(); await B.jusqua(s => s.fin); assert.deepEqual([B.e.issue, B.e.motif, A.fin], ['gagne', 'abandon', 'finie']); await code(b.api.accepter(defi.code).then(d => { assert.equal(d.statut, 'termine'); throw Object.assign(new Error(), { code: 'fini' }); }), 'fini');
});
it('direct : coupure puis retour, second onglet', async () => {
  const { a, b, defi } = await pretes(); await b.api.accepter(defi.code); const A = assis(a, defi.id), B = assis(b, defi.id); await A.jusqua(s => s.e?.autre?.present && s.e.moi.present); A.c.pret(); B.c.pret(); await A.jusqua(s => s.e.phase === 'question'); A.c.repondre(0, bonnes(A.e.question)); await A.jusqua(s => s.e.moi.repondu);
  a.sockets.at(-1).close(); await B.jusqua(s => !s.e.autre.present && s.e.retour_avant_ms > 40_000); await A.jusqua(s => s.liaisons.filter(Boolean).length === 2 && s.e.moi.present); assert.equal(A.e.moi.repondu, true, 'la réponse est retrouvée'); await B.jusqua(s => s.e.autre.present && s.e.retour_avant_ms === null);
  const A2 = assis(a, defi.id); await A.jusqua(s => s.fin === 'ailleurs'); await A2.jusqua(s => s.e?.phase === 'question'); await dodo(400); assert.equal(B.e.autre.present, true); B.c.quitter(); await A2.jusqua(s => s.fin); assert.equal(A2.e.issue, 'gagne');
});
it('direct : disparition de l’adversaire, abandon après 45 s', { timeout: 90e3 }, async () => {
  const { a, b, defi } = await pretes(); await b.api.accepter(defi.code); const A = assis(a, defi.id), B = assis(b, defi.id); await A.jusqua(s => s.e?.autre?.present && s.e.moi.present); A.c.pret(); B.c.pret(); await A.jusqua(s => s.e.phase === 'question'); const t = Date.now(); B.c.fermer(); await A.jusqua(s => s.fin, 60e3); const d = Date.now() - t;
  assert.ok(d > 44e3 && d < 50e3, 'durée ' + d); assert.deepEqual([A.e.issue, A.e.motif], ['gagne', 'abandon']); assert.equal((await b.api.defi(defi.id)).issue, 'perdu');
});
const bloque = n => clientN40({ base: BASE, fetch: (u, o) => n.f(u, o), WebSocket: () => ({ readyState: 0, close() {}, send() { throw new Error('bloqué'); } }) });      // réseau fermé : le WebSocket n'aboutit jamais
it('direct : réseau qui bloque le WebSocket, tout passe par le site', async () => {
  const { a, b, defi } = await pretes(), c = await joueur('Curieux'), jouer = n => (e, c) => { if (e.phase === 'question' && !e.moi.repondu) { assert.doesNotMatch(JSON.stringify(e.question), SECRET); assert.equal(e.correction, null); assert.equal(e.autre.choix, null); c.repondre(e.n, e.n < n ? bonnes(e.question) : []); } if (e.phase === 'correction' && !e.moi.suite) c.suite(e.n); };
  assert.equal((await c.brut('POST', `defis/${defi.id}/direct`)).status, 404); assert.equal((await new Navigateur().brut('POST', `defis/${defi.id}/direct`)).status, 401);
  const A = assis({ api: bloque(a), sockets: [] }, defi.id, jouer(3)); await b.api.accepter(defi.code); const B = assis(b, defi.id, jouer(8)); await A.jusqua(s => s.e?.autre?.present, 15e3); await B.jusqua(s => s.e?.autre?.present); A.c.pret(); B.c.pret();
  await A.jusqua(s => s.fin, 70e3); await B.jusqua(s => s.fin); assert.deepEqual([A.fin, A.e.phase, A.e.issue, A.e.moi.score, A.e.autre.score], ['finie', 'fin', 'perdu', 3, 8]); assert.equal(B.e.issue, 'gagne'); assert.ok(A.liaisons.every(Boolean) && B.etats.every(e => e.phase === 'invitation' || e.phase === 'salle' || e.autre.present), 'jamais vu absent');
});
it('direct par le site : les deux bloqués, messages piégés, disparition', { timeout: 90e3 }, async () => {
  const { a, b, defi } = await pretes(); await b.api.accepter(defi.code); const A = assis({ api: bloque(a), sockets: [] }, defi.id), B = assis({ api: bloque(b), sockets: [] }, defi.id); await A.jusqua(s => s.e?.autre?.present, 15e3); A.c.pret(); await dodo(1500); B.c.pret(); await B.jusqua(s => s.e.phase === 'question', 15e3);
  for (const m of [[], 'x', 5, null, { t: 'gagner' }]) assert.equal((await (await a.brut('POST', `defis/${defi.id}/direct`, { message: m })).json()).erreur.code, 'requete_invalide'); assert.equal((await (await a.brut('POST', `defis/${defi.id}/direct`, { message: { t: 'repondre', n: 5, choix: [0] } })).json()).erreur.code, 'mauvaise_question');
  B.c.fermer(); const t = Date.now(); await A.jusqua(s => s.e.autre && !s.e.autre.present, 20e3); await A.jusqua(s => s.fin, 70e3); assert.ok(Date.now() - t < 62e3); assert.deepEqual([A.fin, A.e.issue, A.e.motif], ['finie', 'gagne', 'abandon']);
});
it('direct par le site : invitation refusée', async () => { const { a, b, defi } = await pretes(), A = assis({ api: bloque(a), sockets: [] }, defi.id); await A.jusqua(s => s.e?.phase === 'invitation', 15e3); await b.api.refuser(defi.code); await A.jusqua(s => s.fin); assert.deepEqual([A.fin, A.e.statut], ['close', 'refuse']); });

const UA = { bureau: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36' };
it('code : parcours complet, une seule session, une seule fois', async () => {
  const t = await joueur('Awa'), o = new Navigateur(), d = await (await o.brut('POST', 'appareil', {}, { 'User-Agent': UA.bureau })).json(); assert.match(d.code, /^[BCDFGHJKMNPQRSTVWXZ2-9]{4}-[BCDFGHJKMNPQRSTVWXZ2-9]{4}$/); assert.equal(d.lien, `${SITE}/appareil?code=${d.code}`); assert.deepEqual(Object.keys(d).sort(), ['code', 'expire', 'intervalle_ms', 'lien'], 'le secret ne sort que dans le cookie');
  assert.equal(await o.api.attendreAppareil(), 'attente'); assert.equal((await t.api.voirAppareil(' ' + d.code.toLowerCase().replace('-', ' '))).nom, 'Chrome sur Windows'); assert.equal(await o.api.attendreAppareil(), 'attente', 'voir ne confirme pas');
  await t.api.confirmerAppareil(d.code, true); await code(t.api.confirmerAppareil(d.code, true), 'code_inconnu'); await code(t.api.voirAppareil(d.code), 'code_inconnu');
  const secret = o.pot.get('__Host-n40-appareil'), R = await Promise.all(Array.from({ length: 5 }, () => { const x = new Navigateur(); x.pot.set('__Host-n40-appareil', secret); return x.api.attendreAppareil().then(e => [e, x]); })), ok = R.filter(r => r[0] === 'ok'); assert.equal(ok.length, 1, 'une seule session pour cinq demandes en même temps');
  const p = ok[0][1]; assert.equal(p.pot.has('__Host-n40-appareil') && p.pot.get('__Host-n40-appareil') !== '', false); const m = await p.api.moi(); assert.equal(m.id, (await t.api.moi()).id); assert.equal(m.session, 'code'); assert.equal((await t.api.moi()).session, 'google'); assert.equal(await o.api.attendreAppareil(), 'expire');
  await p.api.envoyerProgression({ v: 1, raz: 0, q: { 'L1.aa': [1, 1, 1, 0, 9] }, jours: {}, lecons: {}, peages: {}, sess: [] }); assert.ok((await t.api.lireProgression()).etat.q['L1.aa'], 'même progression'); assert.equal((await p.api.creerDefi({ mode: 'differe', nb: 10 })).defi.statut, 'attente');
});
it('code : refus, sans cookie, sans Google, deviné, périmé, origine', async () => {
  const t = await joueur('Awa'), v = await joueur('Victime'), o = new Navigateur(), d = await o.api.demanderCode(); await t.api.confirmerAppareil(d.code, false); assert.equal(await o.api.attendreAppareil(), 'refuse'); assert.equal(await o.api.moi(), null); assert.equal(await o.api.attendreAppareil(), 'expire');
  const e = await o.api.demanderCode(), z = new Navigateur(); z.pot.set('__Host-n40-appareil', e.code); assert.equal(await z.api.attendreAppareil(), 'expire', 'le code seul ne sert à rien'); z.pot.set('__Host-n40-appareil', 'A'.repeat(43)); assert.equal(await z.api.attendreAppareil(), 'expire');
  await code(z.api.voirAppareil(e.code), 'non_connecte'); await code(z.api.confirmerAppareil(e.code, true), 'non_connecte'); assert.equal((await t.brut('POST', 'appareil/confirmer', { code: e.code, accepter: 'oui' })).status, 400); assert.equal((await t.brut('POST', 'appareil/confirmer', { code: e.code, accepter: true }, { Origin: 'https://mal.exemple' })).status, 403); assert.equal((await o.brut('POST', 'appareil', {}, { Origin: 'https://mal.exemple' })).status, 403);
  assert.equal(await o.api.attendreAppareil(), 'attente'); const B = base(); B.exec('PRAGMA busy_timeout = 3000'); assert.ok(!JSON.stringify(B.prepare('SELECT * FROM liaisons').all()).includes(o.pot.get('__Host-n40-appareil')), 'secret jamais en clair'); await t.api.confirmerAppareil(e.code, true); B.prepare('UPDATE liaisons SET expire = 1 WHERE code = ?').run(e.code.replace('-', '')); B.close(); assert.equal(await o.api.attendreAppareil(), 'expire', 'accepté trop tard'); assert.equal(await o.api.moi(), null);
  let r; for (let i = 0; i < 12; i++) r = await v.api.voirAppareil('BCDFGHJ' + 'KMNPQRSTVWXZ'[i]).catch(x => x.code); assert.equal(r, 'trop_de_requetes'); for (const c of ['', 'AAAA-AAAA', "' OR 1=1", 5, null, {}]) assert.ok([404, 429].includes((await v.brut('POST', 'appareil/voir', { code: c })).status));
  const f = new Navigateur(); for (let i = 0; i < 12; i++) r = await f.api.demanderCode().then(() => 'ok', x => x.code); assert.equal(r, 'trop_de_requetes');
});
it('appareils : liste, droits d’une session par code, déconnexion à distance, photo', async () => {
  const t = await joueur('Awa'), t2 = new Navigateur(); await t2.connexion(t.nom); const w = await joueur('Autre'), relier = async g => { const o = new Navigateur(), d = await o.api.demanderCode(); await g.api.confirmerAppareil(d.code, true); assert.equal(await o.api.attendreAppareil(), 'ok'); return o; }, o = await relier(t), L = await t.api.appareils();
  assert.equal(L.length, 3); assert.equal(L.filter(x => x.actuel).length, 1); assert.deepEqual(L.map(x => x.type).sort(), ['code', 'google', 'google']); assert.deepEqual(Object.keys(L[0]).sort(), ['actuel', 'cree', 'id', 'nom', 'type', 'vu']); const lo = L.find(x => x.type === 'code'), moiT = L.find(x => x.actuel);
  const z = new Navigateur(); z.pot.set('__Host-n40', lo.id); assert.equal(await z.api.moi(), null, 'l’identifiant ne connecte pas'); await code(w.api.retirerAppareil(lo.id), 'introuvable'); await code(w.api.retirerAppareil('%'.repeat(22)), 'introuvable'); await code(t.api.retirerAppareil('x'), 'introuvable'); assert.ok(await o.api.moi());
  await code(o.api.supprimerCompte(), 'google_requis'); await code(o.api.retirerAppareil(moiT.id), 'google_requis'); await code(o.api.deconnecter(true), 'google_requis'); await code(o.api.voirAppareil('BCDF-7K3M'), 'google_requis'); await code(o.api.confirmerAppareil('BCDF-7K3M', true), 'google_requis'); assert.ok(await t.api.moi()); assert.equal((await o.api.renommer('Bureau')).session, 'code');
  await t.api.retirerAppareil(lo.id); assert.equal(await o.api.moi(), null); const o2 = await relier(t); await o2.api.retirerAppareil((await o2.api.appareils()).find(x => x.actuel).id); assert.equal(o2.pot.get('__Host-n40') || '', ''); assert.equal((await t.api.appareils()).length, 2); const o3 = await relier(t); await t.api.deconnecter(true); assert.equal(await o3.api.moi(), null);
  const m = await w.api.moi(); assert.match(m.photo, /^\/api\/moi\/photo\?v=\w+$/); const i = await w.f(BASE + m.photo); assert.equal(i.status, 200); assert.equal(i.headers.get('Content-Type'), 'image/png'); assert.match(i.headers.get('Cache-Control'), /private/); assert.equal((await i.arrayBuffer()).byteLength > 40, true); assert.equal((await new Navigateur().f(BASE + m.photo)).status, 401);
  const B = base(); B.exec('PRAGMA busy_timeout = 3000'); for (const u of ['http://169.254.169.254/x', 'https://mal.exemple/a.png', 'https://googleusercontent.com.mal.exemple/a', 'https://malgoogleusercontent.com/a', 'https://a@lh3.googleusercontent.com/a', `http://127.0.0.1:${PORT}/api/moi`]) { B.prepare('UPDATE users SET photo = ? WHERE id = ?').run(u, m.id); assert.equal((await w.brut('GET', 'moi/photo')).status, 404, u); } B.close();
});
it('direct : refus et annulation pendant l’attente', async () => {
  const { a, b, defi } = await pretes(), A = assis(a, defi.id); await A.jusqua(s => s.e?.phase === 'invitation'); await b.api.refuser(defi.code); await A.jusqua(s => s.fin); assert.deepEqual([A.fin, A.e.statut], ['close', 'refuse']);
  const d = (await a.api.creerDefi({ mode: 'direct', nb: 10 })).defi; await b.api.accepter(d.code); const B = assis(b, d.id); await B.jusqua(s => s.e?.phase === 'salle'); await a.api.annuler(d.id); await B.jusqua(s => s.fin); assert.deepEqual([B.fin, B.e.statut], ['close', 'annule']);
});
it('suppression du compte : plus aucune trace, l’adversaire garde son résultat', async () => {
  const [a, b] = await duo(), nomB = b.nom, id = (await b.api.moi()).id; await b.api.envoyerProgression({ q: { 'L1.a': [1, 1, 1, 1, 5] } }); const d = (await a.api.creerDefi({ mode: 'differe', nb: 10 })).defi, e = (await b.api.creerDefi({ mode: 'direct', nb: 10 })).defi; await b.api.accepter(d.code); await b.api.question(d.id); await b.api.repondre(d.id, 0, [0]);
  await b.api.supprimerCompte(); assert.equal(await b.api.moi(), null); const v = await a.api.defi(d.id); assert.deepEqual([v.statut, v.issue, v.motif, v.adversaire.pseudo], ['termine', 'gagne', 'abandon', 'Compte supprimé']); assert.equal((await a.api.detail(d.id))[0].autre, null); await code(a.api.invitation(e.code), 'introuvable');
  const B = base(), R = JSON.stringify(['users', 'sessions', 'progressions', 'defis', 'liaisons'].map(t => B.prepare('SELECT * FROM ' + t).all())); B.close(); assert.ok(!R.includes(id) && !R.includes('g-' + nomB), 'aucune ligne ne porte encore ce compte');
  await b.connexion(nomB); assert.notEqual((await b.api.moi()).id, id); assert.equal((await b.api.lireProgression()).etat, null); assert.equal((await b.api.defis()).length, 0);
});
it('limites de débit', async () => { const n = await joueur('Presse'); let r; for (let i = 0; i < 40; i++) { r = await n.brut('POST', 'progression', { etat: { rec: { faute: i } } }); if (r.status === 429) break; } assert.equal(r.status, 429); assert.equal(r.headers.get('Retry-After'), '60'); });
it('base : ni jeton en clair, ni nom', async () => {
  const n = await joueur('Zoe'), jeton = n.pot.get('__Host-n40'), B = base(), u = B.prepare('SELECT * FROM users WHERE google_sub = ?').get('g-' + n.nom), T = JSON.stringify([B.prepare('SELECT * FROM users').all(), B.prepare('SELECT * FROM sessions').all()]); B.close(); assert.deepEqual(Object.keys(u), ['id', 'google_sub', 'pseudo', 'cree', 'photo']); assert.ok(!T.includes(jeton)); assert.doesNotMatch(T, / NOM|@/);
});
it('temps qui passe : invitation, partie et session périmées, ménage du jour', async () => {
  const [a, b] = await duo(), c = await joueur('Vieux'), mk = async m => (await a.api.creerDefi({ mode: m, nb: 10 })).defi, d1 = await mk('differe'), d2 = await mk('differe'), d3 = await mk('differe'), B = base(), H = 36e5, t = Date.now(); await b.api.accepter(d3.code);
  B.prepare('UPDATE defis SET expire = ? WHERE id = ?').run(t - 1000, d1.id); B.prepare('UPDATE defis SET expire = ? WHERE id = ?').run(t - 8 * 24 * H, d2.id); assert.equal((await b.api.invitation(d1.code)).statut, 'expire'); await code(b.api.accepter(d1.code), 'invitation_expiree'); await code(new Navigateur().api.refuser(d1.code), 'invitation_expiree');
  B.prepare('UPDATE sessions SET expire = ? WHERE user_id = ?').run(t - 1, (await c.api.moi()).id); assert.equal(await c.api.moi(), null, 'session périmée');
  B.prepare(`UPDATE defis SET statut = 'refuse', cree = ? WHERE id = ?`).run(t - 16 * 24 * H, d1.id); await fetch(`${BASE}/__scheduled?cron=17+3+*+*+*`); await dodo(500); assert.equal(B.prepare('SELECT COUNT(*) n FROM defis WHERE id IN (?, ?)').get(d1.id, d2.id).n, 0); assert.equal(B.prepare('SELECT COUNT(*) n FROM sessions WHERE expire < ?').get(t).n, 0); assert.equal((await a.api.defi(d3.id)).statut, 'accepte', 'une partie en cours n’est pas touchée'); B.close();
});
});
