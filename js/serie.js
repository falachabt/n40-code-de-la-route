// Le lecteur de questions : séries corrigées, examens blancs, défis, et l'écran de résultat.
import { $, $$, vue, esc, pl, ico, annoncer, visuel, visuelFixe, dire, taire, peutParler, svgPanneau } from './outils.js';
import { question, ordreReponses, PANNEAUX, melange } from './banque.js'; import { alea } from './scene.js';
import * as E from './etat.js'; import { LECONS, ETAPES } from '../data/cours.js';

const SEC = 20;                                          // secondes par question à l'examen
let enCours;                                             // { serie, nettoyer }
export const active = () => !!enCours;
export function quitter() { if (!enCours) return; enCours.nettoyer(); enCours = null; document.body.classList.remove('en-serie'); taire(); }

/* serie = { type, titre, ids, mode:'corrige'|'examen'|'mort', graine, i, rep:{}, t0, plus:{} } */
export function lancer(serie, { fini, sortir }) {
  quitter(); serie.i ??= 0; serie.rep ??= {}; serie.graine ??= Math.floor(Math.random() * 1e9); serie.t0 ??= Date.now();
  document.body.classList.add('en-serie'); let img, horloge, depart, bloque;
  const nettoyer = () => { clearInterval(horloge); img?.detruire(); removeEventListener('keydown', clavier); };
  enCours = { serie, nettoyer }; addEventListener('keydown', clavier);
  const exam = serie.mode === 'examen', N = serie.ids.length;
  vue().innerHTML = `<div class="barre"><button id="s-sortir" type="button">${ico('fermer')}<span class="sr">Quitter et garder ma place</span></button><div class="avance" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="${N}"><i></i></div><span class="num"></span>${peutParler() ? `<button id="s-son" type="button">${ico('son')}<span class="sr">Écouter la question</span></button>` : ''}</div><h1 class="sr">${esc(serie.titre)}</h1><div id="s-corps"></div>`;
  $('#s-sortir').onclick = () => { E.garderSerie(serie); sortir(); };
  let lue = ''; if ($('#s-son')) $('#s-son').onclick = () => dire(lue);
  poser();

  function clavier(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return; const i = 'abcd'.indexOf(e.key.toLowerCase()), n = i >= 0 ? i : '1234'.indexOf(e.key);
    if (n >= 0 && e.key.length === 1) $$('.reponses button')[n]?.click(); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') $('#s-valider,#s-suite')?.click();
  }
  function poser() {
    if (serie.i >= N) return terminer(); E.garderSerie(serie); img?.detruire(); bloque = false;
    const q = question(serie.ids[serie.i]), ordre = ordreReponses(q, serie.graine), choisi = new Set();
    $('.avance i').style.width = 100 * serie.i / N + '%'; $('.avance').setAttribute('aria-valuenow', serie.i); $('.num').textContent = N > 90 ? `${serie.i + 1}` : `${serie.i + 1} / ${N}`;
    $('#s-corps').innerHTML = `${exam ? '<div class="chrono"><i></i></div>' : ''}<div class="question"><div id="s-img"></div><div><p class="enonce" id="s-q" tabindex="-1">${esc(q.q)}${q.ok.length > 1 ? `<small>${q.ok.length} réponses attendues</small>` : ''}</p><div class="reponses" role="group" aria-labelledby="s-q">${ordre.map((r, k) => `<button type="button" aria-pressed="false" data-r="${r}"><b>${'ABCD'[k]}</b><span>${esc(q.a[r])}</span></button>`).join('')}</div><button class="pan large" id="s-valider" type="button" disabled>Valider</button><div id="s-apres"></div></div></div>`;
    img = visuel($('#s-img'), q.v); scrollTo(0, 0); $('#s-q').focus({ preventScroll: true });
    lue = [q.q, q.ok.length > 1 ? `${q.ok.length} réponses attendues.` : '', ...ordre.map((r, k) => `Réponse ${'ABCD'[k]} : ${q.a[r]}.`)].join(' '); if (E.etat.reg.son) dire(lue);
    for (const b of $$('.reponses button')) b.onclick = () => {
      if (bloque) return; const r = +b.dataset.r;
      if (choisi.has(r)) choisi.delete(r); else { if (q.ok.length === 1) choisi.clear(); choisi.add(r); }
      for (const c of $$('.reponses button')) c.setAttribute('aria-pressed', choisi.has(+c.dataset.r)); $('#s-valider').disabled = !choisi.size;
    };
    $('#s-valider').onclick = () => valider();
    clearInterval(horloge);
    if (exam) {
      depart = performance.now(); const jauge = $('.chrono');
      horloge = setInterval(() => { const reste = SEC - (performance.now() - depart) / 1000; jauge.firstChild.style.transform = `scaleX(${Math.max(0, reste / SEC)})`; jauge.classList.toggle('court', reste < 5); if (reste <= 0) valider(); }, 100);
    }
    function valider() {
      if (bloque) return; bloque = true; clearInterval(horloge); const juste = choisi.size === q.ok.length && q.ok.every(r => choisi.has(r));
      serie.rep[q.id] = [[...choisi], juste ? 1 : 0]; E.noter(q.id, juste); serie.i++; taire();
      if (exam) return poser(); E.garderSerie(serie);
      for (const c of $$('.reponses button')) { const r = +c.dataset.r, bon = q.ok.includes(r); c.disabled = true; if (bon) c.classList.add('ok'); else if (choisi.has(r)) c.classList.add('ko'); if (bon || choisi.has(r)) c.insertAdjacentHTML('beforeend', `<em>${bon ? 'Bonne' : 'Fausse'}</em>`); }
      $('#s-valider').remove(); img.reveler(); const le = LECONS.find(l => l.id === q.le), stop = serie.mode === 'mort' && !juste;
      $('#s-apres').innerHTML = `<div class="correction ${juste ? '' : 'faux'}"><h3>${juste ? 'Bonne réponse' : 'Ce n’est pas ça'}</h3><p>${esc(q.x)}</p><small>${esc(q.ref)}. Leçon : ${esc(le.titre)}.</small></div><div class="actions"><button class="pan large" id="s-suite" type="button">${stop || serie.i >= N ? 'Voir mon résultat' : 'Question suivante'} ${ico('fleche')}</button></div>`;
      annoncer((juste ? 'Bonne réponse. ' : 'Mauvaise réponse. ') + q.x);
      $('#s-suite').onclick = () => stop ? terminer() : poser(); $('#s-suite').focus({ preventScroll: true });
      const bas = $('#s-apres').getBoundingClientRect(); if (bas.bottom > innerHeight) $('.correction').scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
  function terminer() { E.garderSerie(null); const s = serie; quitter(); s.duree = Date.now() - s.t0; fini(s); }
}

/* ---- Contre la montre : un maximum de panneaux en 60 secondes ---- */
export function chronoPanneaux({ fini, sortir }) {
  quitter(); document.body.classList.add('en-serie'); const L = melange(PANNEAUX.filter(q => !q.id.startsWith('PM'))).slice(0, 90), fin = performance.now() + 60000, rep = {}; let i = 0, bons = 0, bloque, dernier;
  const horloge = setInterval(() => { const r = Math.max(0, fin - performance.now()); if ($('.temps')) $('.temps').textContent = Math.ceil(r / 1000); if (!r) stop(); }, 100), clavier = e => { const n = '1234'.indexOf(e.key); if (n >= 0 && e.key.length === 1) $$('.reponses button')[n]?.click(); };
  addEventListener('keydown', clavier); enCours = { nettoyer() { clearInterval(horloge); clearTimeout(dernier); removeEventListener('keydown', clavier); } };
  vue().innerHTML = `<div class="barre"><button id="s-sortir" type="button">${ico('fermer')}<span class="sr">Quitter</span></button><h1 class="num" style="flex:1;font-size:18px">Panneaux contre la montre</h1><span class="num" id="c-n">0 trouvé</span></div><p class="temps" role="timer">60</p><div id="s-corps"></div>`;
  $('#s-sortir').onclick = sortir; poser();
  function poser() {
    if (i >= L.length) return stop(); const q = L[i]; bloque = false; const code = q.id.slice(1);
    $('#s-corps').innerHTML = `<div class="panneaux eclair"><i>${svgPanneau(code)}</i></div><div class="reponses eclair-choix">${ordreReponses(q, i).map((r, k) => `<button type="button" data-r="${r}"><b>${k + 1}</b><span>${esc(q.a[r])}</span></button>`).join('')}</div>`;
    for (const b of $$('.reponses button')) b.onclick = () => {
      if (bloque) return; bloque = true; const ok = b.dataset.r === '0'; b.classList.add(ok ? 'ok' : 'ko'); if (!ok) $('.reponses [data-r="0"]').classList.add('ok'); else bons++;
      rep[q.id] = [[+b.dataset.r], ok ? 1 : 0]; E.noter(q.id, ok); i++; $('#c-n').textContent = pl(bons, 'trouvé'); dernier = setTimeout(poser, ok ? 280 : 1300);
    };
  }
  function stop() { quitter(); fini({ type: 'chrono', titre: 'Panneaux contre la montre', ids: Object.keys(rep), rep, bons, duree: 60000 }); }
}

/* ---- Résultat ---- */
export const bonnes = s => Object.values(s.rep).filter(r => r[1]).length;
export function parTheme(s) { const T = {}; for (const id in s.rep) { const t = question(id).t; (T[t] ??= [0, 0])[1]++; T[t][0] += s.rep[id][1]; } return T; }
export const nomTheme = t => ETAPES.find(e => e.id === t).titre;
export const barres = (T, noms = nomTheme) => `<ul class="barres">${Object.entries(T).map(([t, [a, n]]) => `<li><span>${esc(noms(t))}</span><b>${a} / ${n}</b><div class="j"><i class="${a / n < .7 ? 'bas' : ''}" style="width:${100 * a / n}%"></i></div></li>`).join('')}</ul>`;
export function resultat(s, { note, phrase, bon, boutons = '' }) {
  const faux = Object.keys(s.rep).filter(id => !s.rep[id][1]), T = parTheme(s); scrollTo(0, 0);
  vue().innerHTML = `<div class="titre"><h1>${esc(s.titre)}</h1></div><div class="resultat"><div><div class="note ${bon ? '' : 'rate'}"><strong>${note}</strong><p>${phrase}</p></div><div class="actions">${boutons}</div></div><div>${Object.keys(T).length > 1 ? `<h2 style="margin-bottom:16px">Par thème</h2>${barres(T)}` : `<h2>${faux.length ? 'À retravailler' : 'Rien à corriger'}</h2><p class="intro">${faux.length ? 'Tes erreurs reviendront dans « Mes erreurs » jusqu’à ce que tu les réussisses.' : 'Tout est juste. Tu peux passer à la suite.'}</p>`}</div><section class="tout" id="s-err"></section></div>`;
  if (faux.length) {
    $('#s-err').innerHTML = `<h2 style="margin-bottom:14px">${pl(faux.length, 'erreur')} à revoir</h2>`;
    for (const id of faux.slice(0, 60)) $('#s-err').append(depliant(question(id), s.rep[id][0]));
  }
}
export function depliant(q, choix = []) {
  const d = document.createElement('details'); d.innerHTML = `<summary>${esc(q.q)}</summary><div><div class="im"></div><ul>${q.a.map((r, i) => q.ok.includes(i) ? `<li class="v">Bonne réponse : ${esc(r)}</li>` : choix.includes(i) ? `<li class="f">Ta réponse : ${esc(r)}</li>` : '').join('')}${choix.length ? '' : '<li class="f">Tu n’as pas répondu.</li>'}</ul><p>${esc(q.x)}</p></div>`;
  let img; d.ontoggle = () => { if (d.open && !img) { const [el, v] = visuelFixe(q.v); $('.im', d).append(el); img = v; } else if (!d.open && img) { img.detruire(); img = null; $('.im', d).replaceChildren(); } }; return d;
}
