// Lecture à voix haute, avec la voix française de l'appareil.
export const peutParler = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export function taire() { try { window.speechSynthesis?.cancel(); } catch { /* rien à arrêter */ } }
export function dire(t) {
  taire(); if (!peutParler()) return;
  try {
    const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR';
    const v = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)); u.voice = v.find(v => /FR$/i.test(v.lang) && v.localService) ?? v[0] ?? null;
    speechSynthesis.speak(u);
  } catch { /* pas de voix ici */ }
}
