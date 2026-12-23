// N40 : navigation et écrans.
import { $, $$, vue, esc, gras, pl, ico, annoncer, visuel, poserPanneaux, svgPanneau, preparerVoix, peutParler } from './outils.js';
import * as E from './etat.js'; import * as B from './banque.js'; import { ETAPES, LECONS, KM_TOTAL, ARRIVEE } from '../data/cours.js';
import { lancer, quitter, active, chronoPanneaux, resultat, bonnes, parTheme, barres, nomTheme } from './serie.js'; import { donnerPanneaux } from './vue3d.js'; import { alea } from './scene.js';

const NAV = [['route', 'Route', 'route'], ['cours', 'Cours', 'cours'], ['series', 'Séries', 'series'], ['examens', 'Examens', 'examens'], ['defis', 'Défis', 'defis'], ['panneaux', 'Panneaux', 'panneaux'], ['progres', 'Progrès', 'progres']];
$('#nav').innerHTML = NAV.map(([h, n, i], k) => `<a href="#${h}" class="${k > 4 ? 'h' : ''}">${ico(i)}${n}</a>`).join(''); $('#nav2').innerHTML = NAV.slice(5).map(([h, n]) => `<a href="#${h}">${n}</a>`).join('');
let menage = [], page = ''; const auDepart = f => menage.push(f);
const aller = h => { if (location.hash === '#' + h) afficher(); else location.hash = h; };
const pied = () => `<footer class="bas"><span>N40, code de la route, permis B.</span><a href="#labo">Distance d’arrêt</a><a href="#infos">Sources et limites</a></footer>`;

/* ---------- Avancement sur la route ---------- */
const finies = e => e.lecons.filter(l => E.etat.lecons[l.id]).length, peageOk = e => (E.etat.peages[e.id] ?? 0) >= 80;
const longueur = i => (ETAPES[i + 1]?.km ?? KM_TOTAL) - ETAPES[i].km;
const kmFaits = () => Math.round(ETAPES.reduce((s, e, i) => s + longueur(i) * (finies(e) + (peageOk(e) ? 1 : 0)) / (e.lecons.length + 1), 0));
function suivant() { for (const e of ETAPES) { const l = e.lecons.find(l => !E.etat.lecons[l.id]); if (l) return { e, l }; if (!peageOk(e)) return { e, peage: 1 }; } return null; }
// Score probable à l'examen : la réussite de chaque thème, pondérée comme dans un examen blanc.
function estimation() {
  let s = 0, vues = 0; for (const t in B.REPARTITION) { const L = B.deTheme(t).filter(q => E.vu(q.id)), k = L.filter(q => E.su(q.id)).length; vues += L.length; s += B.REPARTITION[t] * (k + 3) / (L.length + 7); }
  return { score: Math.round(s), vues };
}

/* ---------- Badges ---------- */
const NOMS = { depart: ['1', 'Première leçon'], peage: ['P', 'Premier péage'], etape: ['75', 'Première étape'], moitie: ['5', 'Cinq étapes'], mer: ['km', 'Arrivée à Arcachon'], cent: ['100', '100 réponses'], mille: ['1000', '1 000 réponses'], semaine: ['7 j', '7 jours de suite'], examen: ['35', 'Examen réussi'], parfait: ['40', 'Sans une faute'], trois: ['×3', '3 examens réussis de suite'], faute: ['20', '20 bonnes réponses de suite'], vite: ['25', '25 panneaux en 60 s'], croix: ['10', '10 carrefours sur 10'] };
function verifierBadges() {
  const etapes = ETAPES.filter(e => finies(e) === e.lecons.length && peageOk(e)).length, rep = Object.values(E.etat.jours).reduce((s, j) => s + Object.values(j).reduce((a, b) => a + b, 0), 0), ex = E.etat.sess.filter(s => s.type === 'examen'), R = E.etat.rec;
  const T = { depart: Object.keys(E.etat.lecons).length, peage: Object.values(E.etat.peages).some(p => p >= 80), etape: etapes >= 1, moitie: etapes >= 5, mer: etapes === 10, cent: rep >= 100, mille: rep >= 1000, semaine: E.serieJours() >= 7, examen: ex.some(s => s.ok >= 35), parfait: ex.some(s => s.ok === 40), trois: ex.length > 2 && ex.slice(-3).every(s => s.ok >= 35), faute: R.faute >= 20, vite: R.chrono >= 25, croix: R.croix >= 10 };
  return Object.keys(T).filter(k => T[k] && E.badge(k)).map(k => NOMS[k][1]);
}

