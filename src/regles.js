import { zoneDe } from './lieux.js';
// Le code de la route vu par le jeu : où est la voiture, qu'a-t-elle le droit de faire, quelle faute vient d'être commise.
import { borne, ecart } from './reseau.js';
const C = 'https://n40code.fr/cours/';
/* Barème : service-public.gouv.fr, fiche F31551. pts : points, am : amende forfaitaire. */
export const FAUTES = {
  rouge: { pts: 4, am: 135, t: 'Feu rouge grillé', r: 'Au rouge, on s’arrête avant la ligne, même si la route a l’air vide.', l: 'respecter-les-feux' },
  jaune: { pts: 0, am: 35, t: 'Passage au jaune', r: 'Le jaune annonce le rouge : on s’arrête, sauf si on est trop près pour freiner sans danger.', l: 'respecter-les-feux' },
  stop: { pts: 4, am: 135, t: 'Stop non marqué', r: 'Au stop, les roues s’arrêtent vraiment, à la ligne, même si personne ne vient.', l: 'savoir-qui-passe' },
  cede: { pts: 4, am: 135, t: 'Priorité refusée au cédez le passage', r: 'Au triangle pointe en bas, on laisse passer tous ceux de l’autre route.', l: 'savoir-qui-passe' },
  stopP: { pts: 4, am: 135, t: 'Priorité refusée au stop', r: 'Après l’arrêt au stop, on ne repart que si personne n’arrive.', l: 'savoir-qui-passe' },
  droite: { pts: 4, am: 135, t: 'Priorité à droite refusée', r: 'Sans panneau ni feu, celui qui vient de ta droite passe avant toi.', l: 'savoir-qui-passe' },
  tag: { pts: 4, am: 135, t: 'Priorité refusée en tournant à gauche', r: 'Pour tourner à gauche, on laisse d’abord passer ceux d’en face.', l: 'savoir-qui-passe' },
  gir: { pts: 4, am: 135, t: 'Priorité refusée au giratoire', r: 'Ceux qui tournent déjà dans l’anneau passent avant toi.', l: 'prendre-un-giratoire' },
  pieton: { pts: 6, am: 135, t: 'Piéton non respecté', r: 'Un piéton engagé sur le passage est prioritaire : on s’arrête et on le laisse finir.', l: 'les-pietons' },
  pietonV: { pts: 0, am: 0, t: 'Un piéton voulait traverser', r: 'Dès qu’il montre qu’il veut traverser, il est prioritaire. Dans la vraie vie : 6 points.', l: 'les-pietons', avis: 1 },
  sens: { pts: 4, am: 135, t: 'Sens interdit', r: 'Le rond rouge à barre blanche : on n’entre pas dans la rue par ce côté.', l: 'lire-les-panneaux' },
  ligne: { pts: 3, am: 135, t: 'Ligne continue franchie', r: 'Une ligne continue ne se franchit pas, ni pour dépasser, ni pour tourner.', l: 'comprendre-le-marquage-au-sol' },
  gauche: { pts: 3, am: 135, t: 'Tu roules à gauche', r: 'En France on roule à droite. On ne passe à gauche que le temps de dépasser.', l: 'depasser-et-croiser' },
  clig: { pts: 3, am: 35, t: 'Clignotant oublié', r: 'On prévient avant de tourner ou de changer de file : le clignotant d’abord, le volant ensuite.', l: 'depasser-et-croiser' },
  cligG: { pts: 3, am: 35, t: 'Clignotant oublié en sortant du giratoire', r: 'On met le clignotant à droite juste avant de sortir de l’anneau.', l: 'prendre-un-giratoire' },
  bau: { pts: 3, am: 135, t: 'Bande d’arrêt d’urgence', r: 'Elle est réservée aux urgences : on n’y roule jamais.', l: 'rouler-sur-autoroute' },
  dist: { pts: 3, am: 135, t: 'Trop près de la voiture de devant', r: 'Garde au moins 2 secondes d’écart, davantage sous la pluie ou la neige.', l: 'choisir-sa-vitesse-et-ses-distances' },
  droiteD: { pts: 3, am: 135, t: 'Dépassement par la droite', r: 'On dépasse par la gauche, puis on se rabat à droite.', l: 'depasser-et-croiser' },
  fileG: { pts: 0, am: 35, t: 'Tu restes à gauche', r: 'La file de gauche sert à dépasser. Une fois la voie de droite libre, on s’y rabat.', l: 'rouler-sur-autoroute', avis: 1 },
  contre: { pts: 4, am: 135, t: 'Contresens sur l’autoroute', r: 'Demi-tour et marche arrière y sont interdits, même si on a raté sa sortie.', l: 'rouler-sur-autoroute' },
  feux: { pts: 4, am: 135, t: 'Tu roules sans feux', r: 'La nuit, les feux de croisement sont obligatoires, même en ville éclairée.', l: 'conduire-la-nuit' },
  feuxJ: { pts: 0, am: 0, t: 'Allume tes feux', r: 'Pluie, neige ou brouillard : feux de croisement même en plein jour, pour être vu.', l: 'pluie-brouillard-neige-vent', avis: 1 },
  route: { pts: 0, am: 0, t: 'Feux de route en face de quelqu’un', r: 'Quand une voiture arrive en face, on repasse en feux de croisement pour ne pas l’éblouir.', l: 'conduire-la-nuit', avis: 1 },
  choc: { pts: 0, am: 135, t: 'Accrochage', r: 'Vitesse, écart, regard : on doit toujours pouvoir s’arrêter dans l’espace qu’on voit.', l: 'choisir-sa-vitesse-et-ses-distances' },
  accident: { pts: 0, am: 135, t: 'Accident', r: 'Vitesse, écart, regard : on doit toujours pouvoir s’arrêter dans l’espace qu’on voit.', l: 'proteger-et-alerter' },
  blesse: { pts: 6, am: 135, t: 'Piéton renversé', r: 'En ville, un piéton peut surgir : on ralentit et on regarde les trottoirs.', l: 'les-pietons' },
  velo: { pts: 0, am: 135, t: 'Cycliste heurté', r: 'Pour dépasser un vélo : 1 m d’écart en ville, 1,50 m hors agglomération.', l: 'velos-et-trottinettes' },
  abar: { pts: 0, am: 135, t: 'Antibrouillard arrière sous la pluie', r: 'Il éblouit ceux qui suivent : brouillard et neige seulement.', l: 'pluie-brouillard-neige-vent', avis: 1 },
  essuie: { pts: 0, am: 0, t: 'Tu ne vois plus rien', r: 'Sous la pluie ou la neige, mets les essuie-glaces.', l: 'pluie-brouillard-neige-vent', avis: 1 },
  ceinture: { pts: 3, am: 135, t: 'Ceinture oubliée', r: 'On l’attache avant de démarrer, même pour 100 mètres.', l: 'attacher-tout-le-monde' },
  pn: { pts: 4, am: 135, t: 'Passage à niveau non respecté', r: 'Feu rouge clignotant : arrêt absolu. Et on ne s’engage que si la voiture peut ressortir de l’autre côté.', l: 'tunnel-train-montagne-travaux' },
  alcool: { pts: 6, am: 135, t: 'Alcool au volant', r: 'Si on a bu, on ne conduit pas : taxi, conducteur sobre, ou on dort sur place.', l: "alcool-zero-calcul" }
};
const PV = [[5, 0, 'moins de 5'], [20, 1], [30, 2], [40, 3], [50, 4], [1e9, 6]];
export const pointsVitesse = e => PV.find(p => e < p[0])[1];
export const lienLecon = l => C + l;
export class Regles {
  constructor(res, trafic) { this.res = res; this.tr = trafic; this.regler({}); this.raz(); }
  regler({ probatoire = true, meteo = 'sec', heure = 'jour' }) { this.prob = probatoire; this.meteo = meteo; this.heure = heure; this.limAr = meteo === 'brouillard' ? 50 : probatoire ? (meteo === 'pluie' ? 100 : 110) : meteo === 'pluie' ? 110 : 130; }
  raz() { this.app = null; this.dApp = 99; this.vuG = this.vuD = -99; this.t = 0; this.rep = {}; this.ex = null; this.tm = {}; this.carr = null; this.vus = new Map(); this.minA = 0; this.derL = null; this.rA = 0; this.grace = 0; this.ancV = null; this.nbClig = 0; this.pos = null; }
  faute(id, plus = {}) { const f = FAUTES[id], n = this.t; if (n - (this.rep[id] ?? -99) < (f.avis ? 30 : 6)) return; this.rep[id] = n; this.surFaute?.({ id, ...f, ...plus }); }
  tenir(k, on, dt, s) { const v = this.tm[k] = on ? (this.tm[k] ?? 0) + dt : Math.max(0, (this.tm[k] ?? 0) - dt * 3); if (v > s) { this.tm[k] = 0; return true; } return false; }
  // position dans le réseau
  ou(V, cg) {
    const { x, z, a } = V, r = Math.hypot(x, z), th = Math.atan2(-z, x), R = this.res, o = this.pos ??= {}; o.r = r; o.th = th * 180 / Math.PI; o.seg = null; o.lien = null; o.arete = null; o.lim = null;
    const pe = R.ar.entree.pres(x, z), ps = R.ar.sortie.pres(x, z); o.bret = null; if (r < 660 && r > 625.5 && !(V.yv > 3)) { o.zone = r > 639.6 ? 'arO' : 'ar'; o.sensR = Math.cos(a - th - Math.PI); if (o.zone === 'ar') { o.lim = this.limAr; if (r < 630.4 && pe.d < 3.2 && pe.s < R.ar.entree.L - 4) o.bret = 'entree'; if (r < 630.4 && ps.d < 3.2 && ps.s > 6) o.bret = 'sortie'; } o.acc = o.th < -20 && o.th > -45; o.dec = o.th < 47.5 && o.th > 22; { const A = R.plan.lieux?.aire; if (A && !o.acc && !o.dec) { o.dec = o.th < A.entree[0] && o.th > A.entree[1]; o.acc = o.th < A.sortie[0] && o.th > A.sortie[1]; } } if (o.bret) { o.zone = 'bret'; o.lim = null; } return o; }
    const zl = zoneDe(R.plan.lieux, x, z); if (zl === 'parking') { o.zone = 'parking'; o.lim = 30; return o; } if (zl) { o.zone = zl === 'aire' ? 'aire' : 'bret'; if (zl !== 'aire') { o.bret = 'sortie'; o.lim = ps.s > 118 && ps.s < 192 ? 30 : 50; } else o.lim = 50; return o; } const q = R.situer(x, z, a); if (q) { o.seg = q.f; o.s = q.s; o.lat = q.lat; o.d = q.d; }
    if (pe.d < 4 || ps.d < 4) { if (!q || Math.min(pe.d, ps.d) < q.d - .3) { o.zone = 'bret'; o.bret = pe.d < ps.d ? 'entree' : 'sortie'; o.lim = o.bret === 'sortie' ? null : null; o.seg = null; return o; } }
    const e = R.arete(x, z); if (e && e.d < 9) { o.arete = e.f; const c = Math.cos(a - e.f.a(e.s).a); o.sens = c >= 0 ? 1 : -1; o.sA = e.s; o.cote = e.lat * o.sens; o.sensF = Math.abs(c) > .5; const bout = Math.min(e.s, e.f.L - e.s); o.jonction = bout < 13.2; o.zone = e.f.id === 'K' ? 'K' : 'ville'; o.lim = e.f.v; if (this.meteo === 'brouillard') o.lim = Math.min(50, o.lim); }
    else o.zone = 'hors';
    if (o.seg?.voie) { const v = o.seg, gir = R.noeuds[v.vers].reg === 'gir', m = cg === 'G' ? 'G' : cg === 'D' ? 'D' : 'T'; const pl = this.route?.find(l => l.lien && l.entree === v); o.lien = v.suite.find(l => l.mv === m) ?? (pl || v.suite.find(l => l.mv !== 'U')) ?? v.suite[0]; } else if (o.seg?.lien) o.lien = o.seg;
    return o;
  }
  maj(dt, V, cg, feux, X = {}) {
    this.t += dt; const o = this.ou(V, cg), av = Math.abs(V.v), k = av * 3.6, R = this.res, T = this.tr; if (cg === 'G') this.vuG = this.t; if (cg === 'D') this.vuD = this.t;
    if (o.zone !== this.zoneA) { this.zoneA = o.zone; this.grace = 2.5; } if (o.lim !== this.limA) { if (o.lim && this.limA && o.lim < this.limA) this.grace = 2.6; this.limA = o.lim; } this.grace -= dt;
    // --- vitesse
    if (o.lim && this.grace < 0) { const ret = k < 100 ? k - 5 : k * .95, e = ret - o.lim; if (e >= .5) { this.ex ??= { t: 0, max: 0, pts: -1 }; const x = this.ex; x.t += dt; x.bas = 0; x.max = Math.max(x.max, e); if (x.t > 1) { const p = pointsVitesse(x.max); if (p > x.pts) { const de = Math.max(0, x.pts), prem = x.pts < 0; x.pts = p; x.lim = o.lim; this.surFaute?.({ id: 'vit', suite: !prem, pts: p - de, am: p >= 4 || (o.zone === 'ville' && p >= 1) || p >= 2 ? 135 : 68, t: `${Math.round(k)} km/h au lieu de ${o.lim}`, r: p >= 6 ? '50 km/h de trop : c’est un délit, avec 6 points et le permis en jeu.' : o.lim === 30 ? 'En zone 30, un enfant peut surgir : à 30 on s’arrête en 13 mètres, à 50 il en faut 28.' : this.meteo === 'pluie' && o.zone === 'ar' ? 'Sous la pluie, la limite baisse sur autoroute, et encore plus en permis probatoire.' : this.meteo === 'brouillard' ? 'Quand on voit à moins de 50 mètres, c’est 50 km/h partout, même sur autoroute.' : 'La limite est un maximum. L’excès se compte après 5 km/h de marge du radar.', l: 'choisir-sa-vitesse-et-ses-distances', avis: p === 0 }); } } } else if (this.ex) { this.ex.bas += dt; if (this.ex.bas > 2) this.ex = null; } }
    // --- carrefours
    const v = o.seg; if (v?.voie) { const d = v.L - o.s - V.L / 2; if (this.app !== v) { if (this.carr) this.sortir(v, o); this.app = v; this.dApp = d; this.minA = 0; this.tJ = null; this.t0V = this.t; }
      if (R.noeuds[v.vers].reg === 'feu') { const f = R.feu(v.vers, v.e); if (f === 1 && this.fA === 2) this.tJ = { d, k: av }; this.fA = f; }
      if (d < 6.5 && d > -1.2 && av < .14) this.minA = this.t; if (this.dApp > 0 && d <= 0 && av > .3) this.franchir(v, o, av); this.dApp = d; }
    if (this.carr) { const c = this.carr; c.t += dt; if (c.t > 25) this.carr = null; else { const reg = c.reg, moiL = v?.lien ? v : c.lien; if (v?.lien) c.der = v; c.cgFin = cg ? this.t : c.cgFin; if (cg === 'D') c.vuD = this.t;
        for (const q of T.ia) { if (q.libre || !q.devantMoi || q.dur > -1.7 || q.vit < 1.2) continue; const lq = q.seg.lien ? q.seg : q.lien; if (!lq || lq.n !== c.n || lq === moiL) continue; let id = null; if (reg === 'gir') { if (q.seg.lien && c.t < 3.4 && lq.de !== c.v.id) id = 'gir'; } else if (lq.de !== c.v.id && moiL && R.cede(moiL, lq)) { const face = Math.abs(ecart(lq.entree.angFin - c.v.angFin)) > 2.4; id = face ? 'tag' : reg === 'stop' ? 'stopP' : reg === 'cede' ? 'cede' : reg === 'droite' ? 'droite' : face ? 'tag' : null; } if (id && !c.dit) { c.dit = 1; this.faute(id); } } } }
    // --- piétons
    if (o.zone === 'ville') for (const pp of R.plan.pp) { const dx = V.x - pp.c[0], dz = V.z - pp.c[1]; if (dx * dx + dz * dz > 160) { if (this.vus.has(pp)) this.vus.delete(pp); continue; } const s = -Math.sin(V.a) * pp.d[0] - Math.cos(V.a) * pp.d[1]; if (Math.abs(s) < .7) continue; const al = (dx * pp.d[0] + dz * pp.d[1]) * Math.sign(s) + V.L / 2, la = dx * pp.r[0] + dz * pp.r[1], av0 = this.vus.get(pp); this.vus.set(pp, al); if (av0 !== undefined && av0 < -1.3 && al >= -1.3 && Math.abs(la) < 5 && av > 1.2 && V.v > 0) for (const g of T.gens) { if (g.libre || g.pp !== pp) continue; const reste = (la - g.u) * g.sens; if (g.mode === 'traverse' && Math.abs(g.u) < pp.w + .1 && reste > -1.0) this.faute('pieton'); else if (g.mode === 'attend' && g.presse && g.tp > 1.4 && av < 12) this.faute('pietonV'); } }
    // --- côté de la route, ligne, sens interdit
    if (o.arete && o.sensF && !o.jonction && av > 1.5) { const e = o.arete, u = o.sA; if (e.sens === 1) { if (o.sens < 0 && this.tenir('sens', 1, dt, .7)) this.faute('sens'); } else { const cont = e.axc.some(([a, b]) => u > a + 1 && u < b - 1), velo = T.ia.some(q => !q.libre && q.v.genre === 'velo' && Math.hypot(q.x - V.x, q.z - V.z) < 14); if (this.cA > 0 && o.cote <= 0 && this.cA - o.cote < 1) this.traverse = cont && !velo && !this.travaux; if (o.cote > .3) this.traverse = 0; if (this.traverse && o.cote < -.2) { this.traverse = 0; this.faute('ligne'); } this.cA = o.cote; const dep = this.devant(V, 40, 2.4) || T.ia.some(q => !q.libre && Math.hypot(q.x - V.x, q.z - V.z) < 13 && Math.cos(q.a - V.a) > .7); if (this.tenir('gauche', o.cote < -.8 && !dep && !this.travaux, dt, 1.8)) this.faute('gauche'); } } else this.cA = 9;
    // --- passage à niveau : ne pas passer au rouge clignotant, ne jamais s'arrêter sur les voies
    { const P = this.res.plan.lieux?.passageNiveau; if (P && Math.abs(V.z - P.z) < 6 && Math.abs(V.x - P.x) < 60) { const e = Math.abs(V.x - P.x) - V.L / 2; this.tPn = this.tr.ferme ? (this.tPn ?? 0) + dt : 0; if (this.ePn > 4.4 && e <= 4.4 && this.tPn > 1) this.faute('pn'); if (this.tenir('pn', e < 1.6 && av < .5, dt, 2)) this.faute('pn', { t: 'Arrêté sur les voies' }); this.ePn = e; } else this.ePn = 99; }
    // --- autoroute
    if (o.zone === 'ar') {
      if (o.sensR < -.3 && av > 1.5 && this.tenir('contre', 1, dt, 1)) this.faute('contre'); if (V.v < -1 && this.tenir('contreR', 1, dt, 1.2)) this.faute('contre');
      if (this.tenir('bau', o.r < 630.1 && av > 4 && !V.panne && !o.acc && !o.dec, dt, 1.6)) this.faute('bau'); const f = o.r > 634 ? 'G' : o.r > 630.5 ? 'D' : 'X';
      if (this.fil && f !== this.fil && f !== 'X' && this.fil !== 'X') { if (this.t - (f === 'G' ? this.vuG : this.vuD) > 4) this.clig(); } if (this.fil === 'X' && f === 'D' && o.acc && this.t - this.vuG > 5) this.clig(); this.fil = f;
      if (this.tenir('fileG', f === 'G' && k > 40 && !T.ar.some(q => { if (q.libre || q.opp || q.r > 634) return false; const d = ecart(q.u + o.th * Math.PI / 180) * 634; return d > -25 && d < 130; }), dt, 12)) this.faute('fileG');
      if (f === 'D' && k > 70) for (const q of T.ar) if (!q.libre && !q.opp && q.r > 634.6 && q.file === 'G') { const d = ecart(q.u + o.th * Math.PI / 180) * 634; if (q.avD > 3 && d <= 3 && d > -12 && av > q.vit + 2.5) this.faute('droiteD'); q.avD = d; }
    } else this.fil = null; if (o.zone === 'arO' && av > 2 && this.tenir('contre', 1, dt, 1.2)) this.faute('contre');
    // --- distances
    if (k > (o.zone === 'ville' ? 36 : 45) && o.zone !== 'hors') { const q = this.devant(V, 60, 1.5), tps = q ? q.g / Math.max(av, 1) : 9; this.tps = q ? tps : null; if (this.tenir('dist', tps < (o.zone === 'ville' ? .75 : 1.0) && q.v < av + 1.5, dt, 2.6)) this.faute('dist'); } else { this.tm.dist = 0; this.tps = null; }
    // --- feux
    const nuit = this.heure === 'nuit', gris = this.meteo !== 'sec' || this.heure === 'soir'; if (nuit) { if (this.tenir('feux', (!feux || feux === 'p') && av > 2.5, dt, 7)) this.faute('feux', feux === 'p' ? { t: 'Feux de position seulement', r: 'Ils servent à être vu à l’arrêt. Pour rouler la nuit, il faut les feux de croisement.' } : {}); } else if (gris && this.tenir('feuxJ', (!feux || feux === 'p') && av > 2.5, dt, 6)) this.faute('feuxJ'); if (feux === 'route' && this.tenir('route', [...T.ia, ...T.ar].some(q => { if (q.libre || q.opp && o.zone === 'ar') return false; const dx = q.x - V.x, dz = q.z - V.z, d = Math.hypot(dx, dz); return d < 90 && d > 5 && (-Math.sin(V.a) * dx - Math.cos(V.a) * dz) / d > .96 && Math.cos(q.a - V.a) < -.7; }), dt, 1.6)) this.faute('route');
    if (this.tenir('abar', X.abar && (this.meteo === 'pluie' || this.meteo === 'sec') && av > 2, dt, 5)) this.faute('abar'); if (this.tenir('essuie', X.gene > .6 && av > 3, dt, 5)) this.faute('essuie'); if (this.tenir('ceinture', X.ceinture === false && av > 3, dt, 2)) this.faute('ceinture');
    return o;
  }
  devant(V, max, larg) { let b = null; const s = Math.sin(V.a), c = Math.cos(V.a); for (const L of [this.tr.ia, this.tr.ar]) for (const q of L) { if (q.libre) continue; const dx = q.x - V.x, dz = q.z - V.z, al = -s * dx - c * dz, la = c * dx - s * dz - al * al * Math.tan(V.br || 0) / 5.04 * -1; if (al < 1 || al > max + 12 || Math.abs(la) > larg || Math.cos(q.a - V.a) < .6) continue; const g = al - (V.L + q.L) / 2; if (g < max && (!b || g < b.g)) b = { q, g, v: q.vit }; } return b; }
  clig(g) { if (this.nbClig++ === 0) this.faute(g ? 'cligG' : 'clig', { pts: 0, am: 0, avis: 1, r: FAUTES[g ? 'cligG' : 'clig'].r + ' Premier oubli : juste un rappel. Le suivant coûte 3 points.' }); else this.faute(g ? 'cligG' : 'clig'); }
  franchir(v, o, av) {
    const R = this.res, reg = R.regime(v); this.carr = { v, n: v.vers, reg, t: 0, lien: o.lien, der: null, dG: this.t - this.vuG, dD: this.t - this.vuD, vuD: -99 };
    if (reg === 'feu') { const f = R.feu(v.vers, v.e); if (f === 0) this.faute('rouge', R.axe?.agent && R.axe.n === v.vers ? { t: 'Arrêt demandé par l’agent', r: 'Ses gestes l’emportent sur les feux et sur les panneaux.' } : {}); else if (f === 1 && this.tJ && this.tJ.d > this.tJ.k * 1.1 + this.tJ.k ** 2 / 7) this.faute('jaune'); } if (reg === 'stop' && this.t - this.minA > 9 || reg === 'stop' && !this.minA) this.faute('stop'); this.surCarrefour?.(v, reg);
  }
  sortir(w) { const c = this.carr; this.carr = null; const l = c.v.suite.find(l => l.sortie === w); if (!l) return; if (c.reg === 'gir') { if (this.t - c.vuD > 5.5) this.clig(1); } else if (l.mv === 'G' && c.dG > 3.5 || l.mv === 'D' && c.dD > 3.5) this.clig(); this.surPassage?.(l); }
}
