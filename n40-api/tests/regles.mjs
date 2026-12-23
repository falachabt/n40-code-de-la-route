// Règles pures : horloges, abandons, délais, fusion. L'heure est simulée.
import { build } from 'esbuild'; import { mkdtempSync, existsSync } from 'node:fs'; import { tmpdir } from 'node:os'; import assert from 'node:assert/strict'; import { test } from 'node:test'; import { fileURLToPath } from 'node:url';
const racine = fileURLToPath(new URL('..', import.meta.url)), d = mkdtempSync(tmpdir() + '/n40-');
await build({ stdin: { contents: `export * as J from './src/jeu.ts'; export * as B from './src/banque.ts'; export * as P from './src/progression.ts'; export { lirePseudo } from './src/compte.ts'`, resolveDir: racine, loader: 'ts' }, bundle: true, format: 'esm', outfile: d + '/t.mjs', logLevel: 'error' });
const { J, B, P, lirePseudo } = await import(d + '/t.mjs');
const T = 1e12, D = (p, n) => J.lecture(p.questions[n]) + J.LIMITE, partie = (mode, nb = 10) => ({ id: 'x', mode, statut: 'accepte', questions: B.tirer('mixte', nb), j: { a: J.joueur('A', 'Awa'), b: J.joueur('B', 'Ben') }, phase: 'salle', n: 0, fin: null, expire: T + 7 * 864e5, gagnant: null, motif: null, ecrit: false });
const lance = p => { J.arrive(p, 'a', T); J.arrive(p, 'b', T); J.pret(p, 'a', T); assert.equal(p.phase, 'salle', 'un seul prêt ne suffit pas'); J.pret(p, 'b', T); assert.equal(p.phase, 'decompte'); J.avancer(p, T + 3000); assert.equal(p.phase, 'question'); return T + 3000; };

