// Fabrique les séries de questions, puis tire le bilan d'une série finie.
import { ETAPES, LECONS, ARRIVEE } from '../moteur/data/cours.js';
import { suivant, serieHalte, HALTES } from '../moteur/js/parcours.js';
import { defi, defiApres, resultat, serieFaute } from '../moteur/js/defis.js';
import { alea } from '../moteur/js/geometrie.js';
import * as E from './etat.js';
import { pl, duNom } from './textes.js';
import { lienLecon } from './adresses.js';
import { chargerBanque } from './usage.js';
import { nomTheme, verifierBadges } from './avancement.js';
import { codeAmi, GRAINES } from './code.js';
import { tirer } from './mesure.js';
import { composition, NB_EXAMENS } from './examens.js';

/* serie = { type, titre, ids, mode: 'corrige' | 'examen' | 'mort', graine, i, rep, t0, plus, retour } */

// Choisit d'abord les nouvelles questions, puis celles à revoir, puis le reste.
function choisir(B, L, n) {
  const M = B.melange(L), neuf = M.filter(q => !E.vu(q.id)), rev = M.filter(q => E.aRevoir(q.id)), reste = M.filter(q => E.vu(q.id) && !E.aRevoir(q.id)), k = Math.min(rev.length, Math.ceil(n / 3));
  return B.melange([...new Set([...rev.slice(0, k), ...neuf, ...rev, ...reste])].slice(0, n)).map(q => q.id);
}
const dixDe = (B, g) => { const al = alea(g); return B.melange([...B.melange(B.ECRITES, al).slice(0, 7), ...B.melange(B.PANNEAUX, al).slice(0, 1), ...B.melange(B.CARREFOURS, al).slice(0, 2)], al).map(q => q.id); };
const hasard = n => Math.floor(Math.random() * n);

const FABRIQUES = {
  lecon: (B, { id }) => { const l = LECONS.find(x => x.id === id); return { titre: l.titre, ids: choisir(B, B.deLecon(id), 5), plus: { id } }; },
  halte: (B, { id }) => { const h = HALTES.find(x => x.id === id); return { titre: h.titre, ids: serieHalte(E.etat, h, B.melange), plus: { id } }; },
  peage: (B, { id }) => { const e = ETAPES.find(x => x.id === id); return { titre: `Péage ${duNom(e.ville)}`, ids: B.melange(e.lecons.flatMap(l => B.melange(B.deLecon(l.id)).slice(0, Math.ceil(15 / e.lecons.length)))).slice(0, 15).map(q => q.id), plus: { id } }; },
  serie: (B, { t = null, n = 10 }) => ({ titre: t ? nomTheme(t) : 'Série mélangée', ids: choisir(B, t ? B.deTheme(t) : B.TOUTES, n), plus: { t } }),
  panneaux: (B, { codes }) => ({ titre: 'Reconnaître les panneaux', ids: choisir(B, codes.map(c => B.question('P' + c)), 10), plus: { codes } }),
  revoir: B => { const L = aRevoir(B); return L.length ? { titre: 'Mes erreurs et révisions', ids: B.melange(L).sort((a, b) => E.rate(b.id) - E.rate(a.id)).slice(0, 15).map(q => q.id), plus: {} } : null; },
  examen: (B, { n = NB_EXAMENS + 1 + hasard(1e6) }) => ({ titre: n <= NB_EXAMENS ? `Examen blanc ${n}` : 'Examen blanc surprise', ids: B.examen(n), mode: 'examen', plus: { n } }),
  mesure: (B, { id, ids }) => { const m = E.etat.mesure[id]; if (!m?.t) return null; return { titre: ids ? `Mes ratées, ${m.n}` : m.n, ids: ids ? B.melange(ids) : tirer(B, m.t, m.nb), mode: 'examen', plus: { id, chrono: m.c, ...(ids ? { rat: 1 } : {}) } }; },
  jour: B => ({ titre: 'Défi du jour', ids: dixDe(B, B.graineDe('jour' + E.jourDe())), graine: 1, plus: {} }),
  faute: (B, { id } = {}) => id ? { titre: `Sans faute à ${ETAPES.find(e => e.id === defi(id).etape).ville}`, mode: 'mort', ...(({ ids, paliers }) => ({ ids, plus: { id, paliers } }))(serieFaute(B, defi(id))) } : ({ titre: 'Sans faute', ids: B.melange(B.TOUTES).map(q => q.id), mode: 'mort', plus: {} }),
  croix: () => { const g = 100 + hasard(9e5); return { titre: 'Carrefours 3D', ids: Array.from({ length: 10 }, (_, i) => 'K' + (g + i)), plus: {} }; },
  ami: (B, { g = hasard(GRAINES), score = null }) => ({ titre: 'Défi entre amis', ids: dixDe(B, B.graineDe('ami' + g)), graine: g, plus: { g, score } })
};
export const aRevoir = B => B.TOUTES.filter(q => E.aRevoir(q.id));

