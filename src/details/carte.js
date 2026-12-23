// Quelle notion explique quelle question. Léger : chargé avec la correction. Le contenu, lui, n'arrive qu'à l'ouverture.
const LOTS = {
  p: () => import('./notions/priorites.js'),
  f: () => import('./notions/feux.js'),
  g: () => import('./notions/giratoires.js'),
  d: () => import('./notions/dangers.js')
};
// « lot.notion/exemple à montrer en premier » : questions, par leçon et identifiant.
const RANGS = `
p.droite L3.2jxpzc L3.147w5e5 L3.12ukmr3 L3.mziig3 L3.drbc5k
p.droite/gauche L3.hyjylo U5.1x70lqt
p.droite/velo L3.ir0c2x
p.droite/trot L3.7caol0
p.stop L3.1j6e338 L2.1e0i2x D3.19o08xg
p.cede L3.hjb6m0
p.cede/vide L3.59wmpe L2.ntxivn
p.prioritaire L3.1lsa88r L3.1mw8n0n
p.gauche L3.dblanq L3.130h9hp L4.9jijyq
p.gauche/moto U3.1t118cc
p.adroite L3.149of3r L4.1lwkars
p.sortie L3.1rfh69r
p.sortie/chemin L3.1dginon
p.tram L3.17f5qvy
p.pente L3.4qvkj0 R4.lknhfk
p.degager L3.ldgpfw L4.pys5n3
f.tricolore L4.1ijl90 L4.1mmuw8v
f.tricolore/pres L4.iscse6
f.panne L4.1nklxsi L4.kypiub
f.fleche L4.zcvfzd
f.m12 L4.1a8jdzp
f.agent L4.1tud85d L1.1acielk
f.agent/passe L4.82towc
f.vertPieton L4.7k4azo U1.dvfct5
f.sas L4.1y1l7di L2.1roqxqd
g.entrer L5.eup5or L5.1vqqj85 L5.1yrcg94
g.entrer/velo L5.o1slkp
g.entrer/place L5.ighhk3
g.sortir/droite L5.1hghni1
g.sortir/face L5.mpcmx3
g.sortir/gauche L5.lw4hvb
g.sortir/tour L5.1454v44 L5.l0263p
d.danger/formes L1.1i3o61s
d.danger L1.1c2vzwi
d.danger/ville L1.11r0gat`;
const PANNEAUX = `
d.danger A1a A1b A1c A1d A2a A2b A3 A3a A3b A4 A6 A7 A8 A9b A13a A13b A14 A15a1 A15b A15c A16 A17 A18 A19 A20 A21 A23 A24
p.droite AB1
p.stop AB4 AB5
p.cede AB3a AB3b
p.prioritaire AB2 AB6 AB7
g.entrer AB25
f.m12 M12a M12b`;
const lire = (t, avant = '') => Object.fromEntries(t.trim().split('\n').flatMap(l => { const [n, ...q] = l.split(' '); return q.map(x => [avant + x, n]); }));
const CARTE = { ...lire(RANGS), ...lire(PANNEAUX, 'P') };
const regime = q => q.v.fx ? (q.v.mvS === 'G' || q.v.v.some(v => v[2] === 'N' && v[3] === 'G') ? 'p.gauche' : 'f.tricolore') : ({ AB4: 'p.stop', AB3a: 'p.cede', AB2: 'p.prioritaire' })[q.v.sg?.find(s => s[1] === 'S')?.[0]] ?? 'p.droite';   // carrefours calculés
export function notionDe(q) {
  const c = CARTE[q.id] ?? (q.gen ? regime(q) : ''), [n, film] = c.split('/'); return n ? { n, film } : null;
}
export const charger = n => { const [l, k] = n.split('.'); return LOTS[l]().then(m => { const N = m.default[k]; if (!N) throw new Error(n); return N; }); };
export { CARTE };
