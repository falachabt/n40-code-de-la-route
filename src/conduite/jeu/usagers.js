// Les autres usagers d'une situation : vélo, bus, camion, moto, tracteur, agent, travaux, contresens… S'ajoute à la mise en scène.
import { T } from './fichiers.js';
import { mat } from './monde.js';
import { borne, ecart } from './reseau.js';
import { hauteur } from './relief.js';
import { boiteV } from './voiture.js';
import { h } from './ecrans.js';
import { Vehicule } from './vehicules.js';
import { Passant } from './personnes.js';
import { Mise } from './mise.js';
const pt = (f, s, lat) => { const p = f.a(borne(s, 0, f.L)); return { x: p.x + Math.cos(p.a) * lat, z: p.z - Math.sin(p.a) * lat, a: p.a }; };
const VERS = { poubelle: 'camion', voiture: null }, VOIT = ['citadine', 'berline', 'suv', 'break_'], LOURDS = ['bus', 'camion'];
const texte = J => JSON.stringify([J.evenements, J.depart]);
Object.assign(Mise.prototype, {
  /* avant le départ : ce qui ne circule pas d'habitude (tracteur, agent, ouvrier) */
  async charger(S) {
    const T_ = this.J.T, t = texte(S), v = [], g = []; if (/"tracteur"/.test(t)) v.push(['tracteur', 'vert']); if (/"agent"/.test(t)) g.push('agent'); if (/"travaux"|"poubelle"|"croix"/.test(t)) g.push('ouvrier');
    for (const [n, c] of v) if (!T_.ia.some(o => o.v.genre === n)) { const q = await Vehicule.creer(n, c); q.g.visible = false; T_.scene.add(q.g); T_.ia.push({ v: q, i: T_.ia.length, libre: true, reserve: 1, seg: null, s: 0, vit: 0, L: q.L, l: q.l, vmax: 8, o: {} }); }
    for (const n of g) if (!T_.gens.some(o => o.p.nom === n)) { const p = await Passant.creer(n); p.g.visible = false; T_.scene.add(p.g); T_.gens.push({ p, i: T_.gens.length, libre: true, reserve: 1, ph: 0 }); }
  },
  genres(g) { return g in VERS ? VERS[g] ? [VERS[g]] : VOIT : [g]; },
  /* celui dont parle la situation : on mesure quand il est dépassé, et de combien on l'a frôlé */
  sujetDe(g, o) { if (!o) return o; this.suj = { g, o, a0: null, dep: false, ecart: null }; return o; },
  suivreSujet() {
    const S = this.suj; if (!S || S.o.libre) return; const V = this.J.V, o = S.o, dx = V.x - o.x, dz = V.z - o.z, s = Math.sin(o.a), c = Math.cos(o.a), av = -(s * dx + c * dz), la = Math.abs(c * dx - s * dz), m = (V.L + o.L) / 2;
    if (Math.abs(av) < m + .4 && Math.cos(V.a - o.a) > .5) S.ecart = Math.min(S.ecart ?? 9, la - (V.l + o.l) / 2); if (av < -m) S.derriere = 1; if (S.derriere && !S.dep && av > m + 1.5 && la < 12) S.dep = true;
  },
  /* une personne posée, qui garde un geste */
  poste(nom, x, z, a, geste = 'debout') { const g = this.J.T.gens.find(q => q.p.nom === nom && !q.scene); if (!g) return; this.pris.push(g); const q = { geste, a }; Object.assign(g, { libre: false, mode: 'pose', pp: null, x, z }); g.p.g.visible = true; let t = 0; g.scene = dt => { t += dt; g.p.geste(q.geste, q.geste === 'debout' ? t * .2 : t * .5); g.p.g.position.set(x, hauteur(x, z), z); g.p.g.rotation.y = q.a; g.p.niveau(Math.hypot(this.J.V.x - x, this.J.V.z - z)); }; g.scene(0); return q; },
  /* une matière qui brille un peu : feux de chantier, croix, panneaux */
  vif(c) { return mat({ side: T.DoubleSide }, `out vec3 vM; void main(){ vec4 q=modelMatrix*vec4(position,1.); vM=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`, `uniform vec3 uCo; in vec3 vM; void main(){ sortie=vec4(ton(brume(uCo,length(vM-cameraPosition)*.4)),1.); }`, { uCo: { value: new T.Vector3(...c) } }); },
  bloc(l, ht, p, c, x, y, z, vif) { const g = new T.BoxGeometry(l, ht, p), m = new T.Mesh(g, vif ? this.vif(c) : this.uni(c)); m.position.set(x, y, z); return m; },
  poserGroupe(x, z, a) { const G = new T.Group(); G.position.set(x, hauteur(x, z), z); G.rotation.y = a; this.J.M.scene.add(G); this.meubles.push(G); return G; },
  // ------------------------------------------------ véhicules
  usager(v) {
    const J = this.J, V = J.V, g = v.genre, k = v.fait ?? 'arretee', f = v.voie && this.voie(v.voie); if (v.voie && !f) return;
    if (J.pos?.zone === 'ar' && k === 'double') return this.motoAR(v);
    if (k === 'part') { const o = this.suj?.o; if (o) o.part = 1; return o; }
    if (v.devant && v.kmh < 0) return this.enFace(v);
    if (!f) return; const o = this.auto(this.genres(g)); if (!o) return; this.sujetDe(g, o); const s = v.s ?? 0;
    if (k === 'roule') { const vit = (v.kmh ?? 40) / 3.6, l0 = g === 'velo' ? .95 : 0; let lat = l0, ph = 0; return this.entrer(o, f, s, l0, vit, (o, dt) => { ph += dt; const r = f.L - 14 - o.s; o.vit = vit; o.freine = false; lat = l0 * borne(r / 12) + (g === 'velo' ? Math.sin(ph * .9) * .06 : 0); this.suivre(o, dt, lat); if (r < 0) { o.scene = null; o.vmax = Math.max(vit, 4); } }); }
    if (k === 'recule') { const lat = .2; return this.entrer(o, f, s, lat, 0, (o, dt) => { const d = o.s - o.L / 2 - (J.pos?.seg === f ? J.pos.s + V.L / 2 : -99); o.recul = d > 8; o.vit = o.recul ? -1.1 : 0; o.cg = 'W'; o.freine = !o.recul; this.suivre(o, dt, lat); }); }
    // à l'arrêt : le bus à son arrêt, le camion-poubelle en double file
    const bus = LOURDS.includes(o.v.genre); let lat = bus ? .75 : .55, t = 0; this.entrer(o, f, s, lat, 0, (o, dt) => {
      if (!o.part) { o.vit = 0; o.cg = g === 'bus' ? null : 'W'; o.freine = g === 'bus'; return this.suivre(o, dt, lat); }
      t += dt; o.cg = 'G'; o.freine = false; const dx = V.x - o.x, dz = V.z - o.z, av = -(Math.sin(o.a) * dx + Math.cos(o.a) * dz), cote = av > -(o.L + V.L) / 2 - 1.5 && av < (o.L + V.L) / 2 + 4; if (t > 1.8 && !cote || o.vit > 1) { o.vit = Math.min(7.5, o.vit + 1.1 * dt); lat = Math.max(0, lat - .4 * dt); } this.suivre(o, dt, lat); if (o.s > f.L - 22) { o.scene = null; o.part = 0; o.cg = null; } }); o.part = 0;
    if (g === 'poubelle') { const p = pt(f, s - o.L / 2 - 1.6, 2.2); this.poste('ouvrier', p.x, p.z, p.a, 'debout'); } return o;
  },
  /* un camion arrive en face, sur une route étroite : il se serre, s'arrête si on avance, passe si on s'arrête */
  enFace(v) {
    const J = this.J, V = J.V, q = this.devant(v.devant + 40); if (!q || !q[0].voie) return; const f = J.res.voies[q[0].id.replace(/[+-]$/, m => m === '+' ? '-' : '+')]; if (!f) return; const p = q[0].a(q[1]), w = f.pres(p.x, p.z), o = this.auto(this.genres(v.genre)); if (!o) return; this.sujetDe(v.genre, o); const vit = -v.kmh / 3.6; let t = 0;
    return this.entrer(o, f, w.s, -.35, vit, (o, dt) => { const dx = V.x - o.x, dz = V.z - o.z, av = -(Math.sin(o.a) * dx + Math.cos(o.a) * dz) - (o.L + V.L) / 2, stop = av > -1 && av < 16 && V.arret < .25; o.vit = borne((stop ? 0 : vit) - o.vit, -5 * dt, 1.4 * dt) + o.vit; o.freine = stop; this.suivre(o, dt, -.35 * borne((f.L - o.s) / 20)); t += dt; if (av < -30 || o.s > f.L - 12) { o.scene = null; } });
  },
  /* sur l'autoroute, hors des files : u avance le long de l'anneau, r est le rayon */
  surAnneau(o, dt, u, r, sens = 1, da = 0) { const th = -u; o.x = r * Math.cos(th); o.z = -r * Math.sin(th); o.a = (sens > 0 ? th + Math.PI : th) + da; o.o ??= {}; Object.assign(o.o, { x: o.x, z: o.z, a: o.a }); },
  motoAR(v) {
    const J = this.J, V = J.V, o = this.auto(['moto']); if (!o) return; const file = !!v.kmh, r1 = file ? 634.05 : 635.6; let u = J.T.ur(V.x, V.z) - (file ? 45 : 30) / 634, r = r1, vit = Math.max(8, Math.abs(V.v)); this.entrer(o, J.res.voies['K+'], 1, 0, vit, (o, dt) => {
      const e = ecart(u - J.T.ur(V.x, V.z)) * 634, cible = file ? v.kmh / 3.6 : Math.abs(V.v) + (e > -14 && e < -3 && J.t - o.t0 < 5 ? .6 : 5); vit += borne(cible - vit, -4 * dt, 4 * dt); if (!file && e > 25) r += borne(632.25 - r, -.8 * dt, .8 * dt); o.vit = vit; u += vit / r * dt; o.cg = null; o.s = 1; this.surAnneau(o, dt, u, r); if (e > 260) { o.scene = null; o.libre = true; o.v.g.visible = false; } }); o.t0 = J.t; o.scene(o, 0); return this.sujetDe('moto', o);
  },
  /* une voiture entre à droite, depuis la voie d'insertion */
  insere(d) {
    const J = this.J, V = J.V, L = J.T.ar.filter(q => !q.opp), o = L.find(q => q.libre) ?? L[0]; if (!o) return; let r = 628.9, t = 0; Object.assign(o, { libre: false, opp: false, u: J.T.ur(V.x, V.z) + d / 634, r, file: 'D', vit: 21, cible: 26, tch: 99, courtois: 0, coup: dt => { t += dt; o.cg = 'G'; if (t > 3.2) r = Math.min(632.25, r + 1.15 * dt); o.r = r; o.vit = Math.min(25, o.vit + .8 * dt); o.tch = 9; if (r >= 632.2) { o.coup = null; o.cg = null; o.tch = 12; } } }); o.v.g.visible = true; this.fixesAr.push(o); return o;
  },
  contresens() {
    const J = this.J, V = J.V, o = this.auto(VOIT); if (!o) return; let u = J.T.ur(V.x, V.z) + 640 / 634; const v = 27; this.entrer(o, J.res.voies['K+'], 1, 0, v, (o, dt) => { u -= v / 635.75 * dt; o.vit = v; o.s = 1; o.pleins = 1; this.surAnneau(o, dt, u, 635.75, -1); if (ecart(u - J.T.ur(V.x, V.z)) * 634 < -200) { o.scene = null; o.pleins = 0; o.libre = true; o.v.g.visible = false; } }); o.scene(o, 0);
  },
  /* croix rouge au-dessus de la voie : deux portiques, puis la voie fermée par un fourgon et des cônes */
  croix(cote) {
    const J = this.J, V = J.V, u0 = J.T.ur(V.x, V.z), ici = (d, r) => { const th = -(u0 + d / 634); return [r * Math.cos(th), -r * Math.sin(th), th + Math.PI]; }, rouge = [2.6, .05, .03], vert = [.05, 1.6, .35], noir = [.10, .11, .12];
    for (const d of [190, 380]) { const [x, z, a] = ici(d, 634), G = this.poserGroupe(x, z, a), b = (l, ht, p, c, X, Y, Z, vf) => { const m = this.bloc(l, ht, p, c, X, Y, Z, vf); G.add(m); return m; }; b(.28, 6.4, .28, [.62, .65, .68], 6.6, 3.2, 0); b(.28, 6.4, .28, [.62, .65, .68], -4.6, 3.2, 0); b(11.6, .35, .35, [.62, .65, .68], 1, 6.35, 0);
      for (const [X, c] of [[1.75, cote === 'D' ? 'X' : 'V'], [-1.75, cote === 'D' ? 'V' : 'X']]) { b(1.7, 1.7, .12, noir, X, 5.45, .1); if (c === 'X') for (const s of [1, -1]) b(1.75, .24, .05, rouge, X, 5.45, .2, 1).rotation.z = s * Math.PI / 4; else { b(.22, 1.0, .05, vert, X, 5.60, .2, 1); for (const s of [1, -1]) { const m = b(.22, .72, .05, vert, X + s * .22, 5.12, .2, 1); m.rotation.z = -s * Math.PI / 4; } } } }
    const r = cote === 'D' ? 632.25 : 635.75; for (let i = 0; i < 9; i++) { const [x, z, a] = ici(520 + i * 7, r + 1.7 - i * .42 * (cote === 'D' ? 1 : -1)), G = this.poserGroupe(x, z, a); this.cone(G); }
    const L = J.T.ar.filter(q => !q.opp), o = L.find(q => q.libre && q.v.genre === 'fourgon') ?? L.find(q => q.libre) ?? L[0]; if (o) { Object.assign(o, { libre: false, opp: false, u: u0 + 600 / 634, r, file: cote, vit: 0, cible: 0, tch: 99, courtois: 0, coup: () => { o.vit = 0; o.cible = 0; o.r = r; o.tch = 99; o.cg = 'W'; } }); o.v.g.visible = true; this.fixesAr.push(o); }
  },
  cone(G, x = 0, z = 0) { const c = new T.Mesh(new T.ConeGeometry(.17, .72, 14), this.uni([.93, .30, .06])); c.position.set(x, .40, z); const b = new T.Mesh(new T.CylinderGeometry(.105, .135, .16, 14), this.uni([.95, .95, .93])); b.position.set(x, .42, z); G.add(c, b, this.bloc(.42, .05, .42, [.12, .12, .13], x, .025, z)); },
  // ------------------------------------------------ carrefour et chantier
  /* L'agent remplace les feux. geste 'stop' : de face, on s'arrête. 'passe' : de profil, on passe. Les feux, eux, disent le contraire. */
  agent(v) {
    const J = this.J, n = J.res.plan.noeuds[v.noeud], ax = J.pos?.seg?.e?.[0] ?? 'A'; if (!n) return; const passe = v.geste === 'passe'; J.res.axe = { n: v.noeud, ax, f: passe ? 2 : 0, autre: passe ? 0 : 2, lampe: passe ? 0 : 2, agent: 1 };
    const a = Math.atan2(J.V.x - n.x, J.V.z - n.z); if (!this.ag) this.ag = this.poste('agent', n.x, n.z, 0, 'stop'); if (!this.ag) return; const p0 = Math.round(a / (Math.PI / 2)) * Math.PI / 2; this.ag.a = passe ? p0 + Math.PI / 2 : p0; this.ag.geste = passe ? 'signe' : 'stop';
  },
  /* feu qui passe du vert au jaune, puis au rouge, sur l'axe du joueur */
  feuAxe(v) { const J = this.J, ax = J.pos?.seg?.e?.[0] ?? 'A'; J.res.axe = { n: v.noeud, ax, f: v.etat === 'vert' ? 2 : 1, autre: 0 }; if (v.etat === 'jaune') { let t = 0; this.vifs.push(dt => { const A = J.res.axe; if (!A || A.n !== v.noeud) return; t += dt; if (t > 3) A.f = 0; if (t > 4.5) A.autre = 2; if (t > 13) { A.f = 2; A.autre = 0; } }); } },
  /* alternat : ma voie est barrée, un feu de chantier dit quand passer par celle d'en face */
  travaux(v) {
    const J = this.J, f = this.voie(v.voie); if (!f) return; const inv = J.res.voies[v.voie.replace(/[+-]$/, m => m === '+' ? '-' : '+')], s0 = v.s, s1 = Math.min(f.L - 30, s0 + 26), rouge = [2.6, .05, .03], vert = [.05, 1.7, .4], W = this.chantier = { f, s0, s1, t: 0, ouvert: false };
    const la = (s, lat, dz = 0) => { const p = pt(f, s, lat), G = this.poserGroupe(p.x, p.z, p.a + dz); return G; };
    for (const s of [s0, s1]) { const G = la(s, .75); for (let i = 0; i < 6; i++) G.add(this.bloc(.36, .22, .05, i % 2 ? [.93, .93, .92] : [.82, .08, .06], -.9 + i * .36, .95, 0), this.bloc(.36, .16, .05, i % 2 ? [.82, .08, .06] : [.93, .93, .92], -.9 + i * .36, .55, 0)); for (const x of [-.95, .95]) G.add(this.bloc(.07, 1.1, .07, [.55, .57, .6], x, .55, 0), this.bloc(.10, .05, .7, [.2, .2, .22], x, .03, 0)); this.boites.push({ q: boiteV(G.position.x, G.position.z, G.rotation.y, .5, 2.1) }); }
    for (let s = s0 - 12; s <= s1 + 1; s += 3.2) { const k = borne((s - s0 + 12) / 12); this.cone(la(s, 1.7 - 2.45 * k)); }
    { const G = la((s0 + s1) / 2, .75); G.add(this.bloc(1.6, .5, 5, [.42, .33, .24], 0, .2, 3), this.bloc(1.3, .12, 2.4, [.07, .06, .06], 0, .06, -4)); const p = pt(f, (s0 + s1) / 2 + 1, .8); this.poste('ouvrier', p.x, p.z, p.a + 1.9, 'debout'); }
    const G = la(s0 - 7, 2.3); G.add(this.bloc(.10, 2.3, .10, [.92, .72, .08], 0, 1.15, 0), this.bloc(.34, .95, .24, [.92, .72, .08], 0, 2.35, 0), this.bloc(.5, .3, .5, [.25, .25, .27], 0, .15, 0)); const R = this.bloc(.20, .20, .04, rouge, 0, 2.62, .14, 1), Ve = this.bloc(.20, .20, .04, [.01, .04, .02], 0, 2.08, .14, 1); G.add(R, Ve); W.sFeu = s0 - 15;
    if (inv) { const w = pt(f, s1, 0), q = inv.pres(w.x, w.z); inv.halte = { s: q.s - 17, ferme: () => W.ouvert || W.mien }; } J.T.evite = J.res.evite = f; this.J.G.travaux = 1; const met = (m, c) => m.material.uniforms.uCo.value.set(...c); let sA = J.pos?.seg === f ? J.pos.s : 0;
    this.vifs.push(dt => { const o = J.pos, ici = o?.seg === f ? o.s + J.V.L / 2 : null; if (ici !== null) { if (!W.ouvert && ici > s0 - 32 && J.V.arret > 0) W.t += dt; if (!W.ouvert && W.t > 5.5 && !(inv && J.T.ia.some(q => !q.libre && q.seg === inv && q.s > inv.halte.s - 1 && q.s < inv.halte.s + 60))) { W.ouvert = true; met(R, [.08, .01, .01]); met(Ve, vert); } if (sA < W.sFeu && ici >= W.sFeu && !W.ouvert) J.G.faute('rouge', { t: 'Feu de chantier au rouge', r: 'Quelqu’un peut arriver en face. Ce rouge vaut comme un autre.' }); sA = ici; W.mien = ici > W.sFeu && ici < s1 + 6; } else W.mien = false; });
  },
  /* flèches de direction à chaque carrefour, vers la voie visée */
  fleches(nom, cible, bleu = 1) {
    const R = this.J.res, D = new Map(), but = R.voies[cible]; if (!but) return; const F = [[0, but]]; D.set(but, 0); while (F.length) { F.sort((a, b) => a[0] - b[0]); const [d, v] = F.shift(); if (d > D.get(v)) continue; for (const k in R.voies) { const w = R.voies[k]; if (w.suite.some(l => l.sortie === v)) { const e = d + w.L; if (e < (D.get(w) ?? 1e9)) { D.set(w, e); F.push([e, w]); } } } }
    for (const k in R.voies) { const w = R.voies[k]; if (w === but || !D.has(w) || w.suite.length < 2) continue; const l = w.suite.filter(l => D.has(l.sortie)).sort((a, b) => D.get(a.sortie) - D.get(b.sortie))[0]; if (!l) continue; this.direction(w, Math.max(6, w.L - 30), nom, l.mv, bleu); }
  },
  direction(f, s, nom, mv, bleu) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'), fond = bleu ? '#0b4ea2' : '#fff', enc = bleu ? '#fff' : '#111'; x.fillStyle = fond; x.fillRect(0, 0, 512, 160); x.strokeStyle = enc; x.lineWidth = 6; x.strokeRect(9, 9, 494, 142); x.fillStyle = enc; x.font = '700 62px Overpass, Arial, sans-serif'; x.textBaseline = 'middle'; const g = mv === 'G' || mv === 'U'; x.fillText(nom, g ? 150 : 34, 84, 330); x.save(); x.translate(g ? 80 : 432, 80); x.rotate({ G: -Math.PI / 2, U: -Math.PI / 2, D: Math.PI / 2 }[mv] ?? 0); x.beginPath(); for (const [a, b] of [[0, -46], [36, -6], [13, -6], [13, 44], [-13, 44], [-13, -6], [-36, -6]]) x.lineTo(a, b); x.fill(); x.restore();
    const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace ?? ''; t.anisotropy = 4; const p = pt(f, s, 5.5), G = this.poserGroupe(p.x, p.z, p.a), m = new T.Mesh(new T.PlaneGeometry(3.8, 1.2), mat({}, `out vec3 vM; out vec2 vU; void main(){ vec4 q=modelMatrix*vec4(position,1.); vM=q.xyz; vU=uv; gl_Position=projectionMatrix*viewMatrix*q; }`, `uniform sampler2D tP; in vec3 vM; in vec2 vU; void main(){ vec3 n=normalize(cross(dFdx(vM),dFdy(vM))); vec3 b=lin(texture(tP,vU).rgb)*.86; sortie=vec4(ton(brume(b*(ambiance(n)+uSoleil*max(dot(n,uDirS),0.)*.8+uLampe*.12)+b*phares(vM,n)*2.,length(vM-cameraPosition))),1.); }`, { tP: { value: t } })); m.position.set(0, 2.95, .05); G.add(m, this.bloc(3.8, 1.2, .04, [.45, .47, .5], 0, 2.95, 0)); for (const q of [-1.2, 1.2]) G.add(this.bloc(.09, 3.2, .09, [.5, .52, .55], q, 1.6, -.05));
  },
  // ------------------------------------------------ ce qui arrive à la voiture
  vent(cote) { const J = this.J, V = J.V, k = cote === 'G' ? 1 : -1, L = J.T.ar.filter(q => !q.opp && q.v.genre === 'semi'), o = L.find(q => q.libre) ?? L[0]; let t = 0; if (o && J.pos?.zone === 'ar') { Object.assign(o, { libre: false, opp: false, u: J.T.ur(V.x, V.z) + 75 / 634, r: 632.25, file: 'D', vit: 23, tch: 99, courtois: 0 }); o.v.g.visible = true; this.fixesAr.push(o); }
    this.vifs.push(dt => { t += dt; const abri = o && !o.libre && k < 0 && Math.abs(ecart(o.u - J.T.ur(V.x, V.z)) * 634) < 10 && Math.hypot(V.x, V.z) > 634, rafale = .55 + .3 * Math.sin(t * .9) + .25 * Math.sin(t * 2.3 + 1); const c = abri ? 0 : k * borne(rafale, 0, 1.1) * borne(t / 1.5); V.vent = (V.vent ?? 0) + borne(c - (V.vent ?? 0), -4 * dt, 4 * dt); }); },
  pousse(cote) { const V = this.J.V, k = cote === 'G' ? -1 : 1; let t = 0; this.vifs.push(dt => { if (t > 1.1) return; t += dt; const v = k * 2.2 * Math.sin(Math.min(1, t / 1.1) * Math.PI); V.x += Math.cos(V.a) * v * dt; V.z -= Math.sin(V.a) * v * dt; if (t < 1) this.J.C.vibrer(.5, .3, 60); }); },
  eblouir() {
    const J = this.J, V = J.V, q = this.devant(150); if (!q) return; const f = J.res.voies[q[0].id?.replace(/[+-]$/, m => m === '+' ? '-' : '+')]; if (!f) return; const p = q[0].a(q[1]), w = f.pres(p.x, p.z), o = this.auto(VOIT); if (!o) return; o.pleins = 1; this.voile = h('div', { class: 'ebloui', 'aria-hidden': 'true' }); J.E.r.prepend(this.voile); this.entrer(o, f, w.s, 0, 12.5, (o, dt) => { o.vit = 12.5; o.freine = false; this.suivre(o, dt, 0); const dx = o.x - V.x, dz = o.z - V.z, d = Math.hypot(dx, dz), av = -(Math.sin(V.a) * dx + Math.cos(V.a) * dz) / d, k = av > .8 && d < 130 ? borne((av - .8) / .15) * borne((130 - d) / 60) : 0; if (this.voile) this.voile.style.opacity = (k * .72).toFixed(2); if (o.s > f.L - 12 || av < -.5 && d > 40) { o.scene = null; o.pleins = 0; if (this.voile) this.voile.style.opacity = 0; } });
  },
  razUsagers() { const J = this.J, R = J.res; this.suj = null; this.ag = null; this.chantier = null; R.axe = null; if (J.G) J.G.travaux = 0; for (const k in R.voies) if (R.voies[k].halte) R.voies[k].halte = null; if (J.T) { J.T.evite = R.evite = null; J.T.allure = null; for (const o of J.T.ia) { o.pleins = 0; o.recul = false; o.part = 0; } } J.V.vent = 0; J.V.charge = 0; J.regul = null; J.sansGps = false; this.voile?.remove(); this.voile = null; }
});