export async function lancer(routeur, type, args = {}) {
  if (type === 'chrono') return routeur.push('/contre-la-montre' + (args.id ? '?borne=' + args.id : ''));
  const B = await chargerBanque(), s = FABRIQUES[type](B, args); if (!s) return;
  const ici = location.pathname, retour = /^\/(serie|resultat|contre-la-montre)$/.test(ici) ? '/route' : ici;
  E.garderSerie({ type, mode: 'corrige', graine: hasard(1e9), i: 0, rep: {}, t0: Date.now(), retour, ...s }); routeur.push('/serie');
}

export const bonnes = s => Object.values(s.rep).filter(r => r[1]).length;
export function parTheme(B, rep) { const T = {}; for (const id in rep) { const t = B.question(id)?.t; if (t) (T[t] ??= [0, 0])[1]++, T[t][0] += rep[id][1]; } return T; }

/* Fin d'une série : enregistre, et décrit le résultat. L'action principale est { type, args } ou { lien }. */
export function conclure(B, s) {
  const ok = s.type === 'chrono' ? s.bons : bonnes(s), n = Object.keys(s.rep).length, p = Math.round(100 * ok / Math.max(1, s.ids.length)), th = parTheme(B, s.rep);
  const R = { type: s.type, titre: s.titre, ok, n: s.ids.length, note: `${ok} / ${s.ids.length}`, bon: p >= 80, phrase: '', rep: s.rep, th, bouton: 'Refaire une série', action: { type: 'serie' } };
  if (n) E.finSession({ type: s.type, titre: s.titre, ok, n: s.ids.length, th, duree: s.duree, ...(s.type === 'examen' && s.plus.n <= NB_EXAMENS ? { c: composition(s.ids) } : {}), ...(s.type === 'mesure' ? { mes: s.plus.id, ...(s.plus.rat ? { rat: 1 } : {}) } : {}) });
  const encore = (type, args) => ({ type, args }), record = cle => { const r = E.record(cle, ok); return r ? ' Nouveau record.' : ` Record : ${E.etat.rec[cle] ?? 0}.`; };
  const reprendre = () => { const S = suivant(E.etat); return !S ? ['Retour à la route', { lien: '/route' }] : S.type === 'lecon' ? ['Leçon suivante', { lien: lienLecon(S.id) }] : S.type === 'halte' ? ['Halte panneaux', encore('halte', { id: S.id })] : ['Passer le péage', encore('peage', { id: S.id })]; };
  // Un défi posé sur la route : son record à lui, et ses propres phrases.
  const surRoute = d => { const avant = E.etat.rec[d.cle] ?? 0; Object.assign(R, resultat(d, ok, avant)); E.record(d.cle, ok); R.bouton = 'Rejouer'; R.action = encore(s.type, { id: d.id }); };
  // Après une borne réussie, le défi qui la suit est proposé en second.
  const puisDefi = () => { const p = R.bon && !R.second && defiApres(E.etat, s.plus.id); if (p) R.second = [p.titre, encore(p.type, { id: p.id })]; };
  switch (s.type) {
    case 'examen': R.bon = ok >= 35; R.phrase = R.bon ? 'Reçu. Il fallait 35 bonnes réponses.' : `Pas encore. Il manque ${pl(35 - ok, 'bonne réponse', 'bonnes réponses')}.`; R.bouton = 'Nouvel examen'; R.action = encore('examen'); break;
    case 'mesure': { const faux = s.ids.filter(id => !s.rep[id]?.[1]); R.bon = p >= 85; R.phrase = R.bon ? 'Tu maîtrises ces thèmes.' : `${p} % de réussite. Vise 85 %.`; R.bouton = 'Refaire'; R.action = encore('mesure', { id: s.plus.id }); if (faux.length) R.second = ['Mes ratées seulement', encore('mesure', { id: s.plus.id, ids: faux })]; break; }
    case 'lecon':
      R.phrase = R.bon ? 'Leçon validée.' : 'Il faut 4 bonnes réponses sur 5 pour valider la leçon.'; if (R.bon) E.finLecon(s.plus.id);
      if (R.bon) R.lecon = s.plus.id; [R.bouton, R.action] = R.bon ? reprendre() : ['Réessayer', encore('lecon', { id: s.plus.id })]; if (!R.bon) R.second = ['Relire la leçon', lienLecon(s.plus.id)]; puisDefi(); break;
    case 'halte':
      E.finPeage(s.plus.id, p); R.phrase = R.bon ? 'Halte validée. Ces panneaux sont à toi.' : 'Il faut 80 % pour valider la halte. Tu peux aussi continuer la route.';
      [R.bouton, R.action] = R.bon ? reprendre() : ['Réessayer', encore('halte', { id: s.plus.id })]; puisDefi(); break;
    case 'peage': {
      const i = ETAPES.findIndex(x => x.id === s.plus.id); E.finPeage(s.plus.id, p); R.phrase = R.bon ? `Péage passé. Direction ${ETAPES[i + 1]?.ville ?? ARRIVEE}.` : 'Il faut 80 % pour passer le péage.';
      [R.bouton, R.action] = R.bon ? ['Reprendre la route', { lien: '/route' }] : ['Réessayer', encore('peage', { id: s.plus.id })]; break;
    }
    case 'jour': E.finJour(ok, s.ids.length); R.phrase = 'Défi du jour terminé. Un nouveau défi arrive demain.'; R.bouton = 'Autres défis'; R.action = { lien: '/defis' }; break;
    case 'faute': { if (s.plus?.id) { surRoute(defi(s.plus.id)); break; } const r = record('faute'); R.note = `${ok}`; R.bon = r.includes('Nouveau') || ok >= 10; R.phrase = (ok > 1 ? 'bonnes réponses de suite.' : 'bonne réponse de suite.') + r; R.bouton = 'Rejouer'; R.action = encore('faute'); break; }
    case 'chrono': { if (s.plus?.id) { surRoute(defi(s.plus.id)); break; } const r = record('chrono'); R.note = `${ok}`; R.bon = r.includes('Nouveau') || ok >= 15; R.phrase = (ok > 1 ? 'panneaux reconnus' : 'panneau reconnu') + ' en 60 secondes.' + r; R.bouton = 'Rejouer'; R.action = { lien: '/contre-la-montre' }; break; }
    case 'croix': R.phrase = 'carrefours compris.' + (E.record('croix', ok) ? ' Nouveau record.' : ''); R.bouton = 'Dix nouveaux carrefours'; R.action = encore('croix'); break;
    case 'ami': {
      const a = s.plus.score; R.phrase = a == null ? 'À ton ami de jouer.' : ok > a ? `Gagné. Ton ami avait ${a} sur 10.` : ok === a ? `Égalité à ${a} sur 10.` : `Perdu. Ton ami avait ${a} sur 10.`;
      R.bon = a == null || ok >= a; R.code = codeAmi(s.plus.g, ok); R.bouton = 'Nouveau défi'; R.action = encore('ami'); break;
    }
    case 'panneaux': R.phrase = `${p} % de réussite.`; R.bouton = 'Encore 10 panneaux'; R.action = encore('panneaux', { codes: s.plus.codes }); break;
    case 'revoir': R.phrase = `${p} % de réussite.`; R.bouton = aRevoir(B).length ? 'Continuer mes révisions' : 'Refaire une série'; R.action = aRevoir(B).length ? encore('revoir') : encore('serie'); break;
    default: R.phrase = `${p} % de réussite.`; R.action = encore('serie', { t: s.plus?.t ?? null });
  }
  R.badges = verifierBadges(); E.garderSerie(null); E.garderBilan(R); return R;
}