/* ---------- Lancer une série ---------- */
const ouvrir = (serie, fini) => { E.garderSerie(serie); suite = fini; aller('question'); };
let suite;
const pan = (t, id, c = '') => `<button class="pan large ${c}" id="${id}" type="button">${t}</button>`;
function fin(s) {                                        // fin commune : enregistre, puis affiche le résultat
  const n = Object.keys(s.rep).length, ok = s.type === 'chrono' ? s.bons : bonnes(s), p = Math.round(100 * ok / Math.max(1, s.ids.length)); let note = `${ok} / ${s.ids.length}`, bon = p >= 80, phrase = '', b1 = 'Refaire une série', refaire = () => serieTheme(null), extra = '', apres;
  if (n) E.finSession({ type: s.type, titre: s.titre, ok, n: s.ids.length, th: parTheme(s), duree: s.duree });
  switch (s.type) {
    case 'examen': bon = ok >= 35; phrase = bon ? 'Reçu. Il fallait 35 bonnes réponses.' : `Pas encore. Il manque ${pl(35 - ok, 'bonne réponse', 'bonnes réponses')}.`; b1 = 'Nouvel examen'; refaire = () => lancerExamen(13 + Math.floor(Math.random() * 1e6)); break;
    case 'lecon': { const l = LECONS.find(x => x.id === s.plus.l); bon = p >= 80; phrase = bon ? 'Leçon validée.' : 'Il faut 4 bonnes réponses sur 5 pour valider la leçon.'; if (bon) E.finLecon(l.id); const S = suivant(); b1 = bon ? (S?.l ? 'Leçon suivante' : S ? 'Passer le péage' : 'Retour à la route') : 'Réessayer'; refaire = bon ? () => S?.l ? aller('lecon-' + S.l.id) : S ? lancerPeage(S.e) : aller('route') : () => quizLecon(l); if (!bon) extra = `<a class="pan blanc" href="#lecon-${l.id}">Relire la leçon</a>`; break; }
    case 'peage': { const e = ETAPES.find(x => x.id === s.plus.t); E.finPeage(e.id, p); const i = ETAPES.indexOf(e); phrase = bon ? `Péage passé. Direction ${ETAPES[i + 1]?.ville ?? ARRIVEE}.` : 'Il faut 80 % pour passer le péage.'; b1 = bon ? 'Reprendre la route' : 'Réessayer'; refaire = bon ? () => aller('route') : () => lancerPeage(e); break; }
    case 'jour': E.finJour(ok, s.ids.length); phrase = 'Défi du jour terminé. Un nouveau défi arrive demain.'; b1 = 'Autres défis'; refaire = () => aller('defis'); break;
    case 'faute': { const r = E.record('faute', ok); note = ok; bon = r || ok >= 10; phrase = (ok > 1 ? 'bonnes réponses de suite.' : 'bonne réponse de suite.') + (r ? ' Nouveau record.' : ` Record : ${E.etat.rec.faute ?? 0}.`); b1 = 'Rejouer'; refaire = defiFaute; break; }
    case 'chrono': { const r = E.record('chrono', ok); note = ok; bon = r || ok >= 15; phrase = (ok > 1 ? 'panneaux reconnus' : 'panneau reconnu') + ' en 60 secondes.' + (r ? ' Nouveau record.' : ` Record : ${E.etat.rec.chrono ?? 0}.`); b1 = 'Rejouer'; refaire = defiChrono; break; }
    case 'croix': { const r = E.record('croix', ok); phrase = 'carrefours compris.' + (r ? ' Nouveau record.' : ''); b1 = 'Dix nouveaux carrefours'; refaire = defiCroix; break; }
    case 'ami': { const a = s.plus.score; phrase = a == null ? 'À ton ami de jouer.' : ok > a ? `Gagné. Ton ami avait ${a} sur 10.` : ok === a ? `Égalité à ${a} sur 10.` : `Perdu. Ton ami avait ${a} sur 10.`; bon = a == null || ok >= a; b1 = 'Nouveau défi'; refaire = () => defiAmi(); const code = codeAmi(s.plus.g, ok); extra = `<div class="retenir"><p>Ton code à envoyer :</p><p style="font-size:30px;font-weight:900" id="d-code">${code}</p><button class="pan blanc" id="d-copier" type="button">Copier le code</button></div>`; apres = () => { $('#d-copier').onclick = () => copier(code, $('#d-copier')); }; break; }
    default: phrase = `${p} % de réussite.`; refaire = () => s.plus?.t ? serieTheme(s.plus.t) : s.plus?.r ? serieErreurs() : serieTheme(null);
  }
  const gagnes = verifierBadges(); if (gagnes.length) phrase += `<br><b>Badge gagné : ${gagnes.map(esc).join(', ')}.</b>`;
  resultat(s, { note, phrase, bon, boutons: pan(b1, 'r-encore') + extra + `<a class="pan blanc" href="#route">Retour à la route</a>` }); vue().insertAdjacentHTML('beforeend', pied()); $('#r-encore').onclick = refaire; apres?.(); vue().focus({ preventScroll: true }); annoncer(`Résultat : ${ok} sur ${s.ids.length}`);
}
const copier = async (t, b) => { try { await navigator.clipboard.writeText(t); b.textContent = 'Copié'; } catch { b.textContent = 'Sélectionne le code pour le copier'; } };
// Choisit d'abord les nouvelles questions, puis celles à revoir, puis le reste.
function choisir(L, n, al = Math.random) { const M = B.melange(L, al), neuf = M.filter(q => !E.vu(q.id)), rev = M.filter(q => E.aRevoir(q.id)), reste = M.filter(q => E.vu(q.id) && !E.aRevoir(q.id)), k = Math.min(rev.length, Math.ceil(n / 3)); return B.melange([...new Set([...rev.slice(0, k), ...neuf, ...rev, ...reste])].slice(0, n), al).map(q => q.id); }
const quizLecon = l => ouvrir({ type: 'lecon', titre: l.titre, ids: choisir(B.deLecon(l.id), 5), mode: 'corrige', plus: { l: l.id } });
const lancerPeage = e => ouvrir({ type: 'peage', titre: `Péage de ${e.ville}`, ids: B.melange(e.lecons.flatMap(l => B.melange(B.deLecon(l.id)).slice(0, Math.ceil(15 / e.lecons.length)))).slice(0, 15).map(q => q.id), mode: 'corrige', plus: { t: e.id } });
const serieTheme = (t, n = 10) => ouvrir({ type: 'serie', titre: t ? nomTheme(t) : 'Série mélangée', ids: choisir(t ? B.deTheme(t) : B.TOUTES, n), mode: 'corrige', plus: { t } });
const erreurs = () => B.TOUTES.filter(q => E.aRevoir(q.id));
const serieErreurs = () => { const L = erreurs(); if (!L.length) return aller('series'); ouvrir({ type: 'revoir', titre: 'Mes erreurs et révisions', ids: B.melange(L).sort((a, b) => E.rate(b.id) - E.rate(a.id)).slice(0, 15).map(q => q.id), mode: 'corrige', plus: { r: 1 } }); };
const lancerExamen = n => ouvrir({ type: 'examen', titre: n <= 12 ? `Examen blanc ${n}` : 'Examen blanc surprise', ids: B.examen(n), mode: 'examen', plus: { n } });
const dixDe = g => { const al = alea(g); return B.melange([...B.melange(B.ECRITES, al).slice(0, 7), ...B.melange(B.PANNEAUX, al).slice(0, 1), ...B.melange(B.CARREFOURS, al).slice(0, 2)], al).map(q => q.id); };
const defiJour = () => ouvrir({ type: 'jour', titre: 'Défi du jour', ids: dixDe(B.graineDe('jour' + E.jourDe())), mode: 'corrige', graine: 1, plus: {} });
const defiFaute = () => ouvrir({ type: 'faute', titre: 'Sans faute', ids: B.melange(B.TOUTES).map(q => q.id), mode: 'mort', plus: {} });
const defiCroix = () => { const g = 100 + Math.floor(Math.random() * 9e5); ouvrir({ type: 'croix', titre: 'Carrefours 3D', ids: Array.from({ length: 10 }, (_, i) => 'K' + (g + i)), mode: 'corrige', plus: {} }); };
const defiChrono = () => aller('chrono');
/* Code entre amis : graine en base 32, score, et un caractère de contrôle. */
const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', ctl = s => ALPHA[[...s].reduce((a, c, i) => a + ALPHA.indexOf(c) * (i + 3), 7) % 32];
const codeAmi = (g, score) => { let s = ''; for (let i = 0; i < 4; i++) { s += ALPHA[g % 32]; g = Math.floor(g / 32); } s += ALPHA[score]; return s + ctl(s); };
const lireCode = c => { c = c.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (c.length !== 6 || [...c].some(x => !ALPHA.includes(x)) || ctl(c.slice(0, 5)) !== c[5]) return null; const score = ALPHA.indexOf(c[4]); if (score > 10) return null; return { g: [...c.slice(0, 4)].reverse().reduce((a, x) => a * 32 + ALPHA.indexOf(x), 0), score }; };
const defiAmi = (g = Math.floor(Math.random() * 32 ** 4), score = null) => ouvrir({ type: 'ami', titre: 'Défi entre amis', ids: dixDe(B.graineDe('ami' + g)), mode: 'corrige', graine: g, plus: { g, score } });

