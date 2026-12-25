// L'onglet « Conduire » : les modules, les situations et les résultats gardés dans la progression.
import INDEX from '../conduite/index.json';
import { SLUG_LECON } from './adresses.js';
import { ETAPES } from '../moteur/data/cours.js';
import { pasAvecDefis } from '../moteur/js/defis.js';
/* Le premier chapitre rassemble tous les gestes de la boîte manuelle, démarrage en côte compris. Les situations qu'il ne cite pas restent à leur place. */
const PRISE = ['prise.installer', 'prise.automatique', 'prise.demarrer', 'prise.patinage', 'prise.premiere', 'prise.arreter', 'prise.vitesses', 'prise.retrograder', 'prise.caler', 'manoeuvres.cote', 'manoeuvres.cote-pied', 'prise.pas', 'prise.precision', 'prise.trajectoire', 'prise.commandes', 'prise.urgence', 'prise.quitter'];
const PREMIER = [...PRISE.map(id => INDEX.modules.flatMap(m => m.situations).find(s => s.id === id)).filter(Boolean), ...INDEX.modules.find(m => m.id === 'prise').situations.filter(s => !PRISE.includes(s.id))];
export const MODULES = INDEX.modules.map(m => ({ ...m, situations: m.id === 'prise' ? PREMIER : m.situations.filter(s => !PRISE.includes(s.id)) })), MODULES_PRETS = MODULES.filter(m => m.situations.some(s => s.pret)), MODULES_BIENTOT = MODULES.filter(m => !MODULES_PRETS.includes(m));
export const SITUATIONS = MODULES.flatMap(m => m.situations.map(s => ({ ...s, module: m.id }))), PRETES = SITUATIONS.filter(s => s.pret);
/* La boîte de vitesses que la personne apprend. Elle décide de tout le reste ; tant qu'elle n'a pas répondu, on montre le parcours de la manuelle. */
export const BOITES = { manuelle: ['Manuelle', 'Embrayage et vitesses, dans tous les exercices.'], auto: ['Automatique', 'Pas d’embrayage : les exercices de vitesses sont retirés.'] };
/* En manuelle seulement. « Tout » suit le programme : chaque situation se joue de la façon qu'il conseille. */
export const FACONS = { tout: ['Tout', 'Les gestes d’abord, les règles ensuite.'], geste: ['Les gestes', 'Embrayage et vitesses, sans calcul de points.'], mixte: ['Les deux', 'Les gestes et les règles ensemble, comme en vrai.'] };
const AUTOMATIQUE = 'prise.automatique';
export const reglage = (reg = {}) => ({ b: reg.boite === 'auto' ? 'auto' : 'manuelle', f: reg.boite !== 'auto' && FACONS[reg.facon] ? reg.facon : 'tout', choisie: !!BOITES[reg.boite] });
/* Les façons du jeu possibles avec cette boîte, la conseillée d'abord : « code » est l'automatique, « geste » et « mixte » la manuelle. Vide : la situation n'a pas de sens avec cette boîte. */
const faconsDe = (s, b) => { if (b === 'auto') return s.facons.filter(f => f === 'code'); if (s.id === AUTOMATIQUE) return []; const F = s.facons.filter(f => f !== 'code'); return s.facons[0] === 'code' ? [...new Set(['mixte', ...F])] : F; };
/* La façon choisie si la situation l'accepte, sinon celle que le programme conseille. */
export const faconDe = (s, reg) => { const { b, f } = reglage(reg), F = faconsDe(s, b); return F.includes(f) ? f : F[0] ?? s.facons[0]; };
export const faconLibre = reg => { const { b, f } = reglage(reg); return b === 'auto' ? 'code' : f === 'geste' ? 'geste' : 'mixte'; };
export const trouver = id => SITUATIONS.find(s => s.id === id), module = id => MODULES.find(m => m.id === id);
/* Les vraies images du jeu : une par situation, par chapitre à venir, et une pour la conduite libre. « -g » : la grande. */
export const vue = (id, grande) => `/vues/${id}${grande ? '-g' : ''}.webp`;
/* Ce qui se joue avec la boîte choisie, dans tout le programme ou dans un chapitre. */
const pour = reg => { const { b } = reglage(reg); return s => s.pret && faconsDe(s, b).length > 0; };
export const jouables = (reg, id) => (id ? module(id).situations : PRETES).filter(pour(reg));
/* Les situations d'un chapitre à suivre dans l'ordre, pour ce que la personne travaille. Si aucune ne s'y prête, tout le chapitre. */
export const parcours = (id, reg) => { const { b, f } = reglage(reg), L = jouables(reg, id), K = f === 'tout' ? L : L.filter(s => faconsDe(s, b).includes(f)); return K.length ? K : L; };
/* Ce qu'on sait faire à la fin d'un chapitre jouable. */
const PROMESSES = {
  prise: 'À la fin, tu passes les vitesses, tu t’arrêtes sans caler et tu pars en côte.',
  ville: 'À la fin, tu sais qui passe : au feu, au stop, à droite et au giratoire.',
  partage: 'À la fin, tu vois venir le piéton, le vélo, le bus et la moto.',
  manoeuvres: 'À la fin, tu te gares en créneau, en bataille et en épi, et tu recules sans danger.',
  route: 'À la fin, tu sais dépasser, tenir une descente, passer un tunnel et un passage à niveau.',
  autoroute: 'À la fin, tu t’insères, tu dépasses et tu sors au bon moment.',
  meteo: 'À la fin, tu sais de combien ralentir sous la pluie, dans la neige et de nuit.',
  conducteur: 'À la fin, tu sais quoi faire du téléphone, de la fatigue et d’un verre.',
  pannes: 'À la fin, tu sais réagir sans freins, avec un pneu éclaté ou un voyant rouge.',
  accident: 'À la fin, tu sais protéger, alerter, puis secourir.',
  autonomie: 'À la fin, tu prépares un trajet et tu conduis en souplesse.',
  examen: 'Un parcours entier, puis ta note estimée sur 31. Il en faut 20.',
  defis: 'Toujours le même parcours et la même circulation : fais mieux que la dernière fois.'
};
const PROMESSES_AUTO = {
  prise: 'À la fin, tu démarres, tu tiens ta voie et tu freines à fond sans paniquer.',
  route: 'À la fin, tu sais dépasser, te croiser en montagne, passer un tunnel et un passage à niveau.',
  pannes: 'À la fin, tu sais réagir à un pneu éclaté, un moteur arrêté ou un voyant rouge.'
};
export const promesse = (m, reg) => reglage(reg).b === 'auto' && PROMESSES_AUTO[m.id] || PROMESSES[m.id] || m.resume;
/* Les chapitres par étapes de l'apprentissage. Un chapitre jouable qu'aucune étape ne cite rejoint la dernière. */
const ETAPES_C = [['Les bases', 'prise', 'ville', 'partage', 'manoeuvres'], ['Sortir de la ville', 'route', 'autoroute', 'meteo'], ['Quand ça se complique', 'conducteur', 'pannes', 'accident'], ['Prêt pour le permis', 'autonomie', 'examen', 'defis']];
export const GROUPES = ETAPES_C.map(([titre, ...ids], i) => ({ titre, modules: MODULES_PRETS.filter(m => ids.includes(m.id) || i === 3 && !ETAPES_C.some(e => e.includes(m.id))) })).filter(g => g.modules.length);
export const lienModule = id => '/conduire/' + id;
export const lienVolant = (s, retour) => '/volant?' + new URLSearchParams({ ...(s ? { s: s.id } : {}), ...(retour ? { r: retour } : {}) });
/* Résultats : voir noterConduite dans etat.js. */
export const essai = (etat, id) => etat.conduite.s?.[id], reussie = (etat, id) => !!essai(etat, id)?.r;
/* La prochaine à faire, dans l'ordre du programme : d'abord celles qui se jouent de la façon choisie. */
export const suivante = (etat, apres) => { const { b, f } = reglage(etat.reg), i = PRETES.findIndex(s => s.id === apres), L = [...PRETES.slice(i + 1), ...PRETES.slice(0, Math.max(0, i))].filter(s => pour(etat.reg)(s) && !reussie(etat, s.id)); return L.find(s => f === 'tout' || faconsDe(s, b).includes(f)) ?? L[0] ?? null; };
/* Une pratique par leçon, sur la route et en fin de leçon : la plus utile qu'une leçon d'avant n'a pas déjà prise. Une leçon sans situation jouable n'en a pas. */
const CHOIX = { U2: 'partage.velo', U3: 'partage.moto' };          // plus parlantes que celles de la liste, écrite avant elles
const quiPratique = l => [...new Set([...(CHOIX[l] ? [CHOIX[l]] : []), ...(INDEX.lecons[l] ?? PRETES.filter(s => s.lecons.includes(l)).sort((a, b) => a.lecons.indexOf(l) - b.lecons.indexOf(l)).map(s => s.id))])];
const PRATIQUE = Object.fromEntries(['manuelle', 'auto'].map(b => { const P = {}, va = pour({ boite: b }); for (const l of ETAPES.flatMap(e => e.lecons)) { const pris = Object.values(P), id = quiPratique(l.id).find(x => { const s = trouver(x); return s && va(s) && !pris.includes(x); }); if (id) P[l.id] = id; } return [b, P]; }));
export const deLecon = (id, reg) => [...new Set([PRATIQUE[reglage(reg).b][id], ...quiPratique(id)])].map(trouver).filter(s => s && pour(reg)(s));          // la plus utile d'abord
/* Les pas de la route avec, après la leçon, sa pratique : { type: 'pratique', situation }. En plus, jamais obligatoire : suivant() ne la connaît pas. */
export const pasDeRoute = (etat, e) => pasAvecDefis(etat, e).flatMap(p => { const s = p.type === 'lecon' && trouver(PRATIQUE[reglage(etat.reg).b][p.id]); return s ? [p, { type: 'pratique', id: 'v-' + s.id, titre: s.titre, fait: reussie(etat, s.id), situation: s, lecon: p.lecon }] : [p]; });
/* Le jeu peut nommer une leçon par son identifiant (L3) ou par la fin de son adresse (savoir-qui-passe). */
export const adresseLecon = a => SLUG_LECON[a] ?? (Object.values(SLUG_LECON).includes(a) ? a : null);
/* Le dernier essai, s'il date de moins d'une heure : c'est lui que la leçon propose de reprendre. */
export const recent = (etat, adresse) => { const [id, x] = Object.entries(etat.conduite.s ?? {}).sort((a, b) => b[1].t - a[1].t)[0] ?? []; const s = trouver(id); return s?.pret && Date.now() - x.t < 36e5 && x.l?.includes(adresse) ? s : null; };
export const etatDe = x => !x ? null : x.r ? 'Réussie' : !x.fini ? 'À refaire' : `${x.d} point${x.d > 1 ? 's' : ''} perdu${x.d > 1 ? 's' : ''}`;
