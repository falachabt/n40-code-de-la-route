// Les gestes de conduite en boîte manuelle : ce qui cloche, dit une fois, avec le bon réflexe.
export const GESTES = {
  calage: { t: 'Tu as calé', r: 'Relâche plus lentement, avec un peu de gaz. Embraye, puis redémarre.', l: 'partir-manoeuvrer-quitter' },
  craque: { t: 'Embraye d’abord', r: 'On ne change de vitesse que pédale d’embrayage enfoncée, sinon la boîte craque.', l: 'partir-manoeuvrer-quitter' },
  sousregime: { t: 'Le moteur peine', r: 'Tu roules trop lentement pour cette vitesse : rétrograde.', l: 'conduire-en-souplesse' },
  surregime: { t: 'Le moteur hurle', r: 'Passe la vitesse au-dessus : vers 2 500 tours, c’est bien.', l: 'conduire-en-souplesse' },
  patine: { t: 'L’embrayage chauffe', r: 'On ne reste pas à mi-pédale : relâche tout, ou enfonce tout.', l: 'conduire-en-souplesse' },
  freinMain: { t: 'Frein à main serré', r: 'Le voyant rouge est allumé : desserre-le avant de partir.', l: 'partir-manoeuvrer-quitter' },
  roueLibre: { t: 'Tu roules débrayé', r: 'Sans vitesse engagée, plus de frein moteur : la voiture est moins tenue.', l: 'conduire-en-souplesse' },
  recule: { t: 'La voiture recule', r: 'En côte, garde le frein à main jusqu’à sentir la voiture pousser.', l: 'partir-manoeuvrer-quitter' },
  reverse: { t: 'Arrête-toi d’abord', r: 'La marche arrière se passe à l’arrêt complet.', l: 'partir-manoeuvrer-quitter' }
};
export class Gestes {
  constructor() { this.raz(); }
  raz() { this.n = {}; this.tm = {}; this.dern = {}; this.t = 0; this.rec = 0; }
  dire(id) { if (this.t - (this.dern[id] ?? -99) < 7) return; this.dern[id] = this.t; this.n[id] = (this.n[id] ?? 0) + 1; this.sur?.(id, GESTES[id]); }
  tenir(k, on, dt, s) { const v = this.tm[k] = on ? (this.tm[k] ?? 0) + dt : 0; if (v > s) { this.tm[k] = 0; return true; } return false; }
  maj(dt, V, c, pente) {
    this.t += dt; const n = V.tours, av = Math.abs(V.v), eng = V.rapport !== 0, e = V.p < .3; if (!V.moteur) { this.tm = {}; }
    if (this.tenir('sous', V.moteur && eng && V.rapport > 1 && e && n < 1180 && c.gaz > .32, dt, 1.3)) this.dire('sousregime');
    if (this.tenir('sur', V.moteur && n > 4700, dt, 1.4)) this.dire('surregime');
    if (this.tenir('pat', V.moteur && eng && V.p > .3 && V.p < .72 && V.gliss > 45 && c.gaz > .12, dt, 4)) this.dire('patine');
    if (this.tenir('fm', V.fm && V.moteur && eng && c.gaz > .25 && e, dt, 1.1)) this.dire('freinMain');
    if (this.tenir('rl', av > 8.5 && (!eng || V.p > .75), dt, 5)) this.dire('roueLibre');
    const sens = V.rapport < 0 ? -1 : 1; if (pente * sens > .03 && V.v * sens < -.1 && c.frein < .3) { this.rec += Math.abs(V.v) * dt; if (this.rec > .8) { this.rec = 0; this.dire('recule'); } } else if (V.v * sens >= 0) this.rec = 0;
  }
}
