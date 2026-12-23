// Raconte n'importe quel carrefour : qui passe, dans quel ordre, et pourquoi. L'ordre vient du même calcul que la bonne réponse (moteur/js/priorite.js).
import { conflit, cede, ordre } from '../moteur/js/priorite.js';
const DROITE = { S: 'E', E: 'N', N: 'W', W: 'S' }, FACE = { S: 'N', N: 'S', E: 'W', W: 'E' }, Maj = s => s[0].toUpperCase() + s.slice(1);
const NOMS = { 'utilitaire orange': ['la camionnette orange', 1], 'moto noir': ['la moto', 1], 'bus blanc': ['le bus', 0], 'velo vert': ['le vélo', 0], 'trottinette violet': ['la trottinette', 1], 'tram vert': ['le tram', 0], 'camion vert': ['le camion vert', 0], 'tracteur vert': ['le tracteur', 0], 'ambulance blanc': ['l’ambulance', 1], 'voiture gris': ['la voiture grise', 1], 'voiture noir': ['la voiture noire', 1], 'voiture blanc': ['la voiture blanche', 1] };
export const nommer = v => v.moi ? ['moi', 0] : NOMS[v.k + ' ' + v.c] ?? [(v.k === 'voiture' ? 'la voiture ' : 'le ' + v.k + ' ') + v.c, v.k === 'voiture' ? 1 : 0];
const court = v => v.moi ? 'Moi' : Maj(v.k === 'voiture' ? v.c : { utilitaire: 'camionnette', velo: 'vélo', moto: 'moto', bus: 'bus', camion: 'camion', trottinette: 'trottinette', tram: 'tram', tracteur: 'tracteur' }[v.k] ?? v.k);
const de = n => n.startsWith('le ') ? 'du ' + n.slice(3) : 'de ' + n, a = n => n.startsWith('le ') ? 'au ' + n.slice(3) : 'à ' + n;
const liste = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' et ' + L.at(-1);

