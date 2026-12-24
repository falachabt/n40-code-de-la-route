// Mettre N40 sur l'écran d'accueil. Android : le navigateur ouvre son installation sur notre bouton. iPhone : aucun site ne peut la lancer, on montre les gestes.
import { useSyncExternalStore } from 'react';
import { aLAncienne } from './demenagement.js';
const CLE = 'n40-installer', JOUR = 864e5;
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) ?? {}; } catch { return {}; } }, ecrire = o => { try { localStorage.setItem(CLE, JSON.stringify({ ...lire(), ...o })); } catch { /* sans stockage, on proposera peut-être deux fois */ } };

/* Où sommes-nous ? { sys: 'android' | 'iphone' | 'ipad' | 'ordi', nav, v, dans } ; dans : la page est ouverte à l'intérieur d'une autre application. */
export function appareil(ua = navigator.userAgent, doigts = navigator.maxTouchPoints) {
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && doigts > 1), sys = /Android/.test(ua) ? 'android' : /iPhone|iPod/.test(ua) ? 'iphone' : ipad ? 'ipad' : 'ordi', ios = sys === 'iphone' || sys === 'ipad';
  const dans = /Instagram|FBAN|FBAV|FB_IAB|Snapchat|TikTok|musical_ly|BytedanceWebview|LinkedInApp|Pinterest|Line\//i.test(ua) || (sys === 'android' && /; wv\)/.test(ua)) || (ios && !/Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));
  const nav = /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox|FxiOS/.test(ua) ? 'firefox' : /EdgA|EdgiOS|Edg\//.test(ua) ? 'edge' : /OPR|OPT\//.test(ua) ? 'opera' : /CriOS|Chrome/.test(ua) ? 'chrome' : 'safari';
  return { sys, ios, dans, nav, v: +(/Version\/(\d+)/.exec(ua)?.[1] ?? 0) };
}
export const enApplication = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const DEPART = { pret: false, installee: false, demande: null }; let S = DEPART; const ecoute = new Set(), poser = o => { S = { ...S, ...o }; ecoute.forEach(f => f()); };
export const useInstaller = () => useSyncExternalStore(f => { ecoute.add(f); return () => ecoute.delete(f); }, () => S, () => DEPART);

let parti = false;
export async function suivreInstallation() {
  if (parti) return; parti = true;
  // L'invitation du navigateur peut arriver avant nous : le petit script de la page la garde (voir layout.jsx).
  const prendre = () => poser({ demande: window.n40installation ?? null }); addEventListener('n40-installation', prendre); addEventListener('appinstalled', () => { ecrire({ ok: 1 }); poser({ installee: true, demande: null }); });
  if (enApplication()) ecrire({ ok: 1 });
  let deja = enApplication() || !!lire().ok;
  if (window.n40installation) { deja = false; if (lire().ok) ecrire({ ok: 0 }); }              // le navigateur la propose encore : elle a été retirée du téléphone
  else if (!deja) try { deja = (await navigator.getInstalledRelatedApps?.())?.length > 0; } catch { /* pas partout */ }
  poser({ pret: true, installee: deja, demande: window.n40installation ?? null });
}

/* Quand proposer : trois séries finies, ou un deuxième jour. Refusé : on attend 14 jours, puis 60, puis plus jamais. Le profil garde l'accès. */
const PATIENCE = [0, 14, 60];
export function aProposer(etat, app = appareil()) {
  if (aLAncienne() || !S.pret || S.installee || app.dans || app.sys === 'ordi') return false;
  if (!S.demande && app.sys === 'android' && ['chrome', 'edge'].includes(app.nav)) return false;        // ces navigateurs le disent quand c'est possible : sinon, elle y est sans doute déjà
  const { non = 0, t = 0, ok } = lire(); if (ok || non >= PATIENCE.length || Date.now() - t < PATIENCE[non] * JOUR) return false;
  return etat.sess.length >= 3 || (etat.sess.length >= 1 && Object.keys(etat.jours).length >= 2);
}
export const refuser = () => ecrire({ non: (lire().non ?? 0) + 1, t: Date.now() }), noterFait = () => { ecrire({ ok: 1 }); poser({ installee: true }); };
/* Ouvre l'installation du navigateur. Rend true si la personne accepte. L'invitation ne sert qu'une fois. */
export async function installer() {
  const d = S.demande; if (!d) return false; window.n40installation = null; poser({ demande: null });
  try { await d.prompt(); return (await d.userChoice).outcome === 'accepted'; } catch { return false; }
}

/* Une application reste ouverte des jours : au retour, si le site a changé, on recharge. Jamais au milieu d'une série (posé seulement sur les pages du site) ni sous un panneau. */
let cache = 0, verifie = 0;
export async function auRetour() {
  if (document.visibilityState === 'hidden') { cache = Date.now(); return; }
  if (!cache || Date.now() - cache < 30 * 60_000 || Date.now() - verifie < 30 * 60_000) return; verifie = Date.now();
  try { const v = (await (await fetch('/version', { cache: 'no-store' })).text()).trim(); if (v && v !== process.env.VERSION && !document.querySelector('dialog[open]') && !document.activeElement?.matches('input, textarea')) location.reload(); } catch { /* pas de réseau : on garde la page */ }
}
export const garderHorsLigne = () => { if (location.protocol === "https:" || location.hostname === "localhost") navigator.serviceWorker?.register('/sw.js', { updateViaCache: 'none' }).catch(() => { }); };