/* ---------- Écrans ---------- */
const ECRANS = {
  route() {
    const S = suivant(), km = kmFaits(), gardee = E.serieGardee(), j = E.jourDe(), fait = E.faitLe(j), n = erreurs().length, debut = !km;
    const S1 = S?.l ? S.l.titre : S ? `Péage de ${S.e.ville}` : 'Tu es à la mer';
    vue().innerHTML = `${gardee && gardee.i < gardee.ids.length ? `<div class="reprise"><p>${esc(gardee.titre)} : question ${gardee.i + 1} sur ${gardee.ids.length}</p><button class="pan blanc" id="a-reprendre" type="button">Reprendre ${ico('fleche')}</button></div>` : ''}
    <div class="une"><div><h1>${debut ? 'Ton permis commence ici' : S ? 'Reprends la route' : 'Tu as fini la N40'}</h1><div class="direction"><p>${debut ? 'Dix étapes, un thème du code à chacune, et la mer au bout.' : S?.l ? 'Prochaine leçon' : S ? 'Prochain arrêt' : 'Il reste les examens blancs.'}</p><dl><div><dt>${esc(S1)}</dt></div><div><dt>${esc(S?.e.ville ?? ARRIVEE)}</dt><dd>${S ? `étape ${ETAPES.indexOf(S.e) + 1}` : ''}</dd></div><div><dt>${ARRIVEE}</dt><dd>${KM_TOTAL - km} km</dd></div></dl><button class="pan" id="a-suite" type="button">${debut ? 'Commencer' : S ? 'Continuer' : 'Passer un examen'} ${ico('fleche')}</button></div></div>
    <div class="jour"><div id="a-img"></div><p id="a-q"></p><div class="choix" id="a-choix"></div><p id="a-x" hidden></p></div></div>
    <div class="raccourcis"><button class="tuile" id="a-jour" type="button"><i>${svgPanneau('AB2')}</i><b>Défi du jour</b><span>${E.etat.jour[j] ? `Fait : ${E.etat.jour[j].score} sur ${E.etat.jour[j].n}` : '10 questions, les mêmes pour tous'}</span></button><button class="tuile" id="a-err" type="button"><i>${svgPanneau('B2c')}</i><b>Mes erreurs</b><span>${n ? `${pl(n, 'question')} à revoir` : 'Rien à revoir pour l’instant'}</span></button><a class="tuile" href="#examens"><i>${svgPanneau('AB4')}</i><b>Examen blanc</b><span>40 questions, 20 secondes chacune</span></a><a class="tuile" href="#progres"><i>${svgPanneau('C207')}</i><b>${pl(fait, 'réponse')} aujourd’hui</b><span>Objectif : ${E.etat.reg.but}. ${E.serieJours() > 1 ? `${E.serieJours()} jours de suite` : 'Un peu chaque jour suffit'}</span></a></div>
    <section class="parcours"><h2>De Strasbourg à ${ARRIVEE}</h2><p class="intro" style="margin-bottom:26px">Chaque borne est une leçon. Tu peux les ouvrir dans l’ordre que tu veux.</p><div id="a-route"></div></section>${pied()}`;
    $('#a-suite').onclick = () => !S ? aller('examens') : S.l ? aller('lecon-' + S.l.id) : lancerPeage(S.e); $('#a-jour').onclick = () => E.etat.jour[j] ? aller('defis') : defiJour(); $('#a-err').onclick = serieErreurs; if ($('#a-reprendre')) $('#a-reprendre').onclick = () => aller('question');
    situationDuJour(); dessinerRoute(S); const f = () => dessinerRoute(S); addEventListener('resize', f); auDepart(() => removeEventListener('resize', f));
  },
  cours() {
    vue().innerHTML = `<div class="titre"><h1>Les cours</h1><p class="intro">${LECONS.length} leçons courtes, avec les panneaux et les situations en 3D. Un mini-quiz valide chacune.</p></div><div class="themes">${ETAPES.map(e => `<div><h2>${esc(e.titre)} <small>${finies(e)} sur ${e.lecons.length}</small></h2><div class="lecons">${e.lecons.map(l => `<a href="#lecon-${l.id}" class="${E.etat.lecons[l.id] ? 'ok' : ''}">${esc(l.titre)}${E.etat.lecons[l.id] ? ico('coche', 'coche') + '<span class="sr">validée</span>' : ''}</a>`).join('')}</div></div>`).join('')}</div>${pied()}`;
  },
  lecon(id) {
    const l = LECONS.find(x => x.id === id); if (!l) return aller('cours'); const e = ETAPES.find(x => x.id === l.theme), N = l.cartes.length + 1; let i = 0; const imgs = new Map();
    vue().innerHTML = `<div class="lecon"><header><h1 style="font-size:clamp(26px,4vw,36px)">${esc(l.titre)}</h1><a href="#cours">Toutes les leçons</a></header><div class="defile" id="l-def" tabindex="0" aria-label="Cartes de la leçon">${l.cartes.map(([t, x]) => `<article class="carte"><div class="vi"><div class="scene"></div></div><div><h2>${esc(t)}</h2><p>${gras(x)}</p></div></article>`).join('')}<article class="carte fin"><div class="retenir"><h2>À retenir</h2><ul>${l.retenir.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>${pan(`Faire le mini-quiz ${ico('fleche')}`, 'l-quiz')}<p class="doux" style="font-size:16px">5 questions. À partir de 4 bonnes réponses, la leçon est validée.</p></article></div><div class="pied"><button class="pan blanc" id="l-av" type="button">${ico('retour')}<span class="sr">Carte précédente</span></button><div class="points" aria-hidden="true">${'<i></i>'.repeat(N)}</div><button class="pan" id="l-ap" type="button">${ico('fleche')}<span class="sr">Carte suivante</span></button></div></div>`;
    const D = $('#l-def'), C = $$('.carte', D);
    const montre = k => { i = Math.max(0, Math.min(N - 1, k)); $$('.points i').forEach((p, j) => p.classList.toggle('la', j <= i)); $('#l-av').disabled = !i; $('#l-ap').disabled = i === N - 1; for (let j = 0; j < l.cartes.length; j++) { const pres = Math.abs(j - i) <= 1; if (pres && !imgs.has(j)) { const b = $('.vi', C[j]); imgs.set(j, visuel(b, l.cartes[j][2], { rev: true, decrire: true })); } } };
    const glisser = k => D.scrollTo({ left: C[Math.max(0, Math.min(N - 1, k))].offsetLeft - C[0].offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    let t; D.onscroll = () => { clearTimeout(t); t = setTimeout(() => { const k = Math.round(D.scrollLeft / (C[1].offsetLeft - C[0].offsetLeft)); if (k !== i) montre(k); }, 70); };
    D.onkeydown = ev => { if (ev.target !== D) return; if (ev.key === 'ArrowRight') { ev.preventDefault(); glisser(i + 1); } if (ev.key === 'ArrowLeft') { ev.preventDefault(); glisser(i - 1); } };
    $('#l-av').onclick = () => glisser(i - 1); $('#l-ap').onclick = () => glisser(i + 1); $('#l-quiz').onclick = () => quizLecon(l); montre(0); auDepart(() => { clearTimeout(t); imgs.forEach(v => v.detruire()); });
  },
  series() {
    const n = erreurs().length;
    vue().innerHTML = `<div class="titre"><h1>S’entraîner</h1><p class="intro">Des séries de 10 questions, corrigées une par une. Les questions ratées reviennent après 1, 3, 7 puis 16 jours.</p></div><div class="defis"><div class="defi une-f"><div><h2>Mes erreurs</h2><p>${n ? `${pl(n, 'question')} à revoir maintenant.` : 'Rien à revoir. Elles s’ajoutent ici toutes seules.'}</p></div>${pan('Réviser', 's-err')}</div><div class="defi"><div><h2>Série mélangée</h2><p>10 questions de tous les thèmes.</p></div>${pan('Commencer', 's-mix')}</div><div class="defi"><div><h2>Carrefours 3D</h2><p>10 intersections nouvelles à chaque fois. Tu vois ensuite l’ordre de passage.</p></div>${pan('Commencer', 's-croix')}</div></div><section><h2>Par thème</h2><div class="lecons">${ETAPES.map(e => { const L = B.deTheme(e.id), k = L.filter(q => E.su(q.id)).length; return `<a href="#" data-t="${e.id}"><span>${esc(e.titre)}</span><b>${k} / ${L.length}</b></a>`; }).join('')}</div><p class="doux" style="margin-top:12px">Le compteur montre les questions réussies sur le total du thème.</p></section>${pied()}`;
    $('#s-err').disabled = !n; $('#s-err').onclick = serieErreurs; $('#s-mix').onclick = () => serieTheme(null); $('#s-croix').onclick = defiCroix; $$('[data-t]').forEach(a => a.onclick = ev => { ev.preventDefault(); serieTheme(a.dataset.t); });
  },
  examens() {
    const best = n => Math.max(-1, ...E.etat.sess.filter(s => s.type === 'examen' && s.titre === `Examen blanc ${n}`).map(s => s.ok));
    vue().innerHTML = `<div class="titre"><h1>Examens blancs</h1><ul class="regles"><li><b>40</b>questions</li><li><b>20 s</b>par question</li><li><b>35</b>bonnes réponses pour réussir</li></ul><p class="intro">Comme le jour J : pas de correction pendant l’épreuve, tout à la fin. Mets-toi au calme, compte 14 minutes.</p></div><div class="examens">${Array.from({ length: 12 }, (_, i) => { const b = best(i + 1); return `<button type="button" data-n="${i + 1}" class="${b >= 35 ? 'ok' : b >= 0 ? 'ko' : ''}"><b>${i + 1}</b><span>${b >= 0 ? `Meilleur : ${b} / 40` : 'À faire'}</span></button>`; }).join('')}</div><section class="defi"><div><h2>Examen surprise</h2><p>40 questions tirées au hasard dans les ${B.TOUTES.length} de la banque. Tu peux en faire autant que tu veux.</p></div>${pan('Tirer un examen', 'x-surprise')}</section>${pied()}`;
    $$('[data-n]').forEach(b => b.onclick = () => lancerExamen(+b.dataset.n)); $('#x-surprise').onclick = () => lancerExamen(13 + Math.floor(Math.random() * 1e6));
  },
  defis() {
    const R = E.etat.rec, j = E.etat.jour[E.jourDe()];
    vue().innerHTML = `<div class="titre"><h1>Défis</h1><p class="intro">Court, rapide, et ça compte dans ta progression.</p></div><div class="defis"><div class="defi une-f"><div><h2>Défi du jour</h2><p>10 questions, les mêmes pour tout le monde. Un seul essai.</p></div><p class="rec">${j ? `Aujourd’hui : ${j.score} / ${j.n}` : `${pl(E.serieJours(), 'jour')} de suite`}</p>${pan(j ? 'Fait, reviens demain' : 'Relever le défi', 'd-jour')}</div>
    <div class="defi"><div><h2>Sans faute</h2><p>Les questions s’enchaînent. À la première erreur, c’est fini.</p></div><p class="rec">Record : ${R.faute ?? 0}</p>${pan('Jouer', 'd-faute')}</div><div class="defi"><div><h2>Contre la montre</h2><p>60 secondes pour reconnaître le plus de panneaux possible.</p></div><p class="rec">Record : ${R.chrono ?? 0}</p>${pan('Jouer', 'd-chrono')}</div><div class="defi"><div><h2>Carrefours 3D</h2><p>10 intersections. Qui passe, qui attend ?</p></div><p class="rec">Record : ${R.croix ?? 0} / 10</p>${pan('Jouer', 'd-croix')}</div>
    <div class="defi"><div><h2>Défier un ami</h2><p>Joue 10 questions, envoie ton code. Ton ami aura les mêmes. Il lui faut un accès à cette page.</p></div>${pan('Créer un défi', 'd-ami')}</div><form class="defi" id="d-form"><div><h2>J’ai reçu un code</h2><label for="d-saisie">Code de 6 caractères</label><input type="text" id="d-saisie" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false"><p id="d-non" role="alert"></p></div>${`<button class="pan large blanc">Jouer ce code</button>`}</form></div>${pied()}`;
    $('#d-jour').disabled = !!j; $('#d-jour').onclick = defiJour; $('#d-faute').onclick = defiFaute; $('#d-chrono').onclick = defiChrono; $('#d-croix').onclick = defiCroix; $('#d-ami').onclick = () => defiAmi();
    $('#d-form').onsubmit = ev => { ev.preventDefault(); const c = lireCode($('#d-saisie').value); if (!c) { $('#d-non').textContent = 'Ce code n’est pas bon. Vérifie les 6 caractères.'; return; } defiAmi(c.g, c.score); };
  },
  chrono() { chronoPanneaux({ fini: fin, sortir: () => aller('defis') }); auDepart(quitter); },
  question() {
    const s = E.serieGardee(); if (!s || s.i >= s.ids.length || s.ids.some(id => !B.question(id))) return aller('route');
    lancer(s, { fini: r => { fin(r); page = 'fini'; }, sortir: () => aller('route') }); auDepart(quitter);
  },
  panneaux() {
    let fam = '', mot = '';
    vue().innerHTML = `<div class="titre"><h1>Tous les panneaux</h1><p class="intro">${B.CATALOGUE.length} panneaux et panonceaux officiels. Touche un panneau pour savoir quoi faire.</p></div><label for="p-mot">Chercher un panneau</label><input type="search" id="p-mot" placeholder="vélo, zone, virage…" autocomplete="off"><div class="filtres" role="group" aria-label="Familles">${[['', 'Tous'], ...Object.entries(B.FAMILLES).map(([k, v]) => [k, v[0]])].map(([k, n]) => `<button class="puce" type="button" data-f="${k}" aria-pressed="${!k}">${n}</button>`).join('')}</div><p class="intro" id="p-dit"></p><div class="rang" style="margin:14px 0 20px"><button class="pan" id="p-quiz" type="button">M’interroger sur 10 panneaux</button></div><div class="grille" id="p-grille"></div>${pied()}`;
    const norme = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), liste = () => B.CATALOGUE.filter(c => (!fam || c[1] === fam) && (!mot || norme(c[2] + ' ' + c[3] + ' ' + c[0] + ' ' + (/B(22a|40|9b)|A21|C11[34]|C24/.test(c[0]) ? 'velo' : '')).includes(mot)));
    const trace = () => { const L = liste(); $('#p-dit').textContent = fam ? B.FAMILLES[fam][1] : ''; $('#p-grille').innerHTML = L.length ? L.map(c => `<button type="button" data-c="${c[0]}"><i>${svgPanneau(c[0], true)}</i><span>${esc(c[2])}</span></button>`).join('') : '<p>Aucun panneau trouvé.</p>'; $$('[data-c]').forEach(b => b.onclick = () => fiche(b.dataset.c)); $('#p-quiz').disabled = L.length < 4; };
    $$('[data-f]').forEach(b => b.onclick = () => { fam = b.dataset.f; $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); trace(); }); $('#p-mot').oninput = ev => { mot = norme(ev.target.value.trim()); trace(); };
    $('#p-quiz').onclick = () => ouvrir({ type: 'serie', titre: 'Reconnaître les panneaux', ids: choisir(liste().map(c => B.question('P' + c[0])), 10), mode: 'corrige', plus: { t: null } }); trace();
  },
  progres() {
    const X = estimation(), ex = E.etat.sess.filter(s => s.type === 'examen').slice(-12), T = {}, reg = E.etat.reg, tot = Object.keys(E.etat.jours).reduce((s, j) => s + E.faitLe(j), 0); for (const e of ETAPES) { const L = B.deTheme(e.id); T[e.id] = [L.filter(q => E.su(q.id)).length, L.length]; }
    const reste = reg.examen ? Math.round((new Date(reg.examen + 'T12:00') - E.plusJours(0)) / 864e5) : null, C = Array.from({ length: 28 }, (_, i) => { const j = E.jourDe(E.plusJours(i - 27)), n = E.faitLe(j); return `<i class="${n >= reg.but ? 'b' : n ? 'a' : ''} ${i === 27 ? 'auj' : ''}" title="${j.split('-').reverse().join('/')} : ${pl(n, 'réponse')}"></i>`; }).join('');
    const sauve = { ok: 'Ta progression est enregistrée dans ton compte.', connexion: 'Connexion à ton compte…', erreur: 'Pas de connexion : ta progression reste sur cet appareil et partira plus tard.', local: 'Ta progression est enregistrée sur cet appareil seulement.' };
    vue().innerHTML = `<div class="titre"><h1>${X.vues < 40 ? 'Tes progrès' : X.score >= 37 ? 'Tu es prêt à passer le code' : X.score >= 35 ? 'Tu y es presque' : 'Continue, ça monte'}</h1></div><div class="chiffres"><div><b>${X.vues < 40 ? '?' : X.score + ' / 40'}</b><span>${X.vues < 40 ? `Réponds à ${40 - X.vues} questions de plus pour voir ton score estimé` : 'score estimé d’après tes réponses'}</span></div><div><b>${kmFaits()} km</b><span>sur ${KM_TOTAL}</span></div><div><b>${E.serieJours()}</b><span>${E.serieJours() > 1 ? 'jours' : 'jour'} de suite</span></div><div><b>${tot}</b><span>${tot > 1 ? 'réponses données' : 'réponse donnée'}</span></div>${reste != null && reste >= 0 ? `<div><b>J-${reste}</b><span>avant ton examen</span></div>` : ''}</div>
    <div class="deux"><section><h2>Questions réussies par thème</h2><div style="margin-top:16px">${barres(T)}</div></section><section><h2>Examens blancs</h2>${ex.length ? `<div class="histo" role="img" aria-label="Notes : ${ex.map(s => s.ok).join(', ')} sur 40">${ex.map(s => `<i class="${s.ok >= 35 ? 'ok' : ''}" style="height:${Math.max(16, 100 * s.ok / 40)}%">${s.ok}</i>`).join('')}</div>` : '<p class="intro">Aucun examen passé. <a href="#examens">Faire le premier</a></p>'}<h2 style="margin-top:40px">28 derniers jours</h2><div class="calendrier" role="img" aria-label="Activité des 28 derniers jours">${C}</div><p class="doux">Bleu foncé : objectif du jour atteint.</p></section></div>
    <section><h2>Badges</h2><ul class="badges">${Object.entries(NOMS).map(([k, [s, n]]) => `<li class="${E.etat.badges[k] ? 'a' : ''}"><i>${s}</i>${n}</li>`).join('')}</ul></section>
    <section><h2>Réglages</h2><div class="reglages"><label for="g-date">Date de mon examen<input type="date" id="g-date" value="${esc(reg.examen)}"></label><label for="g-but">Objectif par jour<select id="g-but">${[10, 20, 40, 80].map(n => `<option value="${n}" ${n === reg.but ? 'selected' : ''}>${n} réponses</option>`).join('')}</select></label>${peutParler() ? `<label class="inter" for="g-son">Lire les questions à voix haute<input type="checkbox" id="g-son" ${reg.son ? 'checked' : ''}></label>` : ''}<p class="doux">${sauve[E.nuage]}</p><div id="g-raz"><button class="lien" type="button" id="g-eff">Effacer toute ma progression</button></div></div></section>${pied()}`;
    $('#g-date').onchange = ev => E.regler({ examen: /^\d{4}-\d\d-\d\d$/.test(ev.target.value) ? ev.target.value : '' }); $('#g-but').onchange = ev => E.regler({ but: +ev.target.value }); if ($('#g-son')) $('#g-son').onchange = ev => E.regler({ son: ev.target.checked });
    $('#g-eff').onclick = () => { $('#g-raz').innerHTML = `<p><b>Tout effacer ?</b> Leçons, notes, badges : c’est définitif.</p><div class="rang"><button class="pan" type="button" id="g-oui">Oui, effacer</button><button class="pan blanc" type="button" id="g-non">Non, garder</button></div>`; $('#g-non').onclick = () => ECRANS.progres(); $('#g-oui').onclick = () => { E.toutEffacer(); ECRANS.progres(); scrollTo(0, 0); annoncer('Progression effacée'); }; };
  },
  labo() {
    let v = 50, sol = 'sec', moi = 'net'; const A = { sec: 6.9, pluie: 4.3, neige: 1.6 }, R = { net: 1, fatigue: 1.5, tel: 2 };
    const radios = (nom, L, c) => `<fieldset><legend>${nom}</legend><div class="rang">${L.map(([k, n]) => `<button class="puce" type="button" data-${c}="${k}" aria-pressed="${k === (c === 'sol' ? sol : moi)}">${n}</button>`).join('')}</div></fieldset>`;
    vue().innerHTML = `<div class="titre"><h1>En combien de mètres je m’arrête ?</h1><p class="intro">Change la vitesse, la route et le conducteur. Regarde où la voiture s’arrête.</p></div><div class="labo"><div><p class="vitesse"><span id="b-v">50</span> <small>km/h</small></p><label for="b-r" class="sr">Vitesse</label><input type="range" id="b-r" min="30" max="130" step="10" value="50"></div><div style="display:grid;gap:18px">${radios('Route', [['sec', 'Sèche'], ['pluie', 'Mouillée'], ['neige', 'Enneigée']], 'sol')}${radios('Conducteur', [['net', 'Attentif'], ['fatigue', 'Fatigué'], ['tel', 'Au téléphone']], 'moi')}</div><div class="tout"><div class="piste" id="b-p"></div><ul class="legende"><li><b id="b-1"></b>pendant la réaction</li><li><b id="b-2"></b>pendant le freinage</li><li><b id="b-3"></b>au total</li></ul><p class="intro" id="b-dit" aria-live="polite"></p><p class="doux" style="margin-top:14px">Calcul simplifié, calé sur les valeurs de la Sécurité routière pour route sèche. Pour la pluie, la neige et l’inattention, ce sont des ordres de grandeur.</p></div></div>${pied()}`;
    const calc = () => { const m = v / 3.6, r = Math.round(m * R[moi]), f = Math.round(m * m / 2 / A[sol]), T = r + f, max = Math.max(140, T * 1.08), k = 100 / max; $('#b-v').textContent = v; $('#b-1').textContent = r + ' m'; $('#b-2').textContent = f + ' m'; $('#b-3').textContent = T + ' m';
      $('#b-p').innerHTML = `<div class="r" style="width:${r * k}%"></div><div class="f" style="left:${r * k}%;width:${f * k}%"></div>${[25, 50, 100, 200, 300, 400].filter(d => d < max * .96).map(d => `<div class="mur" style="left:${d * k}%;opacity:.45"></div><span style="left:${d * k + .6}%">${d} m</span>`).join('')}<svg viewBox="0 0 64 34" style="left:max(64px,${T * k}%)" aria-hidden="true"><rect x="2" y="3" width="60" height="28" rx="9" fill="#2f6fd0"/><rect x="16" y="6" width="28" height="22" rx="5" fill="#dfeaf8"/><rect x="22" y="6" width="16" height="22" fill="#2f6fd0"/></svg>`;
      $('#b-dit').textContent = T > 100 ? `C’est plus long qu’un terrain de football.` : T > 40 ? `C’est environ ${Math.round(T / 4.5)} voitures à la suite.` : `C’est environ ${Math.round(T / 4.5)} voitures à la suite. Un enfant qui surgit plus près est en danger.`; };
    $('#b-r').oninput = ev => { v = +ev.target.value; calc(); }; $$('[data-sol]').forEach(b => b.onclick = () => { sol = b.dataset.sol; $$('[data-sol]').forEach(x => x.setAttribute('aria-pressed', x === b)); calc(); }); $$('[data-moi]').forEach(b => b.onclick = () => { moi = b.dataset.moi; $$('[data-moi]').forEach(x => x.setAttribute('aria-pressed', x === b)); calc(); }); calc();
  },
  infos() {
    vue().innerHTML = `<div class="texte"><h1>Sources et limites</h1><p>N40 est un outil d’entraînement indépendant. Ce n’est ni une auto-école, ni un site officiel, et ses questions ne sont pas celles de l’examen officiel, qui restent confidentielles. La route N40 et ses étapes sont imaginaires.</p><h2>D’où viennent les règles</h2><p>Code de la route, Service-public.fr, Sécurité routière, ADEME et ministère de l’Intérieur, consultés le 23 décembre 2026. Chaque correction indique sa référence. Les numéros d’articles n’ont pas tous pu être relus sur Légifrance. Les règles changent : en cas de doute, le texte officiel fait foi.</p><h2>Ce que contient la banque</h2><ul><li>${B.ECRITES.length} questions rédigées, dans les 10 thèmes de l’examen.</li><li>${B.PANNEAUX.length} questions de reconnaissance de panneaux.</li><li>${B.CARREFOURS.length} carrefours 3D calculés à partir des règles de priorité, et d’autres à l’infini dans les défis.</li></ul><h2>L’examen officiel</h2><p>40 questions, 35 bonnes réponses au moins, 30 €. Il se passe dans un centre agréé et reste valable 5 ans. La répartition des thèmes dans nos examens blancs est un choix de N40.</p><h2>Images</h2><p>Les panneaux reprennent les dessins officiels, à partir de fichiers du domaine public publiés sur Wikimedia Commons et réunis par les projets @road-signs/fr et @osm-traffic-signs/converter. Les scènes 3D, schémas et voyants sont dessinés pour N40. Moteur 3D : three.js, licence MIT.</p><h2>Ta progression</h2><p>Elle est gardée sur ton appareil et, si tu es connecté, dans un espace privé que personne d’autre ne peut lire.</p></div>${pied()}`;
  }
};
/* La situation du jour, jouable depuis l'accueil */
function situationDuJour() {
  const g = B.graineDe('situation' + E.jourDe()) % 9000 + 200; let k = g, q; do { q = B.question('K' + k++); } while (q.ok.length !== 1 || q.v.v.length < 2);
  const img = visuel($('#a-img'), { ...q.v, cam: 'drone' }); auDepart(() => img.detruire()); $('#a-q').textContent = 'Je suis en bleu. ' + q.q;
  $('#a-choix').innerHTML = B.ordreReponses(q, 0).map(r => `<button type="button" data-r="${r}">${esc(q.a[r])}</button>`).join('');
  $$('#a-choix button').forEach(b => b.onclick = () => { if ($('#a-choix .ok')) return; const ok = +b.dataset.r === q.ok[0]; b.classList.add(ok ? 'ok' : 'ko'); $(`#a-choix [data-r="${q.ok[0]}"]`).classList.add('ok'); E.noter(q.id, ok); const x = $('#a-x'); x.hidden = false; x.className = ok ? 'bonne' : 'mauvaise'; x.textContent = (ok ? 'Bien vu. ' : 'Raté. ') + q.x; img.reveler(); annoncer(x.textContent); });
}
/* La route dessinée : un ruban d'asphalte par étape, une borne par leçon */
function dessinerRoute(S) {
  const Z = $('#a-route'); if (!Z) return; const L = Z.clientWidth, A = Math.min(70, L * .13), X0 = Math.min(150, 34 + A + L * .03), PAS = 88, x = k => X0 + A * Math.sin(k * 1.05); let k = 0;
  Z.innerHTML = ETAPES.map((e, i) => {
    const P = [...e.lecons.map(l => ({ l })), { p: 1 }], h = P.length * PAS + 26, k0 = k; let d = `M${x(k0 - .6)} -34`; const pts = P.map((o, j) => ({ ...o, y: 44 + j * PAS, x: x(k0 + j) })); let av = { x: x(k0 - .6), y: -34 };
    for (const p of [...pts, { x: x(k0 + P.length - .6), y: h + 34 }]) { const m = (av.y + p.y) / 2; d += `C${av.x} ${m} ${p.x} ${m} ${p.x} ${p.y}`; av = p; } k += P.length;
    const complet = finies(e) === e.lecons.length && peageOk(e);
    return `<div class="etape"><div class="ville"><span class="eb">${e.ville}</span><h3>${esc(e.titre)}</h3><span class="${complet ? 'fait' : 'doux'}">${complet ? 'Étape finie' : `${finies(e)} / ${e.lecons.length} leçons`}</span></div><div class="troncon" style="height:${h}px"><svg width="${L}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="#3c4149" stroke-width="44"/><path d="${d}" fill="none" stroke="#fff" stroke-width="37"/><path d="${d}" fill="none" stroke="#3c4149" stroke-width="33"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="13 11"/></svg>${pts.map(p => { const ok = p.l ? E.etat.lecons[p.l.id] : peageOk(e), ici = S?.e === e && (p.l ? S.l === p.l : S.peage), st = `left:${p.x + 34}px;top:${p.y}px;width:${L - p.x - 34}px`; return p.l ? `<a class="borne ${ok ? 'ok' : ''} ${ici ? 'ici' : ''}" style="${st}" href="#lecon-${p.l.id}"><i>${p.l.id}</i><span><b>${esc(p.l.titre)}</b>${ok ? 'Validée' : ici ? 'Prochaine leçon' : `${p.l.cartes.length} cartes et un quiz`}</span></a>` : `<button type="button" class="borne peage ${ok ? 'ok' : ''} ${ici ? 'ici' : ''}" style="${st}" data-p="${e.id}"><i>t</i><span><b>Péage de ${e.ville}</b>${E.etat.peages[e.id] != null ? `Meilleur : ${E.etat.peages[e.id]} %` : '15 questions, 80 % pour passer'}</span></button>`; }).join('')}</div></div>`;
  }).join('') + `<div class="arrivee"><span class="eb" style="border-color:var(--bleu)">${ARRIVEE}</span><p class="intro" style="margin:0">La mer, et ${B.TOUTES.length} questions derrière toi.</p></div>`;
  $$('[data-p]', Z).forEach(b => b.onclick = () => lancerPeage(ETAPES.find(e => e.id === b.dataset.p)));
}
function fiche(code) {
  const c = B.parCode.get(code), d = $('#fiche'); d.innerHTML = `<div class="panneaux"><i>${svgPanneau(code, true)}</i></div><h2>${esc(c[2])}</h2><p>${esc(c[3] || B.FAMILLES[c[1]][1])}</p><p class="doux" style="font-size:15px">${B.FAMILLES[c[1]][0]}. Code officiel : ${esc(code)}</p><button class="pan large" type="button">Fermer</button>`;
  $('button', d).onclick = () => d.close(); d.onclick = ev => { if (ev.target === d) d.close(); }; d.showModal();
}

