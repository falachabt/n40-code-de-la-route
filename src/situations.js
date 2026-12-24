// Moteur des situations : une suite d'étapes, des événements, une réussite. Le contenu vient d'un fichier de données (voir FORMAT.md).
import { VITESSES, COMMANDES } from './commandes.js';
import { hauteur } from './relief.js';
const entre = (x, [a, b]) => (a == null || x >= a) && (b == null || x <= b);
const FEUX = { position: 'p', croisement: 'c' };
const TRAJ = { 'tour-ville': 'ville', ecole: 'ecole', autoroute: 'autoroute', 'neige-campagne': 'neige', 'soiree-aller': 'soiree', 'soiree-retour': 'retour' };
export const LIEUX_SIT = { 'rue-calme': ['W1+', 22], avenue: ['A0+', 30], 'rue-ecole': ['S1+', 20], 'rue-park': ['C1N-', 30], 'autoroute-sortie': ['AR', 0, -300], feu: ['A0+', 60], stop: ['C2S+', 40], 'priorite-droite': ['W0-', 30], giratoire: ['A3+', 60], campagne: ['K+', 10], cote: ['K+', 62], descente: ['K+', 150], 'autoroute-entree': ['ENTREE', 6], autoroute: ['AR', 0], bar: ['C1N-', 38] };
/* d'une situation du programme à un départ jouable */
export function preparer(S, TR, res) {
  const d = S.depart ?? {}, l = d.lieu; let dep = typeof l === 'object' && l ? [l.voie, l.s ?? 5] : LIEUX_SIT[l] ?? LIEUX_SIT['rue-calme'], et = [], fin = 40, plus = {}; if (typeof S.trajet === 'string') { const t = TR[TRAJ[S.trajet]]; if (t) { et = t.et; fin = t.fin; if (S.trajet === 'soiree-retour') plus = {}; if (!l || res.voies[dep[0]] && !res.chemin(res.voies[dep[0]], res.voies[et[0]])) dep = t.dep; } } else if (Array.isArray(S.trajet) && S.trajet.length) { et = S.trajet; const v = res.voies[et.at(-1)], p = S.reussite?.pres; if (v) fin = Math.min(v.L - 5, p && p[0] === et.at(-1) ? p[1] + 14 : Math.max(30, v.L * .6)); }
  return { dep, et, fin, ...plus };
}
export class Scene {
  constructor(J, S) { this.J = J; this.S = S; this.i = 0; this.dit = new Set(); this.ev = (S.evenements ?? []).map(e => ({ e, etat: 0 })); this.ici = this.repere(); this.debut = this.ici; this.inconnu = new Set(); this.montrer(); }
  // en boîte automatique, les étapes d'embrayage et de vitesses n'existent pas
  saute(k, v) { return !this.J.manuelle && (k === 'embrayage' || k === 'regime' || k === 'geste' || k === 'rapport' && v !== -1); }
  repere() { const J = this.J; return { t: J.t, av: J.odo.av, re: J.odo.re }; }
  cond(c, R, m = this.tenu ??= new Map()) {
    if (!c) return true; if (Array.isArray(c)) return c.every(x => this.cond(x, R)); let ok = true; const J = this.J, V = J.V, C = J.cd;
    for (const k in c) { const v = c[k]; let r; if (this.saute(k, v)) continue; switch (k) {
      case 'pendant': continue; case 'ou': r = v.some(x => this.cond(x, R)); break; case 'non': r = !this.cond(v, R); break; case 'apres': r = J.t - R.t >= v; break; case 'avance': r = J.odo.av - R.av >= v; break; case 'recule': r = J.odo.re - R.re >= v; break;
      case 'pres': { const p = J.res.voies[v[0]]?.a(v[1]); r = !!p && Math.hypot(p.x - V.x, p.z - V.z) < 8; break; } case 'reste': r = !!J.itin && J.itin.L - J.itin.s < v; break; case 'vitesse': r = entre(Math.abs(V.v) * 3.6, v); break; case 'arret': r = V.arret >= v; break;
      case 'moteur': r = V.moteur === v; break; case 'freinMain': r = (J.fm || J.C.dose > .5) === v; break; case 'ceinture': r = J.ceinture === v; break; case 'essuie': r = J.essuie > 0 === v; break; case 'warnings': r = (J.cg === 'W') === v; break; case 'lave': r = (J.t - (J.tLave ?? -9) < 1) === v; break;
      case 'rapport': r = J.manuelle ? V.rapport === v : V.marche < 0; break; case 'embrayage': r = entre(V.p, v); break; case 'gaz': r = entre(C.gaz, v); break; case 'frein': r = entre(C.frein, v); break; case 'regime': r = entre(V.tours, v); break;
      case 'feux': r = v === '' ? !J.phares : v === 'route' ? J.feux() === 'route' : v === 'ab-avant' ? J.abav : v === 'ab-arriere' ? J.abar : J.feux() === FEUX[v]; break; case 'cligno': r = (J.cg ?? null) === v; break; case 'regarde': r = J.t - (J.vuReg?.[v] ?? -9) < 3; break;
      case 'zone': { const o = J.pos ?? {}; r = v === { ville: 'ville', K: 'campagne', ar: 'autoroute', bret: 'bretelle', hors: 'bas-cote' }[o.zone]; if (v === 'bau') r = o.zone === 'ar' && o.r < 630.1; break; } case 'faute': r = J.fautes.some(f => f.quand >= R.t && (v === true || f.id === v)); break; case 'geste': r = (J.Ge.n[v] ?? 0) > 0 && J.Ge.dern[v] >= (R.g ?? -99); break; case 'touche': r = J.touches.has(v); break;
      case 'gare': r = V.arret > .8 && !!J.place && J.place.dedans(V); if (v === false) r = !r; break; default: r = false; if (!this.inconnu.has(k)) { this.inconnu.add(k); console.warn('condition inconnue', k); } } if (!r) { ok = false; break; } }
    if (c.pendant) { const t = ok ? (m.get(c) ?? J.t) : null; if (t === null) m.delete(c); else m.set(c, t); return ok && J.t - t >= c.pendant; } return ok;
  }
  vide(e) { const a = e.attendre ?? {}, K = Object.keys(a).filter(k => k !== 'pendant'); return K.length > 0 && K.every(k => this.saute(k, a[k])); }
  // à l'arrêt, le regard descend vers le levier et les pédales quand l'étape en parle
  bas() { const e = (this.S.etapes ?? [])[this.i], a = e?.attendre; return !!a && !a.regarde && ['embrayage', 'levier', 'frein-main'].includes(e.aide); }
  // ce qui manque encore quand les étapes sont finies
  reste() { const S = this.S, R = S.reussite; if (!R) return S.trajet ? 'Suis le guidage jusqu’à l’arrivée' : null; const J = this.J, m = R.avance ? R.avance - (J.odo.av - this.debut.av) : 0; if (R.pres) return S.trajet ? 'Suis le guidage' : 'Continue jusqu’au repère bleu'; if (R.reste !== undefined) return 'Suis le guidage jusqu’à l’arrivée'; if (m > 1) return `Continue sur ${Math.ceil(m / 5) * 5} mètres` + (R.arret ? ', puis arrête-toi' : ''); if (R.arret) return 'Arrête-toi'; if (R.moteur === false) return 'Coupe le moteur'; if (R.freinMain) return 'Serre le frein à main'; return null; }
  repereSol() { const J = this.J, e = (this.S.etapes ?? [])[this.i], p = e?.attendre?.pres ?? (e ? null : this.S.reussite?.pres), v = p && J.res.voies[p[0]]; if (J.itin && !v) return; J.but.visible = !!v; if (v) { const q = v.a(p[1]); J.but.position.set(q.x, .05 + hauteur(q.x, q.z), q.z); } }
  montrer() { const J = this.J, L = this.S.etapes ?? []; while (L[this.i] && this.vide(L[this.i])) this.i++; const e = L[this.i]; this.repereSol(); this.tr = null; if (e) J.E.consigne(e.dire, touche(e, J.C.source, J.C.pedales), L.length > 1 ? `${this.i + 1}/${L.length}` : null); else J.E.consigne(null); this.src = J.C.source; if (this.src === 'tactile') J.E.H?.ouvrir?.(!!e && dansPlat(e)); }
  maj() {
    const J = this.J, S = this.S, L = S.etapes ?? []; if (this.fini) return; if (J.C.source !== this.src) this.montrer();
    for (const x of S.echec ?? []) if (this.cond(x.si, this.debut)) return this.fin(false, x.dire);
    for (const q of this.ev) { if (q.etat === 0 && this.cond(q.e.quand, this.debut)) { q.etat = q.e.attendre ? 1 : 3; q.r = this.repere(); this.faire(q.e.faire); } else if (q.etat === 1) { if (J.t - q.r.t > (q.e.delaiMin ?? 1) && this.cond(q.e.attendre, q.r)) { q.etat = 3; if (q.e.reussi) J.dire(q.e.reussi, '', 0, 1, 3500); } else if (J.t - q.r.t > (q.e.delai ?? 10)) { q.etat = 3; this.rates = (this.rates ?? 0) + 1; if (q.e.rate) J.dire(q.e.rate, '', 0, 0, 5000); if (q.e.grave) return this.fin(false, q.e.rate); } } }
    const e = L[this.i]; if (e && J.t - this.ici.t > .35 && this.cond(e.attendre, this.ici)) { this.i++; this.ici = this.repere(); J.S.coup('ok'); this.montrer(); }
    if (this.i >= L.length && J.t - (this.tR ?? -9) > .5) { this.tR = J.t; const t = this.reste(); if (t !== this.tr) { this.tr = t; J.E.consigne(t); } }
    // le repère de fin est passé : c'est gagné si tout y était, sinon on le dit et on recommence
    const pr = S.reussite?.pres, pv = pr && J.res.voies[pr[0]]?.a(pr[1]); if (pv) { const d = Math.hypot(pv.x - J.V.x, pv.z - J.V.z); if (d < 8) this.vuFin = 1; if (this.vuFin && d > 26 && !this.gagne) return this.fin(false, this.i < L.length ? 'Tu as passé le repère avant la fin des étapes. Recommence, prends ton temps.' : 'Tu as dépassé le repère. Recommence, un peu plus lentement.'); }
    if (this.i >= L.length && !this.gagne && (S.reussite ? this.cond(S.reussite, this.debut) : S.trajet ? this.cond({ reste: 6 }, this.debut) : true)) this.gagne = 1;
    if (this.gagne && !this.ev.some(q => q.etat === 1)) this.fin(true);
  }
  faire(A) { const J = this.J; for (const k in A ?? {}) { const v = A[k]; if (k === 'dire') this.dernier = typeof v === 'string' ? v : v.texte, typeof v === 'string' ? J.dire(v, '', 0, 0, 4500) : J.dire(v.titre, v.texte ?? '', 0, 0, 5500); else if (k === 'voyant') { if (typeof v === 'string') J.voyP[v] = true; else Object.assign(J.voyP, v); } else if (k === 'panne') J.panne(v); else if (k === 'meteo' || k === 'heure') J.ambiance(k === 'heure' ? v : J.heure, k === 'meteo' ? v : J.meteo); else if (k === 'fin') this.fin(v === 'reussi', this.dernier); else if (['voiture', 'pieton', 'ballon', 'accident', 'secours', 'enfant', 'malaise', 'feu'].includes(k)) J.mise[k](v); else if (k === 'appel' || k === 'message') J.mise.telephone(k, v); else if (!this.inconnu.has(k)) { this.inconnu.add(k); console.warn('action inconnue', k); } } }
  fin(ok, m) { if (this.fini) return; this.fini = true; this.J.E.consigne(null); this.J.finSit(ok, m); }
}
const dansPlat = e => { const a = e.attendre ?? {}; return ['ceinture', 'essuie', 'lave', 'warnings', 'moteur'].some(k => k in a) || a.regarde === 'arriere' || ['route', 'ab-avant', 'ab-arriere'].includes(a.feux) || e.aide === 'feuxR'; };
/* le bouton à presser pour l'étape en cours */
export function touche(e, src, ped) {
  const a = e.attendre ?? {}, T = src === 'tactile', M = src === 'manette', K = VITESSES[M ? ped ? 'pedales' : 'manette' : src] ?? [], cmd = id => { const c = COMMANDES.find(q => q.id === id); return T ? null : M ? c.pad : c.cl; }; const SYN = { levier: 'rapport', contact: 'moteur', clignotant: 'cligno', 'frein-main': 'freinMain' }; let w = SYN[e.aide] ?? e.aide; if (['volant', 'panneau'].includes(w)) return null; if (w === 'regard') { if (!a.regarde) return null; w = 'regarde'; } if (w === 'cligno' && !a.cligno || w === 'essuie' && !a.essuie) w = undefined; if (w === 'embrayage' && a.rapport !== undefined && a.embrayage) w = 'embrayage'; w ??= (['regarde', 'ceinture', 'moteur', 'freinMain', 'rapport', 'feux', 'cligno', 'essuie', 'lave', 'warnings', 'embrayage', 'gaz', 'frein'].find(k => k in a));
  switch (w) { case 'regarde': return a.regarde === 'arriere' ? cmd('arriere') : T ? 'glisse sur la vue' : M ? 'stick droit' : a.regarde === 'G' ? 'J' : 'M'; case 'feuxR': return cmd('route'); case 'embrayage': return T ? 'pédale de gauche' : K[0][1]; case 'rapport': case 'vitesse': return T ? 'levier' : M ? 'R1 et L1' : a.rapport === -1 ? 'R' : a.rapport === 0 ? '0' : a.rapport ? String(a.rapport) : '1 à 5'; case 'gaz': return T ? 'pédale Gaz' : M ? 'R2' : '↑'; case 'frein': case 'arret': return T ? 'pédale Frein' : M ? ped ? 'stick droit vers le bas' : 'L2' : '↓'; case 'feux': return cmd({ route: 'route', 'ab-avant': 'abav', 'ab-arriere': 'abar' }[a.feux] ?? 'phares'); case 'cligno': return cmd(a.cligno === 'D' ? 'cligD' : 'cligG'); case 'warnings': return cmd('detresse'); case 'moteur': case 'freinMain': case 'ceinture': case 'essuie': case 'lave': return cmd(w); } if ('arret' in a) return touche({ aide: 'frein' }, src, ped); return null;
}

// fautes relevées par une situation : la phrase du programme passe devant
export const estPrete = S => S.pret !== false;