// Régime de chaque bras d'après les panneaux et les feux de la scène.
export function regimes(sp) {
  const st = { S: 'egal', E: 'egal', N: 'egal', W: 'egal' };
  if (sp.fx) for (const b in st) st[b] = sp.fx[b] === 'vert' ? 'vert' : sp.fx[b] ? 'rouge' : st[b]; else for (const [c, b] of sp.sg ?? []) if (st[b]) st[b] = c === 'AB4' ? 'stop' : /^AB3/.test(c) ? 'cede' : /^AB[26]$/.test(c) ? 'prio' : st[b];
  const bas = Object.values(st).some(x => x === 'stop' || x === 'cede'), haut = Object.values(st).includes('prio'); if (!sp.fx) for (const b in st) if (st[b] === 'egal') { if (bas) st[b] = 'prio'; else if (haut) st[b] = FACE[b] && st[FACE[b]] === 'prio' ? 'prio' : 'cede'; }
  return st;
}
export function acteurs(sp) { return [{ moi: 1, bras: 'S', mv: sp.mvS ?? sp.cg ?? 'T' }, ...(sp.v ?? []).filter(v => 'SNEW'.includes(v[2])).map(([k, c, bras, mv = 'T']) => ({ k, c, bras, mv }))]; }
const VERBE = { T: ['vais tout droit', 'va tout droit'], D: ['tourne à droite', 'tourne à droite'], G: ['tourne à gauche', 'tourne à gauche'] };
const REGLE = { egal: 'Aucun panneau, aucun feu : c’est la **priorité à droite**.', stop: 'J’ai un **stop** : je m’arrête toujours, puis je laisse passer la route prioritaire.', cede: 'J’ai un **cédez-le-passage** : je laisse passer la route prioritaire.', prio: 'Le panneau dit que je suis **prioritaire** : ceux des côtés m’attendent.', vert: 'Mon feu est **vert**. Ceux des côtés ont le rouge.', rouge: 'Mon feu est **rouge** : j’attends.' };
const pourquoi = (r, w, v) => {                            // pourquoi w attend v
  const [n, f] = nommer(v), moi = w.moi, sujet = moi ? 'J’attends' : Maj(nommer(w)[0]) + ' attend', lui = v.moi ? 'j’arrive' : n + ' arrive', ma = moi ? 'ma' : 'sa';
  if (r === 'droite') return `${sujet} : ${lui} à ${ma} droite.`;
  if (r === 'gauche') return moi ? `J’attends : je tourne à gauche et je coupe la route ${de(n)}, qui arrive en face.` : `${sujet} : en tournant à gauche, ${nommer(w)[1] ? 'elle' : 'il'} coupe ${v.moi ? 'ma route' : 'la route ' + de(n)}.`;
  if (r === 'rouge') return moi ? 'J’attends : mon feu est rouge.' : `${sujet} au feu rouge.`;
  return `${sujet} : ${moi ? 'j’ai' : (nommer(w)[1] ? 'elle' : 'il') + ' a'} un ${r === 'stop' ? 'stop' : 'cédez-le-passage'}.`;
};
const libre = (v, reste, st, passes) => {                  // pourquoi v peut y aller ; passes : ceux qui sont déjà passés
  const f = nommer(v)[1], il = f ? 'elle' : 'il', [suj, sa, son] = v.moi ? ['J’y vais', 'ma', 'mon'] : [Maj(nommer(v)[0]) + ' y va', 'sa', 'son'], R = st[v.bras], avant = passes.map(b => cede(v, b, st)).filter(Boolean);
  if (avant.includes('gauche') && !avant.includes('droite') && !/stop|cede/.test(avant.join())) return `${suj} : plus personne en face.`;
  if (R === 'egal') { const d = reste.find(x => x.bras === DROITE[v.bras]); return d && !conflit(v, d) ? `${suj} : ${d.moi ? 'je suis' : nommer(d)[0] + ' est'} à ${sa} droite, mais ${v.moi || d.moi ? 'nos' : 'leurs'} chemins ne se croisent pas.` : `${suj} : ${avant.length ? 'plus personne' : 'personne'} à ${sa} droite.`; }
  if (R === 'prio') return `${suj} : ${v.moi ? 'je suis' : il + ' est'} sur la route prioritaire.`;
  if (R === 'vert') return `${suj} : ${son} feu est vert.`;
  if (reste.some(x => x !== v && st[x.bras] === 'prio')) return `${suj} : ${v.moi ? 'mon' : 'son'} chemin ne croise pas ${reste.filter(x => st[x.bras] === 'prio').length > 1 ? 'ceux des véhicules prioritaires' : 'celui ' + de(nommer(reste.find(x => st[x.bras] === 'prio'))[0])}.`;
  return `${suj} : la route prioritaire est libre.`;
};
export function raconter(sp) {
  const st = regimes(sp), L = acteurs(sp), W = ordre(L, st); if (!W) return null; const vus = L.filter(v => !v.moi), B = L.map(v => v.bras), arrive = Object.fromEntries(L.map(v => [v.bras, 'ligne'])), noms = Object.fromEntries(L.map(v => [v.bras, court(v)]));
  const phrase = `Je ${VERBE[L[0].mv][0]}. ${Maj(liste(vus.map(v => `${nommer(v)[0]} ${VERBE[v.mv][1]}`)))}.`;
  const E = [{ t: 'La situation', x: `${phrase} ${REGLE[st.S]}`, cam: 'pov', va: { S: 13.5, ...Object.fromEntries(vus.map(v => [v.bras, 'ligne'])) } }];
  const paires = []; for (const p of L) for (const q of L) if (p.bras < q.bras && conflit(p, q) && st[p.bras] !== 'rouge' && st[q.bras] !== 'rouge') paires.push([p, q]);
  E.push({ t: 'Qui coupe la route de qui ?', x: paires.length ? `Les flèches montrent où chacun va. ${paires.length > 1 ? 'Là où elles se touchent, l’un des deux doit attendre' : 'Elles se touchent : l’un des deux doit attendre'}.` : 'Les flèches montrent où chacun va. Aucune ne se touche : personne ne gêne personne.', cam: 'drone', trace: B.filter(b => st[b] !== 'rouge'), va: { S: 'ligne' }, dit: noms, ...(paires.length ? { croise: paires.map(p => p.map(v => v.bras)) } : {}) });
  const passes = []; let reste = [...L]; W.forEach((v, i) => {
    const apres = reste.filter(x => !v.includes(x)), att = apres.map(w => { const c = reste.find(b => b !== w && v.includes(b) && cede(w, b, st)) ?? reste.find(b => b !== w && cede(w, b, st)); return c || st[w.bras] === 'rouge' ? pourquoi(st[w.bras] === 'rouge' ? 'rouge' : cede(w, c, st), w, c ?? v[0]) : ''; }).filter(Boolean);
    const quoi = v.length > 1 ? v.some(x => x.moi) ? `${Maj(liste([...v.filter(x => !x.moi).map(x => nommer(x)[0]), 'moi']))}, nous passons` : `${Maj(liste(v.map(x => nommer(x)[0])))} passent` : v[0].moi ? 'Je passe' : `${Maj(nommer(v[0])[0])} passe`;
    E.push({ t: quoi + (W.length < 2 ? '' : i === 0 ? ' en premier' : i === W.length - 1 && i > 1 ? ' en dernier' : ' ensuite'), x: [...v.map(x => libre(x, reste, st, passes)), ...(i === 0 || apres.length < 2 ? att : att.slice(0, 1))].join(' '), cam: 'drone', trace: v.map(x => x.bras), va: Object.fromEntries(v.map(x => [x.bras, 'passe'])), dit: { ...Object.fromEntries(apres.map(x => [x.bras, 'stop:' + (x.moi ? 'J’attends' : 'Attend')])), ...Object.fromEntries(v.map(x => [x.bras, 'va:' + (i + 1)])) } }); reste = apres; passes.push(...v);
  });
  return E;
}
// La scène d'une question « carrefour » devient un film.
export const filmDe = q => { const sp = q.v; if (typeof sp !== 'object' || sp.r !== 'x') return null; const etapes = raconter(sp); return etapes && { nom: 'Cette question', scene: { ...sp, cam: 'pov' }, etapes }; };