/* ---------- Navigation ---------- */
function afficher() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'route', [, nom, arg] = /^(lecon)-(\w+)$/.exec(h) ?? [0, h]; if (h === 'vue') return;
  menage.forEach(f => f()); menage = []; if (active()) quitter(); page = ECRANS[nom] ? nom : 'route'; if ($('#fiche').open) $('#fiche').close();
  const onglet = { lecon: 'cours', labo: 'cours' }[page] ?? page; $$('#nav a, #nav2 a').forEach(a => a.getAttribute('href') === '#' + onglet ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0); ECRANS[page](arg);
}
addEventListener('hashchange', () => { afficher(); if (page !== 'question' && page !== 'chrono') vue().focus({ preventScroll: true }); });
$('#saut').onclick = ev => { ev.preventDefault(); vue().focus(); };
E.surChange(() => { if (page === 'progres' && !$('#g-oui') && !document.activeElement?.matches('input,select')) { const y = scrollY; ECRANS.progres(); scrollTo(0, y); } });

try {
  const r = await fetch(new URL('../data/panneaux.json', import.meta.url)); if (!r.ok) throw new Error(r.status); const p = await r.json(); poserPanneaux(p); donnerPanneaux(p); afficher();
  E.connecter().then(() => { if (page === 'route' && E.nuage === 'ok' && scrollY < 40) afficher(); }); preparerVoix();
} catch (e) { console.error(e); vue().innerHTML = '<p class="charge">Les panneaux n’ont pas pu être chargés. Recharge la page.</p>'; }
