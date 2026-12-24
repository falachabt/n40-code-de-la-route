// Lecture à voix haute. D'abord les fichiers audio de la question s'ils existent, sinon la voix française de l'appareil.
// voix.json : « ids » liste les questions enregistrées. Les réponses étant mélangées, chaque question a un fichier par morceau :
//   /voix/ID/q.mp3 (énoncé), /voix/ID/0.mp3, 1.mp3… (réponses, dans l'ordre de la banque), et /voix/mots/a.mp3 à d.mp3 (« Réponse A »), /voix/mots/plusieurs.mp3.
// Comme à l'examen depuis septembre 2023 : la question dit s'il y a une seule ou plusieurs bonnes réponses, jamais combien.
import V from './voix.json';
const LUES = new Set(V.ids), PAR_LETTRE = 70, synthese = () => typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
export const attendues = n => n > 1 ? 'Plusieurs bonnes réponses' : 'Une seule bonne réponse';
export const peutParler = () => !!synthese() || LUES.size > 0;

/* Les morceaux d'une question, dans l'ordre affiché. */
export function morceaux(q, ordre) {
  const f = LUES.has(q.id), u = n => f ? `${V.base}${n}.mp3?v=${V.version}` : null, d = encodeURIComponent(q.id);
  return [{ t: q.q, u: u(d + '/q') }, ...(q.ok.length > 1 ? [{ t: 'Plusieurs bonnes réponses.', u: u('mots/plusieurs') }] : []),
    ...ordre.flatMap((x, k) => f ? [{ t: `Réponse ${'ABCD'[k]}.`, u: u('mots/' + 'abcd'[k]) }, { t: q.a[x], u: u(`${d}/${x}`) }] : [{ t: `Réponse ${'ABCD'[k]} : ${q.a[x]}.` }])];
}
export const dureeLue = L => L.reduce((s, m) => s + m.t.length * PAR_LETTRE + 350, 0);

/* La meilleure voix française. Celles de l'appareil d'abord : une voix « en ligne » envoie le texte lu à l'éditeur du navigateur. */
function choisir() {
  const L = synthese().getVoices().filter(v => /^fr/i.test(v.lang)), note = v => (/natural|neural|premium|enhanced|améliorée/i.test(v.name) ? 8 : 0) + (/FR$/i.test(v.lang) ? 4 : 0) + (/siri/i.test(v.name) ? 2 : 0) + (v.localService ? 16 : 0);
  return L.sort((a, b) => note(b) - note(a))[0] ?? null;
}

let courante = 0, son = null, minuteries = [], enonces = [], attente = null;
const plus = (f, ms) => { const t = setTimeout(f, ms); minuteries.push(t); return t; };
/* Coupe net : plus aucun son, plus aucun rappel de l'ancienne lecture. */
export function taire() {
  courante++; minuteries.forEach(clearTimeout); minuteries = []; enonces = []; if (attente) { removeEventListener('pointerup', attente); attente = null; }
  try { synthese()?.cancel(); } catch { /* rien à arrêter */ } if (son) { son.onended = son.onerror = null; son.pause(); }
}

/* Lit les morceaux, puis appelle fin() une seule fois. fin() arrive toujours : si la voix ne démarre pas ou ne dit jamais
   qu'elle a fini, une durée calculée sur la longueur du texte prend le relais. bloque() : le navigateur attend un geste. */
export function lire(L, { fin, bloque } = {}) {
  taire(); const moi = courante, la = () => moi === courante; let clos = false;
  const finir = () => { if (!clos && la()) { clos = true; fin?.(); } };
  const secours = () => plus(finir, dureeLue(L));
  // Après un rechargement, les téléphones refusent la voix jusqu'au premier toucher : elle part à ce moment-là.
  const refus = () => { if (!la() || attente) return; bloque?.(); secours(); attente = () => { attente = null; if (la() && !clos) lire(L, { fin, bloque }); }; addEventListener('pointerup', attente, { once: true }); };
  const synthetiser = de => {
    const S = synthese(); if (!S) return secours();
    const v = choisir(); let parti = false;
    enonces = L.slice(de).map((m, i, T) => {
      const u = new SpeechSynthesisUtterance(m.t); u.lang = 'fr-FR'; if (v) u.voice = v; let garde;
      u.onstart = () => { if (!la()) return; parti = true; garde = plus(finir, dureeLue(T.slice(i)) * 1.7 + 3000); };
      u.onend = () => { if (!la()) return; clearTimeout(garde); if (i === T.length - 1) finir(); };
      u.onerror = e => { if (!la()) return; if (e.error === 'not-allowed') return refus(); if (i === T.length - 1) finir(); };
      return u;
    });
    const parler = () => { if (!la()) return; try { S.resume(); enonces.forEach(u => S.speak(u)); } catch { return secours(); } plus(() => { if (la() && !parti && !attente) secours(); }, 2500); };
    S.speaking || S.pending ? plus(parler, 80) : parler();   // certains téléphones avalent la phrase dite juste après une coupure
  };
  if (!L.every(m => m.u)) return synthetiser(0);
  L.slice(1).forEach(m => fetch(m.u, { priority: 'low' }).catch(() => { }));   // la suite est déjà là quand l'énoncé finit : pas de trou entre deux morceaux
  son ??= new Audio(); son.preload = 'auto';              // un seul lecteur pour tout : l'autorisation du premier appui reste valable
  const jouer = i => {
    if (!la()) return; if (i === L.length) return finir(); let garde;
    son.onended = () => { clearTimeout(garde); jouer(i + 1); }; son.onerror = () => { clearTimeout(garde); if (la()) synthetiser(i); }; son.src = L[i].u;
    son.play().then(() => { if (la()) garde = plus(() => jouer(i + 1), dureeLue([L[i]]) * 2.5 + 4000); }, e => { if (!la()) return; if (e.name === 'NotAllowedError') refus(); else if (e.name !== 'AbortError') synthetiser(i); });
  };
  jouer(0);
}
if (typeof window !== 'undefined') { addEventListener('pagehide', taire); synthese()?.getVoices(); }
