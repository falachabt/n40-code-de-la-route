// Garder le jeu fluide sur n'importe quel téléphone : on mesure la durée des images et on allège tout seul, sans rien demander.
// q : finesse de l'image (1 à .45) ; pal : 1 = moins de monde et rétroviseurs plus lents, 2 = encore moins, et décor détaillé seulement tout près.
const CLE = 'n40-jeu-fluide', BAS = .45;
export class Fluide {
  constructor(garde = true) { this.q = 1; this.pal = 0; this.em = 16; this.t = 0; this.n = 0; this.monte = 0; this.garde = garde; try { const m = garde && JSON.parse(localStorage.getItem(CLE)); if (m && m.q >= BAS && m.q <= 1) { this.q = m.q; this.pal = Math.min(2, Math.max(0, m.pal | 0)); } } catch { } }
  // renvoie vrai quand un réglage change
  image(ms) {
    if (ms > 1500) return false; ms = Math.min(ms, 250);      /* retour d'un autre onglet : on ne compte pas ; très lent : on compte */
    const k = Math.min(.25, Math.max(.05, ms / 400)); this.em += (ms - this.em) * k; this.ec = (this.ec ?? 3) + (Math.abs(ms - this.em) - (this.ec ?? 3)) * k; this.t += ms; if (this.t < (this.em > 45 ? 900 : 1500)) return false; this.t = 0; const e = this.em; this.n++; if (this.fige && e < 38) return false; this.fige = 0; let ch = false;
    if (e > 24) { if (this.haut && this.n - this.haut < 6) this.monte = 9; /* on vient de remonter pour rien : on n'y revient plus */ if (this.q > BAS) { this.q = Math.max(BAS, this.q * (e > 60 ? .62 : e > 40 ? .78 : .88)); ch = true; } else if (this.pal < 2 && (e > 28)) { this.pal++; ch = true; } else if (this.pal === 2 && e > 31 && e < 36 && this.ec < 2.5) { this.fige = 1; this.q = .8; this.pal = 0; ch = true; } /* pile 30 images par seconde quoi qu'on enlève : c'est le téléphone qui bride (batterie), pas le jeu */ this.calme = 0; }
    else if (e < 17.8 && ++this.calme > 3 && this.monte < 6) { this.calme = 0; if (this.pal) { this.pal--; this.monte++; this.haut = this.n; ch = true; } else if (this.q < 1) { this.q = Math.min(1, this.q * 1.08); this.monte++; this.haut = this.n; ch = true; } }
    if (ch && this.garde) try { localStorage.setItem(CLE, JSON.stringify({ q: +Math.max(BAS, this.q).toFixed(2), pal: this.pal })); } catch { }
    return ch;
  }
  get monde() { return [this.q < .7 ? .8 : 1, .6, .4][this.pal]; }
  get retros() { return [this.q < .75 ? 3 : 2, 5, 8][this.pal]; }
  get loin() { return [this.q < .7 ? 60 : 85, 50, 38][this.pal]; }
}
