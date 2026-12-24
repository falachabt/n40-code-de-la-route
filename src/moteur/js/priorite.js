// Moteur de priorité : qui doit céder le passage à qui, à une intersection.
// Il sert à fabriquer les questions « Carrefours » et à vérifier leurs réponses.
import { trajectoire, sortie, alea } from './geometrie.js';
const ADROITE = { S: 'E', E: 'N', N: 'W', W: 'S' };           // bras d'où viennent les véhicules à ma droite
const FACE = { S: 'N', N: 'S', E: 'W', W: 'E' };
const RANG = { prio: 2, vert: 2, egal: 1, cede: 0, stop: 0, rouge: -1 };
const cc = new Map();
export function conflit(a, b) {
  if (a.bras === b.bras) return false;
  const k = a.bras + a.mv + b.bras + b.mv; if (cc.has(k)) return cc.get(k);
  const f = v => trajectoire(v.bras, v.mv, 8, 12); let r = sortie(a.bras, a.mv) === sortie(b.bras, b.mv);
  if (!r) { const A = f(a), B = f(b); r = A.some(p => B.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5)); }
  cc.set(k, r); return r;
}
// Raison pour laquelle a cède à b : null si a n'a pas à céder.
export function cede(a, b, st) {
  if (!conflit(a, b)) return null; const ra = RANG[st[a.bras]], rb = RANG[st[b.bras]];
  if (rb < 0) return null; if (ra < 0) return 'rouge';
  if (ra !== rb) return ra < rb ? st[a.bras] : null;
  if (FACE[a.bras] === b.bras) return a.mv === 'G' && b.mv !== 'G' ? 'gauche' : null;
  if (ra === 2 && st[a.bras] === 'vert') return null;
  return ADROITE[a.bras] === b.bras ? 'droite' : null;
}
export function ordre(L, st) {
  let reste = [...L]; const vagues = [];
  while (reste.length) { const v = reste.filter(a => st[a.bras] !== 'rouge' && !reste.some(b => b !== a && cede(a, b, st))); if (!v.length) return null; vagues.push(v); reste = reste.filter(x => !v.includes(x)); if (reste.every(x => st[x.bras] === 'rouge')) break; }
  return vagues;
}
const NOM = {
  'voiture rouge': ['la voiture rouge', 'à la voiture rouge', 'f'], 'voiture jaune': ['la voiture jaune', 'à la voiture jaune', 'f'], 'camion vert': ['le camion vert', 'au camion vert', 'm'],
  'utilitaire orange': ['la camionnette orange', 'à la camionnette orange', 'f'], 'moto noir': ['la moto', 'à la moto', 'f'], 'bus blanc': ['le bus', 'au bus', 'm']
};
export const nom = v => v.moi ? ['moi', 'à moi', 'm'] : NOM[v.k + ' ' + v.c];
const MV = { T: 'va tout droit', D: 'tourne à droite', G: 'tourne à gauche' }, MOI = { T: 'Je vais tout droit', D: 'Je tourne à droite', G: 'Je tourne à gauche' };
const Maj = s => s[0].toUpperCase() + s.slice(1);
const REGIMES = [
  { n: 'droite', st: { S: 'egal', E: 'egal', N: 'egal', W: 'egal' }, sg: [], r: 'R415-5' },
  { n: 'stop', st: { S: 'stop', N: 'stop', E: 'prio', W: 'prio' }, sg: [['AB4', 'S'], ['AB4', 'N'], ['AB2', 'E'], ['AB2', 'W']], lg: { S: 'stop', N: 'stop' }, r: 'R415-6' },
  { n: 'cede', st: { S: 'cede', N: 'cede', E: 'prio', W: 'prio' }, sg: [['AB3a', 'S'], ['AB3a', 'N'], ['AB2', 'E'], ['AB2', 'W']], lg: { S: 'cede', N: 'cede' }, r: 'R415-7' },
  { n: 'prio', st: { S: 'prio', N: 'prio', E: 'cede', W: 'cede' }, sg: [['AB2', 'S'], ['AB2', 'N'], ['AB3a', 'E'], ['AB3a', 'W']], lg: { E: 'cede', W: 'cede' }, r: 'R415-7' },
  { n: 'feu', st: { S: 'vert', N: 'vert', E: 'rouge', W: 'rouge' }, fx: { S: 'vert', N: 'vert', E: 'rouge', W: 'rouge' }, lg: { S: 'feu', N: 'feu', E: 'feu', W: 'feu' }, r: 'R415-4' }
];
export function carrefour(graine) {
  const al = alea(graine * 7919 + 13), pick = L => L[Math.floor(al() * L.length)];
  for (let essai = 0; essai < 200; essai++) {
    const R = pick(REGIMES), n = al() > .45 ? 2 : 1 + (al() > .7 ? 2 : 0), bras = ['E', 'N', 'W'].map(x => [al(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, n), K = Object.keys(NOM).map(x => [al(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const moi = { moi: 1, bras: 'S', mv: pick('TDG') }, L = bras.map((b, i) => { const [k, c] = K[i].split(' '); return { k, c, bras: b, mv: pick('TTDG') }; });
    const T = [moi, ...L];
    if (T.some(a => T.some(b => a !== b && FACE[a.bras] === b.bras && a.mv === 'G' && b.mv === 'G'))) continue; // croisement à l'indonésienne : écarté
    if (T.some(v => v.mv !== 'T' && ['bus', 'camion'].includes(v.k) && v.mv === 'D' && false)) continue;
    const V = ordre(T, R.st); if (!V) continue;
    const dus = L.filter(b => cede(moi, b, R.st)); if (!dus.length && al() > .45) continue;
    if (R.n === 'feu' && !L.some(v => v.bras === 'N')) continue;
    if (!L.some(b => conflit(moi, b) || cede(b, moi, R.st)) && al() > .1) continue;
    return { regime: R, moi, L, vagues: V, dus, graine };
  }
}
// Un seul véhicule : deux « Oui » et deux « Non », chacun avec sa raison. Une seule raison est juste, les autres contredisent la règle ou l'image.
function ouiNon(R, moi, v, oui, al) {
  const il = nom(v)[2] === 'f' ? 'elle' : 'il', r = cede(moi, v, R.st), S = R.st.S, V = R.st[v.bras], e = il === 'elle' ? 'e' : '';
  const juste = oui ? { droite: `Oui, ${il} arrive de ma droite`, gauche: 'Oui, je tourne à gauche devant ' + (e ? 'elle' : 'lui'), stop: "Oui, j'ai un stop", cede: "Oui, j'ai un cédez-le-passage" }[r]
    : !conflit(moi, v) ? 'Non, nos trajectoires ne se croisent pas' : V === 'rouge' ? `Non, ${il} est arrêté${e} au feu rouge` : V === 'cede' && S !== 'cede' ? `Non, ${il} a un cédez-le-passage` : v.mv === 'G' && v.bras === 'N' ? `Non, ${il} tourne à gauche devant moi` : `Non, ${il} arrive de ma gauche`;
  const oF = [v.bras === 'E' && `Oui, ${il} arrive de ma droite`, v.bras === 'N' && moi.mv === 'G' && !oui && 'Oui, je tourne à gauche', v.bras === 'N' && moi.mv !== 'G' && `Oui, ${il} arrive en face`, v.bras === 'W' && `Oui, ${il} arrive de ma gauche`, oui && `Oui, mais seulement ${e ? 'si elle' : "s'il"} arrive avant moi`, ['bus', 'camion', 'utilitaire'].includes(v.k) ? "Oui, le plus gros véhicule passe d'abord" : "Oui, le plus rapide passe d'abord"];
  const nF = [oui && moi.mv === 'T' && 'Non, je vais tout droit', oui && moi.mv === 'D' && 'Non, je tourne à droite', oui && moi.mv === 'G' && 'Non, mon clignotant est mis', oui && v.bras === 'W' && `Non, ${il} arrive de ma gauche`, oui && v.bras === 'N' && `Non, ${il} arrive en face`, "Non, le premier arrivé passe d'abord"];
  // Une raison qui suffirait à elle seule n'est jamais proposée comme fausse réponse.
  const vraie = t => t === juste || (r === 'stop' || r === 'cede') && /ma droite|ma gauche|en face/.test(t) && /^Oui/.test(t);
  const deux = L => L.filter(t => t && !vraie(t)), a = [juste, ...(oui ? [...deux(oF).slice(0, 1), ...deux(nF).slice(0, 2)] : [...deux(oF).slice(0, 2), ...deux(nF).slice(0, 1)])];
  const T = a.map(t => [al(), t]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return { a: T, ok: [T.indexOf(juste)] };
}
export function question(graine) {
  const Q = carrefour(graine), { regime: R, moi, L, vagues, dus } = Q;
  const phrases = L.slice().sort((a, b) => 'ENW'.indexOf(a.bras) - 'ENW'.indexOf(b.bras)).map(v => `${nom(v)[0]} ${MV[v.mv]}`);
  const debut = `${MOI[moi.mv]}. ${Maj(phrases.length > 1 ? phrases.slice(0, -1).join(', ') + ' et ' + phrases.at(-1) : phrases[0])}.`;
  const strict = vagues.length === L.length + 1 && vagues.every(v => v.length === 1) && L.length >= 2;
  const scene = { r: 'x', env: 'ville', sg: R.sg, fx: R.fx, lg: R.lg, cg: moi.mv === 'T' ? undefined : moi.mv, v: L.map(v => [v.k, v.c, v.bras, v.mv]), graine: graine % 97 + 3, ordre: vagues.map(w => w.map(v => v.moi ? 'S' : v.bras)), mvS: moi.mv, cam: 'pov' };
  const raison = v => { const r = cede(moi, v, R.st), [n, , g] = nom(v), il = g === 'f' ? 'elle' : 'il', D = { E: 'de ma droite', W: 'de ma gauche', N: "d'en face" }[v.bras];
    if (r === 'droite') return `${Maj(n)} arrive ${D} : sans signalisation, je lui cède le passage.`;
    if (r === 'gauche') return `${Maj(n)} arrive en face. Je tourne à gauche et je coupe sa trajectoire, donc je lui cède le passage.`;
    if (r === 'stop') return `J'ai un stop : je m'arrête et je cède le passage à ${n}${v.bras === 'N' ? '' : `, qui arrive ${D} sur la route prioritaire`}.`.replace('à le ', 'au ');
    if (r === 'cede') return `J'ai un cédez-le-passage : je laisse passer ${n}, qui arrive ${D} sur la route prioritaire.`;
    if (!conflit(moi, v)) return `${Maj(n)} ne croise pas ma trajectoire.`;
    if (R.st[v.bras] === 'rouge') return `${Maj(n)} est arrêté${g === 'f' ? 'e' : ''} au feu rouge.`;
    if (R.st[v.bras] === 'cede' && R.st.S === 'cede') return `${Maj(n)} a aussi un cédez-le-passage, mais ${il} tourne à gauche devant moi : c'est ${il === 'elle' ? 'elle' : 'lui'} qui me laisse passer.`;
    if (R.st[v.bras] === 'cede') return `${Maj(n)} a un cédez-le-passage : c'est ${il === 'elle' ? 'elle' : 'lui'} qui me laisse passer.`;
    if (R.st[v.bras] === 'stop') return `${Maj(n)} a aussi un stop, et ${il} me laisse passer${v.mv === 'G' ? " parce qu'" + il + ' tourne à gauche' : ''}.`;
    if (v.mv === 'G' && v.bras === 'N') return `${Maj(n)} tourne à gauche devant moi : c'est ${il === 'elle' ? 'elle' : 'lui'} qui me cède le passage.`;
    return `${Maj(n)} arrive de ma gauche : c'est ${il === 'elle' ? 'elle' : 'lui'} qui me cède le passage.`; };
  const base = { id: 'K' + graine, t: 'L', v: scene, ref: R.r, le: 'L3', gen: 1 };
  if (strict && graine % 2) {
    const txt = o => o.map((v, i) => i ? nom(v)[0] : Maj(nom(v)[0])).join(', puis '), juste = vagues.flat(), al = alea(graine + 5), S = new Set([txt(juste)]), rep = [txt(juste)];
    for (let i = 0; i < 60 && rep.length < 4; i++) { const p = txt([...juste].map(x => [al(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])); if (!S.has(p)) { S.add(p); rep.push(p); } }
    return { ...base, q: `${debut} Dans quel ordre passons-nous ?`, a: rep, ok: [0], x: `Ordre de passage : ${txt(juste).toLowerCase()}. ` + L.map(raison).join(' ') };
  }
  const T = L.map(v => Maj(nom(v)[1])), a = [...T, 'À aucun de ces véhicules'], ok = dus.length ? L.map((v, i) => dus.includes(v) ? i : -1).filter(i => i >= 0) : [L.length];
  if (L.length === 1) return { ...base, q: `${debut} Je cède le passage ${nom(L[0])[1]} :`, ...ouiNon(R, moi, L[0], dus.length > 0, alea(graine + 11)), x: raison(L[0]) };
  return { ...base, q: `${debut} Je dois céder le passage :`, a, ok, x: L.map(raison).join(' ') };
}