test('tirage : bon nombre, sans doublon, toujours une bonne réponse, thèmes respectés', () => {
  for (const th of B.THEMES) for (const nb of th === 'mixte' ? [10, 20, 40] : [10, 20]) for (let i = 0; i < 20; i++) {
    const Q = B.tirer(th, nb); assert.equal(Q.length, nb); assert.equal(new Set(Q.map(q => q.id)).size, nb); for (const q of Q) { assert.ok(q.ok.length && q.ok.every(k => q.a[k])); if (th !== 'mixte') assert.ok(q.le[0] === th); }
  }
  const pos = [0, 0, 0, 0]; for (let i = 0; i < 100; i++) for (const q of B.tirer('L', 20)) if (q.ok.length === 1 && q.a.length === 4) pos[q.ok[0]]++; const s = pos.reduce((a, b) => a + b); assert.ok(Math.min(...pos) / s > .12, 'la bonne réponse change de place : ' + pos);
});
test('question servie : ni bonne réponse, ni identifiant, ni explication, ni ordre de passage', () => {
  for (let i = 0; i < 60; i++) for (const q of B.tirer('L', 20)) { const s = B.publique(q); assert.deepEqual(Object.keys(s).sort(), ['a', 'multi', 'q', 'v']); if (typeof s.v === 'object') assert.ok(!('ordre' in s.v)); }
});
test('direct : égalité de traitement et secret pendant la question', () => {
  const p = partie('direct'), t = lance(p); J.repondreDirect(p, 'a', 0, p.questions[0].ok, t + 100);
  const v = J.vue(p, 'b', t + 200); assert.equal(v.autre.repondu, true); assert.equal(v.autre.choix, null); assert.equal(v.autre.juste, null); assert.equal(v.autre.score, 0, 'le score ne trahit pas'); assert.equal(v.correction, null);
  assert.equal(J.vue(p, 'a', t + 200).moi.juste, null); J.repondreDirect(p, 'a', 0, [], t + 300); assert.deepEqual(p.j.a.rep[0].c, p.questions[0].ok, 'on ne change pas de réponse');
  const f = t + D(p, 0); assert.equal(v.lecture_ms, J.lecture(p.questions[0]) - 200); assert.equal(v.restant_ms - v.lecture_ms, 20_000); assert.equal(J.vue(p, 'b', f - 5000).lecture_ms, 0); assert.equal(J.vue(p, 'b', f - 5000).restant_ms, 5000);
  J.avancer(p, f + 500); assert.equal(p.phase, 'question', 'marge réseau'); J.avancer(p, f + 1000); assert.equal(p.phase, 'correction'); const w = J.vue(p, 'b', f + 1000); assert.equal(w.autre.score, 1); assert.equal(w.moi.juste, false); assert.ok(w.correction.x);
  assert.equal(J.repondreDirect(p, 'b', 0, p.questions[0].ok, f + 1100), 'mauvaise_question'); assert.equal(J.repondreDirect(p, 'b', 1, [0], f + 1100), 'mauvaise_question');
});
test('direct : partie entière sans personne pour répondre, puis scores', () => {
  const p = partie('direct'); let t = lance(p); for (let g = 0; p.phase !== 'fin' && g < 100; g++) { t = p.fin; if (p.phase === 'question' && p.n < 3) { J.repondreDirect(p, 'b', p.n, p.questions[p.n].ok, t - 5000); } J.avancer(p, t); }
  assert.equal(p.gagnant, 'b'); assert.equal(J.score(p.j.b), 3); assert.equal(p.motif, 'score'); assert.equal(J.vue(p, 'a', t).issue, 'perdu');
});
test('direct : coupure, retour à temps, abandon, double absence', () => {
  let p = partie('direct'), t = lance(p); J.part(p, 'b', t + 1000); assert.equal(J.vue(p, 'a', t + 2000).retour_avant_ms, 44_000); J.avancer(p, t + 21_000); J.arrive(p, 'b', t + 40_000); assert.notEqual(p.phase, 'fin'); assert.equal(p.j.b.absent, null);
  p = partie('direct'); t = lance(p); J.part(p, 'b', t); while (p.phase !== 'fin') J.avancer(p, J.reveil(p)); assert.equal(p.gagnant, 'a'); assert.equal(p.motif, 'abandon');
  p = partie('direct'); t = lance(p); J.part(p, 'b', t); J.part(p, 'a', t + 20_000); J.avancer(p, t + 46_000); assert.notEqual(p.phase, 'fin'); J.avancer(p, t + 65_000); assert.equal(p.gagnant, 'aucun');
  p = partie('direct'); J.arrive(p, 'a', T); J.pret(p, 'a', T); J.part(p, 'a', T + 1); J.arrive(p, 'b', T + 2); J.pret(p, 'b', T + 3); assert.equal(p.phase, 'salle', 'prêt puis parti : ne compte plus');
});
test('direct : un réveil très en retard ne boucle pas', () => { const p = partie('direct', 40); lance(p); J.avancer(p, T + 36e5); assert.ok(['question', 'correction', 'fin'].includes(p.phase)); });
test('différé : horloge du serveur, retard, relecture, fin quand les deux ont fini', () => {
  const p = partie('differe'); let s = J.servir(p, 'a', T); assert.equal(s.n, 0); assert.equal(J.servir(p, 'a', T + 5000).restant_ms, D(p, 0) - 5000, 'recharger ne relance pas le temps');
  assert.equal(J.repondre(p, 'a', 1, [0], T + 5000), 'mauvaise_question'); let r = J.repondre(p, 'a', 0, p.questions[0].ok, T + 5000); assert.equal(r.juste, true); assert.equal(J.repondre(p, 'a', 0, [], T + 6000).juste, true, 'relecture identique');
  assert.equal(J.repondre(p, 'a', 1, p.questions[1].ok, T + 6000), 'mauvaise_question', 'pas de réponse sans avoir reçu la question');
  J.servir(p, 'a', T + 7000); r = J.repondre(p, 'a', 1, p.questions[1].ok, T + 7000 + D(p, 1) + 1500); assert.equal(r.hors_delai, true); assert.equal(r.juste, false);
  J.servir(p, 'a', T + 1e5); s = J.servir(p, 'a', T + 2e5); assert.deepEqual(s.manquees, [2]); assert.equal(s.n, 3);
  for (let i = 3; i < 10; i++) { J.servir(p, 'a', T + 2e5); J.repondre(p, 'a', i, p.questions[i].ok, T + 2e5); } assert.equal(p.phase, 'salle'); assert.equal(J.servir(p, 'a', T + 1e5).fini, true);
  for (let i = 0; i < 10; i++) { J.servir(p, 'b', T + 2e5); J.repondre(p, 'b', i, [], T + 2e5); } assert.equal(p.gagnant, 'a'); assert.equal(J.score(p.j.a), 8);
});
test('différé : délai dépassé', () => {
  let p = partie('differe'); for (let i = 0; i < 10; i++) { J.servir(p, 'b', T); J.repondre(p, 'b', i, [], T); } J.avancer(p, p.expire); assert.equal(p.gagnant, 'b'); assert.equal(p.motif, 'delai'); assert.equal(p.statut, 'termine');
  p = partie('differe'); J.avancer(p, p.expire); assert.equal(p.gagnant, 'aucun'); assert.equal(p.statut, 'expire');
});
test('temps de lecture : suit la longueur, et aucune question de la banque n’est coupée', () => { assert.ok(J.lecture({ q: 'x'.repeat(200), a: ['Oui', 'Non'], ok: [0] }) > J.lecture({ q: 'x'.repeat(50), a: ['Oui', 'Non'], ok: [0] })); for (const th of B.THEMES) for (let i = 0; i < 30; i++) for (const q of B.tirer(th, 10)) { const l = J.lecture(q); assert.ok(l > 2000 && l < 35_000, q.q); } });
test('choix malformés refusés', () => { const q = B.tirer('C', 10)[0]; for (const c of [null, 'x', [9], [-1], [0.5], ['0'], [0, 0], [0, 1, 2, 3, 4, 5, 6], { length: 1 }]) assert.equal(J.lireChoix(c, q), null); });
test('pseudos', () => { for (const x of ['Awa', 'Jean-Paul', "N'Golo", 'Élodie B.', '李雷', 'Awa  B']) lirePseudo(x); for (const x of ['', 'a', '<b>x</b>', 'x'.repeat(21), '@tous', 'a\u202eb', null, {}, 'http://x']) assert.throws(() => lirePseudo(x), undefined, String(x)); });

