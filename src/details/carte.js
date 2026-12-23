// Quelle notion explique quelle question. Léger : chargé avec la correction. Le contenu, lui, n'arrive qu'à l'ouverture.
const LOTS = {
  p: () => import('./notions/priorites.js'),
  f: () => import('./notions/feux.js'),
  g: () => import('./notions/giratoires.js'),
  d: () => import('./notions/dangers.js'),
  i: () => import('./notions/interdits.js'),
  l: () => import('./notions/lieux.js')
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
d.danger/ville L1.11r0gat
i.interdit/formes L1.kplcbj
i.interdit/duree L1.1romjus
i.obligation/formes L1.x9qrbi
l.info/formes L1.1ry564s
l.chantier L1.fjwroz L9.1toop3q L9.1tlqjzi
l.chantier/priorite L9.1e290kw
l.chantier/lignes L9.1i1es28
l.chantier/=AK22 L9.6lfsj
l.chantier/=AK30 L9.kuzfh2
l.chantier/=AK17 L9.1txvxxk L9.1pspott
l.chantier/=K10 L9.qaeq96
l.chantier/=KD22D L9.18kn5bt
l.chantier/=K5c L9.1gjb4aj
l.chantier/=AK32 L9.1ynn4vq
i.fin/=B31 L1.5w2xg8
i.fin L1.1g9brc3
l.zone L1.u4e37a
l.zone/ville L1.rzwotf
l.zone/=EB20 L1.s5ve59`;
const PANNEAUX = `
i.interdit B0 B1 B2a B2b B2c B3 B3a B4 B5a B5b B5c B7a B7b B8 B9a B9b B9c B9d B9e B9f B9g B9h B9i B10a B11 B12 B13 B13a B14 B16 B17 B18a B18b B18c
i.statPanneau B6a1 B6a2 B6a3 B6d
i.obligation B21-1 B21-2 B21a1 B21a2 B21b B21c1 B21c2 B21d1 B21d2 B21e B22a B22b B22c B25 B26 B27a B27b
i.fin B31 B33 B34 B35 B40 B41 B42 B43 B44 B45 C108 C112 C114 C208
l.zone EB10 EB20 B30 B51 B52 B53 B54 B55 B56 B57 B58 B59 B6b1 B6b3 B6b4 B50a
l.info C1a C1b C1c C4a C4b C5 C6 C8 C12 C13a C13b C13c C13d C20a C20c C24a1 C24c C26a C27 C28 C107 C111 C113 C115 C207
l.service C62 C64a C64b C64d CE1 CE2a CE14 CE15e CE15h CE17 CE23 SR3a SR3d
l.etroit B15 C18
l.chantier AK5 AK3 AK4 AK2 AK14 AK17 AK22 AK30 AK31 AK32 KC1 KC1b KD42 KD22D KD62 KD69 KM1 KM2 KM9 K5a K5c K8 K2 K1 K10
l.plaque M1 M2 M3b M4d1 M4f M4g M5 M6a M6c M6h M7 M8a M8b M8c M9v M11b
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
