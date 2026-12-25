// La voiture du joueur : moteur, embrayage, boîte, freins, adhérence, direction, chocs.
import { borne, ecart } from './reseau.js';
export const ADH = { sec: .86, pluie: .56, brouillard: .74, neige: .24 };       // adhérence des pneus sur la chaussée
export const BOITE = { '-1': 3.55, 1: 3.73, 2: 2.05, 3: 1.39, 4: 1.03, 5: .82 }, PONT = 4.1, RAYON = .295, MASSE = 1180, RALENTI = 820, ROUGE = 6200;
const COUPLE = [[0, 0], [600, 58], [1000, 84], [1500, 99], [2500, 115], [3500, 118], [4500, 114], [5500, 100], [6300, 78], [6600, 0], [9000, 0]];
const couple = n => { for (let i = 1; i < COUPLE.length; i++) if (n < COUPLE[i][0]) { const [a, b] = COUPLE[i - 1], [c, d] = COUPLE[i]; return b + (d - b) * (n - a) / (c - a); } return 0; };
const TR = 60 / (2 * Math.PI); export const PATINE = [.30, .72];            // l'embrayage mord entre ces deux positions de pédale
export const prise = p => { const t = borne((PATINE[1] - p) / (PATINE[1] - PATINE[0])); return t * t * (3 - 2 * t); };
export class Voiture {
  constructor() { this.x = this.z = this.a = 0; this.v = 0; this.lat = 0; this.r = 0; this.br = 0; this.L = 4; this.l = 1.75; this.emp = 2.52; this.rap = 'D'; this.regime = 800; this.patine = 0; this.marche = 0; this.arret = 0; this.ax = 0; this.manuelle = false; this.reinit(); }
  reinit() { this.rapport = 0; this.moteur = true; this.w = RALENTI / TR; this.fm = false; this.p = 0; this.demar = 0; this.secoue = 0; this.gliss = 0; this.tPas = 9; this.panne = null; this.chaleur = 0; this.pn = 0; this.dernG = 0; }
  poser(x, z, a) { Object.assign(this, { x, z, a, v: 0, lat: 0, r: 0, br: 0, marche: 0, ax: 0, arret: 0 }); }
  evt(e) { this.surEvt?.(e); }
  get tours() { return this.manuelle ? this.w * TR : this.moteur ? this.regime : 0; }
  // changer de rapport : il faut embrayer
  passer(n, embr = this.p) { if (!this.manuelle || n === this.rapport || n < -1 || n > 5) return false; if (n !== 0 && this.moteur && embr < .55 && !(this.rapport === 0 && this.w < 5)) { this.evt('craque'); this.tPas = 0; return false; } if (n === -1 && this.v > .8 || n > 0 && this.v < -.8) { this.evt('reverse'); return false; } if (n !== 0 && this.rapport !== 0 && embr < .55 && this.moteur) { this.evt('craque'); return false; } this.rapport = n; this.tPas = 0; this.evt('rapport'); return true; }
  contact() { if (this.moteur) { this.moteur = false; this.demar = 0; this.evt('coupe'); return; } if (this.panne === 'moteur' || this.panne === 'batterie') { this.demar = .9; this.evt('demarreur'); return; } this.demar = .75; this.evt('demarreur'); }
  freinage(fr, m, g) { let k = 9.6; if (this.panne === 'freins') k = .35; else if (this.panne === 'freins-chauds') k = Math.max(.8, 9.6 * (1 - this.chaleur)); if (this.charge) k *= .76; const d = fr ** 1.25 * k, bl = this.sansAbs && d > m * g && Math.abs(this.v) > 1.5; this.bloc = bl ? 1 : 0; return bl ? m * g * .72 : Math.min(d, m * g); }
  pas(dt, c, mu, terrain, pente = 0) {
    if (!(dt > 0)) return;
    const g = 9.81, av = Math.abs(this.v), m = mu * (terrain === 'herbe' ? .62 : terrain === 'gravier' ? .55 : 1), v0 = this.v; this.arret = av < .25 ? this.arret + dt : 0; this.tPas += dt; this.fm = +c.fm || 0; this.p = c.embr ?? 0; this.secoue = Math.max(0, this.secoue - dt * 2.5);
    if (this.demar > 0) { this.demar -= dt; if (this.manuelle) { const lanceur = 26; if (this.rapport !== 0 && prise(this.p) > .3) { this.v += Math.sign(this.rapport) * .55 * dt * 6 * (av < .5 ? 1 : 0); this.secoue = 1; } this.w += (lanceur - this.w) * Math.min(1, dt * 9); } if (this.demar <= 0) { if (this.panne === 'moteur' || this.panne === 'batterie') this.evt('refus'); else if (this.manuelle && this.rapport !== 0 && prise(this.p) > .3) { this.evt('calage'); this.w = 0; } else { this.moteur = true; this.w = Math.max(this.w, 1000 / TR); this.regime = 1100; this.evt('tourne'); } } }
    if (this.manuelle) this.mecanique(dt, c, m, g, pente, terrain); else this.auto(dt, c, m, g, pente, terrain);
    if (this.panne === 'freins-chauds') this.chaleur = borne(this.chaleur + dt * (c.frein * av * .0062 - .012), 0, .95);
    this.ax = (this.v - v0) / dt; this.diriger(dt, c, m, g);
  }
  // boîte automatique, avec maintien à l'arrêt
  auto(dt, c, m, g, pente, terrain) {
    const av = Math.abs(this.v); let gaz = this.moteur ? c.gaz : 0, fr = c.frein; const v0 = this.v;
    if (this.marche >= 0 && av < .3) { if (fr < .1) this.pretR = 1; if (this.pretR && fr > .35 && gaz < .1) { this.tR = (this.tR ?? 0) + dt; if (this.tR > .22 && this.moteur) { this.marche = -1; this.tR = 0; } } else this.tR = 0; } else if (this.marche >= 0) this.pretR = 0;
    if (this.marche < 0 && gaz > .1 && av < .6) { this.marche = 1; this.pretR = 0; } if (this.marche < 0) [gaz, fr] = [this.moteur ? fr : 0, c.gaz];
    const pmax = 74000 / MASSE * (this.charge ? .78 : 1), acc = Math.min(4.1, pmax / Math.max(av, 4)) * gaz ** 1.15, amax = m * g; let trac = Math.min(acc, amax * .62); this.patine = acc > amax * .62 ? borne((acc - amax * .62) / 2.5) : 0; if (this.marche < 0) trac = av > 5.5 ? 0 : trac * .7;
    const sens = this.marche < 0 ? -1 : 1, demande = fr ** 1.25 * 9.6, freins = this.freinage(fr, m, g), fmF = Math.min(4.2, amax * .6) * this.fm, res = .10 + .0042 * av * av * .32 + (gaz < .05 ? .42 + av * .008 : 0) + (terrain === 'herbe' ? 1.4 : terrain === 'gravier' ? 3.4 : 0) + (this.panne?.startsWith('pneu') ? .8 : 0); this.abs = demande > amax && av > 1.5 && !this.panne && !this.sansAbs ? 1 : 0;
    const grav = -g * pente; if (this.rampe && this.moteur && fr < .03 && gaz < .03 && this.fm < .3 && av < 1.7) trac = Math.max(trac, .75); if (av < .05 && gaz < .03 && !this.panne && trac < .1) { this.v = 0; } else { this.v += (sens * trac + grav) * dt; const d = (res * Math.min(1, av / .5 + (this.fm > .3 ? 1 : 0)) + freins + fmF) * dt; this.v = Math.abs(this.v) <= d && (gaz < .03 || fr > .1 || this.fm > .3) && trac < .1 ? 0 : this.v - Math.sign(this.v) * Math.min(Math.abs(this.v), d); }
    const R = [0, 3.4, 2.0, 1.35, 1.0, .8], kmh = av * 3.6; let n = 1; while (n < 5 && kmh > [0, 22, 42, 68, 98][n]) n++; const cib = this.moteur ? 800 + kmh * R[n] * 58 + gaz * 420 : 0; this.regime += (cib - this.regime) * Math.min(1, dt * 7); this.rap = this.marche < 0 ? 'R' : 'D';
  }
  // boîte manuelle : moteur, embrayage et roues sont trois choses que l'embrayage relie plus ou moins
  mecanique(DT, c, m, g, pente, terrain) {
    const n = Math.max(1, Math.ceil(DT / .0028)), dt = DT / n, J = .21, e = prise(this.p), cap = 215 * e ** 1.5, rp = this.rapport, G = rp === 0 ? 0 : Math.sign(rp) * BOITE[rp] * PONT / RAYON, M = MASSE; this.abs = 0; this.patine = 0; const freins = this.freinage(c.frein, m, g), fm = Math.min(4.2, m * g * .6) * this.fm; if (c.frein ** 1.25 * 9.6 > m * g && Math.abs(this.v) > 1.5 && !this.panne && !this.sansAbs) this.abs = 1;
    const gaz = this.panne === 'accelerateur' ? Math.max(.75, c.gaz) : c.gaz;
    for (let i = 0; i < n; i++) {
      const N = this.w * TR; let Te = 0; if (this.moteur) { Te = gaz * couple(N) - (1 - gaz) * (9 + N * .0052); if (N < RALENTI + 60) Te += borne((RALENTI - N) * .42 + 13, 0, 78) * (1 - gaz * .6); if (N > 6500) Te = -30; } else if (this.demar <= 0) Te = this.w > .5 ? -42 : 0;
      const av = Math.abs(this.v), sv = Math.sign(this.v), res = (.12 + .00036 * av * av + (terrain === 'herbe' ? 1.4 : terrain === 'gravier' ? 3.4 : 0) + (this.panne?.startsWith('pneu') ? .8 : 0)) * M, Fg = -M * g * pente, Ff = (freins + fm) * M + res;
      let Tc = 0, bloque = false; if (G && cap > .01) { const tenu = av < .04 && Ff > Math.abs(Fg) + Math.min(cap, 400) * Math.abs(G); const Fext = tenu ? 0 : Fg - (av > .04 ? sv * Ff : 0); Tc = tenu ? (this.w / dt + Te / J) * J : ((this.w - this.v * G) / dt + Te / J - Fext * G / M) / (1 / J + G * G * .93 / M); Tc = borne(Tc, -cap, cap); bloque = tenu; }
      this.w = Math.max(0, this.w + (Te - Tc) / J * dt); let Fr = Tc * G * .93; const Fm = M * m * g * .62; if (Math.abs(Fr) > Fm) { this.patine = borne((Math.abs(Fr) - Fm) / 2500); Fr = Math.sign(Fr) * Fm; }
      const vs = this.v + (Fr + Fg) / M * dt, d = Ff / M * dt; this.v = Math.abs(vs) <= d ? 0 : vs - Math.sign(vs) * d; if (this.v === 0 && Math.abs(Fr + Fg) > Ff) this.v = vs - Math.sign(vs) * d;
      this.gliss = G && cap > 5 ? Math.abs(this.w - this.v * G) : 0;
      if (this.moteur && this.w * TR < 430 && this.demar <= 0) { this.moteur = false; this.secoue = 1; this.w = 0; this.evt('calage'); }
      if (!this.moteur && G && cap > 60 && Math.abs(this.v) > 3.2 && this.w * TR > 700 && !this.panne && this.demar <= 0 && this.tCale !== 1) { this.moteur = true; this.evt('tourne'); }
    }
    this.regime = Math.max(0, this.w * TR); this.rap = rp < 0 ? 'R' : rp === 0 ? 'N' : String(rp); this.marche = rp < 0 ? -1 : 1;
  }
  diriger(dt, c, m, g) { // plus la vitesse monte, moins les roues tournent
    const av = Math.abs(this.v); let dir = c.dir; if (this.panne === 'pneu-avant') dir = borne(dir + .28 * Math.min(1, av / 12), -1, 1); if (this.panne === 'direction') dir *= .45; if (this.bloc) dir *= .12;
    const bmax = Math.min(.60, Math.max(.022, Math.atan(this.emp * (m * g * 1.12) / Math.max(av * av, 4)) * 1.25)), cible = -dir * bmax, vb = 2.6 / (1 + av * .035); this.br += borne(cible - this.br, -vb * dt, vb * dt);
    const rl = this.v * Math.tan(this.br) / (this.emp * (1 + av * av * .0011)), pris = Math.abs(this.ax * .85), lim = Math.sqrt(Math.max((m * g) ** 2 - pris ** 2, (m * g * .35) ** 2)) / Math.max(av, 1); const rr = borne(rl, -lim, lim); this.glisse = av > 3 ? borne((Math.abs(rl) - lim) / lim) : 0; this.r += (rr - this.r) * Math.min(1, dt * (m > .5 ? 11 : 5));
    let der = (this.vent ?? 0) * borne(av / 12) + this.glisse * Math.sign(rl) * av * (m < .4 ? .16 : .05); if (this.fm > .75 && av > 5) { this.tete = (this.tete ?? 0) + dt; der += (Math.abs(this.br) > .02 ? Math.sign(rl) * .10 : Math.sin(this.tete * 2.1) * .05) * av; } else this.tete = 0; this.lat += (der - this.lat) * Math.min(1, dt * (m > .5 ? 6 : 1.6));
    this.a += this.r * dt; const s = Math.sin(this.a), k = Math.cos(this.a); this.x += (-s * this.v + k * this.lat) * dt; this.z += (-k * this.v - s * this.lat) * dt;
  }
  coins(o = 0) { const s = Math.sin(this.a), c = Math.cos(this.a), L = this.L / 2 + o, l = this.l / 2 + o * .5; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => [this.x + u * l * c + w * L * s, this.z - u * l * s + w * L * c]); }
}
// rectangles orientés : recouvrement et vecteur de sortie
export function choc(A, B) { let best = 1e9, n = null; for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], ax = -(q[1] - p[1]), az = q[0] - p[0], l = Math.hypot(ax, az) || 1, ux = ax / l, uz = az / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of A) { const d = x * ux + z * uz; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const [x, z] of B) { const d = x * ux + z * uz; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } const r = Math.min(a1, b1) - Math.max(a0, b0); if (r <= 0) return null; if (r < best) { best = r; const s = (a0 + a1) < (b0 + b1) ? -1 : 1; n = [ux * s, uz * s, r]; } } return n; }
export const boiteV = (x, z, a, L, l) => { const s = Math.sin(a), c = Math.cos(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => [x + u * l / 2 * c + w * L / 2 * s, z - u * l / 2 * s + w * L / 2 * c]); };