/* Fusion : comparée à celle du site quand il est à côté */
const al = n => Math.floor(Math.random() * n), auSort = () => { const e = P.vide(); e.raz = Math.random() < .1 ? al(3) : 0; for (let i = 0; i < 25; i++) { e.q['L1.' + al(30)] = [al(9), al(9), al(6), al(1e6), al(1000)]; e.lecons['C' + al(9)] = al(1000); e.peages['L' + al(5)] = al(100); e.rec['faute' + al(3)] = al(50); e.badges['b' + al(9)] = al(1000); (e.jours['2026-12-' + String(10 + al(20))] ??= {})['app' + al(3)] = al(40); e.jour['2026-12-' + String(10 + al(20))] = { score: al(10), n: 10, ts: al(1e6) }; e.sess.push({ id: 's' + al(60), t: al(1e6), ok: al(9) }); } e.sess = [...new Map(e.sess.map(s => [s.id, s])).values()]; e.reg = { ts: al(1e6), son: false, but: 20, examen: '' }; return e; };
const site = [process.env.ETAT_SITE ?? '', new URL('../../n40/js/etat.js', import.meta.url).pathname].find(f => f && existsSync(f));
test('fusion identique à celle du site', { skip: !site }, async () => { const { fusion } = await import(site); for (let i = 0; i < 400; i++) { const a = auSort(), b = auSort(); assert.deepEqual(P.fusion(P.nettoyer(a, Date.now()), P.nettoyer(b, Date.now())), JSON.parse(JSON.stringify(fusion(a, b)))); } });
test('fusion : rien ne se perd, et refaire ne change rien', () => { for (let i = 0; i < 200; i++) { const a = auSort(), b = auSort(); a.raz = b.raz = 0; const r = P.fusion(a, b); for (const k of [...Object.keys(a.q), ...Object.keys(b.q)]) assert.ok(r.q[k][4] >= Math.max(a.q[k]?.[4] ?? 0, b.q[k]?.[4] ?? 0)); assert.deepEqual(P.fusion(r, a), r); assert.deepEqual(P.fusion(r, b), r); } });
test('état piégé : nettoyé', () => {
  const e = P.nettoyer(JSON.parse('{"__proto__":{"x":1},"constructor":{"y":1},"q":{"__proto__":[1,1,1,1,1],"ok1":[1,1,1,1,1],"<b>":[1,1,1,1,1],"court":[1]},"jours":{"pas-un-jour":{"a":1},"2026-12-01":{"a":"x","b":3}},"sess":[{"id":"a","t":1},null,7,{"id":{}}],"raz":1e300,"lecons":[1],"reg":"x","plus":{"garde":1}}'), T);
  assert.deepEqual(Object.keys(e.q), ['ok1']); assert.deepEqual(e.jours, { '2026-12-01': { b: 3 } }); assert.equal(e.sess.length, 1); assert.ok(e.raz <= T + 864e5); assert.deepEqual(e.plus, { garde: 1 }); assert.equal({}.x, undefined); assert.ok(!Object.hasOwn(e, 'constructor'));
});
