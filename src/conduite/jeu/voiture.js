// La voiture du joueur : moteur, freins, adhérence, direction, chocs.
import { borne, ecart } from './reseau.js';
export const ADH = { sec: .86, pluie: .56, brouillard: .74, neige: .24 };       // adhérence des pneus sur la chaussée
export class Voiture {
  constructor() { this.x = this.z = this.a = 0; this.v = 0; this.lat = 0; this.r = 0; this.br = 0; this.L = 4; this.l = 1.75; this.emp = 2.52; this.rap = 'D'; this.regime = 800; this.patine = 0; this.marche = 0; this.arret = 0; this.ax = 0; }
  poser(x, z, a) { Object.assign(this, { x, z, a, v: 0, lat: 0, r: 0, br: 0, marche: 0, ax: 0 }); }
  pas(dt, c, mu, terrain) {
    if (!(dt > 0)) return;
    const g = 9.81, av = Math.abs(this.v); let gaz = c.gaz, fr = c.frein; const m = mu * (terrain === 'herbe' ? .62 : 1);
    if (av < .25) { this.arret += dt; } else this.arret = 0;
    // marche arrière : à l'arrêt, relâcher puis rappuyer sur le frein
    if (this.marche >= 0 && av < .3) { if (fr < .1) this.pretR = 1; if (this.pretR && fr > .35 && gaz < .1) { this.tR = (this.tR ?? 0) + dt; if (this.tR > .22) { this.marche = -1; this.tR = 0; } } else this.tR = 0; } else if (this.marche >= 0) this.pretR = 0;
    if (this.marche < 0 && gaz > .1 && av < .6) { this.marche = 1; this.pretR = 0; }
    let F = 0; if (this.marche < 0) { [gaz, fr] = [fr, gaz]; }
    const pmax = 74000 / 1180, acc = Math.min(4.1, pmax / Math.max(av, 4)) * gaz ** 1.15; const amax = m * g; let trac = Math.min(acc, amax * .62); this.patine = acc > amax * .62 ? borne((acc - amax * .62) / 2.5) : 0; if (this.marche < 0) trac = av > 5.5 ? 0 : trac * .7;
    const sens = this.marche < 0 ? -1 : 1, res = .10 + .0042 * av * av * .32 + (gaz < .05 ? .42 + av * .008 : 0) + (terrain === 'herbe' ? 1.4 : 0), ff = Math.min(fr ** 1.25 * 9.6, amax); this.abs = fr ** 1.25 * 9.6 > amax && av > 1.5 ? 1 : 0;
    const v0 = this.v; this.v += sens * trac * dt; const d = (res * Math.min(1, av / .5) + ff) * dt; this.v = Math.abs(this.v) <= d && (gaz < .03 || fr > .1) ? 0 : this.v - Math.sign(this.v) * Math.min(Math.abs(this.v), d); if (gaz < .03 && fr < .03 && av < 1.4 && sens > 0 && !c.frein) this.v += (1.3 - this.v) * dt * .0;
    this.ax = (this.v - v0) / dt;
    // direction : plus la vitesse monte, moins les roues tournent
    const bmax = Math.min(.60, Math.max(.022, Math.atan(this.emp * (m * g * 1.12) / Math.max(av * av, 4)) * 1.25)), cible = -c.dir * bmax, vb = 2.6 / (1 + av * .035); this.br += borne(cible - this.br, -vb * dt, vb * dt);
    const rl = this.v * Math.tan(this.br) / (this.emp * (1 + av * av * .0011)), pris = Math.hypot(this.ax * .85, 0), lim = Math.sqrt(Math.max((m * g) ** 2 - pris ** 2, (m * g * .35) ** 2)) / Math.max(av, 1); const rr = borne(rl, -lim, lim); this.glisse = av > 3 ? borne((Math.abs(rl) - lim) / lim) : 0; this.r += (rr - this.r) * Math.min(1, dt * (m > .5 ? 11 : 5));
    // dérive de l'arrière quand on dépasse l'adhérence
    const der = this.glisse * Math.sign(rl) * av * (m < .4 ? .16 : .05); this.lat += (der - this.lat) * Math.min(1, dt * (m > .5 ? 6 : 1.6));
    this.a += this.r * dt; const s = Math.sin(this.a), k = Math.cos(this.a); this.x += (-s * this.v + k * this.lat) * dt; this.z += (-k * this.v - s * this.lat) * dt;
    const R = [0, 3.4, 2.0, 1.35, 1.0, .8], kmh = av * 3.6; let n = 1; while (n < 5 && kmh > [0, 22, 42, 68, 98][n]) n++; const cib = 800 + kmh * R[n] * 58 + gaz * 420; this.regime += (cib - this.regime) * Math.min(1, dt * 7); this.rap = this.marche < 0 ? 'R' : 'D';
  }
  coins(o = 0) { const s = Math.sin(this.a), c = Math.cos(this.a), L = this.L / 2 + o, l = this.l / 2 + o * .5; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => [this.x + u * l * c + w * L * s, this.z - u * l * s + w * L * c]); }
}
// rectangles orientés : recouvrement et vecteur de sortie
export function choc(A, B) { let best = 1e9, n = null; for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], ax = -(q[1] - p[1]), az = q[0] - p[0], l = Math.hypot(ax, az) || 1, ux = ax / l, uz = az / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of A) { const d = x * ux + z * uz; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const [x, z] of B) { const d = x * ux + z * uz; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } const r = Math.min(a1, b1) - Math.max(a0, b0); if (r <= 0) return null; if (r < best) { best = r; const s = (a0 + a1) < (b0 + b1) ? -1 : 1; n = [ux * s, uz * s, r]; } } return n; }
export const boiteV = (x, z, a, L, l) => { const s = Math.sin(a), c = Math.cos(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => [x + u * l / 2 * c + w * L / 2 * s, z - u * l / 2 * s + w * L / 2 * c]); };
