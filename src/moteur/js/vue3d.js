// Affichage des situations 3D. Un seul moteur WebGL, partagé : chaque scène est dessinée puis copiée dans sa propre toile.
import { T, definirChargeur } from './modeles.js';
import { construire, camera, trajectoire, cap, animer } from './scene.js';

let moteur, panneaux = {};
const RETROS = { retro: 3.4, retroG: 1.45, retroD: 1.45 };
export const donnerPanneaux = p => { panneaux = p; };
export function webgl() {
  if (moteur !== undefined) return moteur;
  try {
    moteur = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    moteur.shadowMap.enabled = true; moteur.shadowMap.type = T.PCFSoftShadowMap; moteur.setPixelRatio(1);
  } catch { moteur = null; }
  return moteur;
}
// Un panneau SVG devient une texture nette.
definirChargeur(code => new Promise(ok => {
  const s = panneaux[code]; if (!s) return ok(null);
  const vb = /viewBox="([^"]+)"/.exec(s)?.[1].split(/[\s,]+/).map(Number) ?? [0, 0, 1, 1], ratio = vb[2] / vb[3], h = 256, w = Math.round(h * ratio), im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; ok({ tex: t, ratio });
  };
  im.onerror = () => ok(null);
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', `<svg width="${w}" height="${h}" `));
}));

const doux = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Monte une scène dans « boite » et rend de quoi la piloter.
export function monter(boite, spec, { vue, retros = true, titre = 'Situation de conduite en 3D' } = {}) {
  boite.classList.add('scene'); boite.replaceChildren();
  const toile = document.createElement('canvas'); toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', titre); boite.append(toile);
  if (!webgl()) { const p = document.createElement('p'); p.className = 'sans3d'; p.textContent = 'Ton navigateur n’affiche pas la 3D. Essaie avec Chrome à jour.'; boite.append(p); return { vue() { }, rejouer() { }, detruire() { }, pret: Promise.resolve() }; }
  let R, vues = vue ?? spec.cam ?? 'pov', vivant = true, phase = 0, minuterie, image, vie, visible = false, ecoule = 0, avant = 0, lents = 0, retr = [], cadran;
  const dessiner = () => {
    if (!R || !vivant) return;
    const l = boite.clientWidth, h = boite.clientHeight; if (!l || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    peindre(toile, l, h, dpr, vues);
    const pov = vues === 'pov'; for (const [c, k] of retr) { c.hidden = !pov; if (pov) peindre(c, c.clientWidth, c.clientWidth / RETROS[k], dpr, k); }
    if (cadran) cadran.hidden = !pov;
  };
  const peindre = (c, l, h, dpr, v) => {
    const w = Math.round(l * dpr), k = Math.round(h * dpr); if (!w || !k) return;
    if (c.width !== w || c.height !== k) { c.width = w; c.height = k; }
    moteur.setSize(w, k, false); moteur.render(R.scene, camera(R, v, l / h)); c.getContext('2d').drawImage(moteur.domElement, 0, 0);
  };
  const clignoter = () => { phase ^= 1; for (const b of R.blinks) b.visible = !!((b.userData.phase ?? 0) ^ phase); if (cadran) cadran.classList.toggle('eteint', !phase); if (document.visibilityState === 'visible' && !image && !vie) dessiner(); };
  // Passants et trafic d'en face : 20 images par seconde au plus, seulement à l'écran, 30 secondes, et rien si l'appareil peine.
  const vivre = t => {
    if (!vivant || !visible || ecoule > 30 || lents > 5) { vie = 0; return; }
    vie = requestAnimationFrame(vivre); if (t - avant < 48 || image) return;
    ecoule += Math.min(.1, (t - avant) / 1000); avant = t; const d = performance.now(); animer(R, ecoule); dessiner(); if (performance.now() - d > 34) lents++; else lents = Math.max(0, lents - .2);
  };
  const oeil = new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; if (visible && !vie && R?.ambiants.length && !calme()) { avant = performance.now(); vie = requestAnimationFrame(vivre); } }, { threshold: .25 });
  const taille = new ResizeObserver(() => dessiner());
  const pret = construire(spec).then(r => {
    if (!vivant) return liberer(r); R = r;
    if (spec.retro && retros) for (const k of Object.keys(RETROS)) { const c = document.createElement('canvas'); c.className = 'miroir ' + k; c.style.aspectRatio = RETROS[k]; c.setAttribute('aria-hidden', 'true'); boite.append(c); retr.push([c, k]); }
    if (spec.sp || spec.cg) { cadran = document.createElement('div'); cadran.className = 'cadran'; cadran.innerHTML = (spec.cg ? `<svg viewBox="0 0 24 24" class="cg" role="img" aria-label="Clignotant ${spec.cg === 'D' ? 'à droite' : 'à gauche'}"><path d="${spec.cg === 'D' ? 'M3 8h9V3l9 9-9 9v-5H3z' : 'M21 8h-9V3l-9 9 9 9v-5h9z'}"/></svg>` : '') + (spec.sp ? `<b>${spec.sp}</b><span>km/h</span>` : ''); boite.append(cadran); }
    animer(R, 0); taille.observe(boite); dessiner(); oeil.observe(boite); boite.classList.add('prete');
    if (R.blinks.length && !calme()) minuterie = setInterval(clignoter, 430);
  }).catch(e => { console.error('scène', e); });
  return {
    pret,
    vue(v) { vues = v ?? (vues === 'pov' ? 'drone' : 'pov'); dessiner(); return vues; },
    laquelle: () => vues,
    // Montre l'ordre de passage, vague par vague.
    rejouer() {
      if (!R || !spec.ordre) return; cancelAnimationFrame(image); vues = 'drone';
      const acteurs = spec.ordre.flatMap((vague, i) => vague.map(b => {
        const g = b === 'S' ? R.moi : R.mobiles.find(o => o.bras === b)?.g; if (!g) return;
        const d = g.userData.depart ??= { x: g.position.x, z: g.position.z, r: g.rotation.y }, mv = b === 'S' ? spec.mvS : spec.v.find(v => v[2] === b)[3];
        return { g, d, i, P: trajectoire(b, mv, Math.max(Math.abs(b === 'S' || b === 'N' ? d.z : d.x), 6), 46) };
      })).filter(Boolean);
      const PAS = 1700, DUREE = 2600, t0 = performance.now() + 350, fin = (spec.ordre.length - 1) * PAS + DUREE + 500;
      const etape = t => {
        if (!vivant) return; const e = t - t0;
        for (const a of acteurs) {
          const u = Math.min(1, Math.max(0, (e - a.i * PAS) / DUREE)), f = doux(u) * (a.P.length - 1), n = Math.min(a.P.length - 2, Math.floor(f)), r = f - n, p = a.P[n], q = a.P[n + 1];
          a.g.position.x = p[0] + (q[0] - p[0]) * r; a.g.position.z = p[1] + (q[1] - p[1]) * r;
          if (u > 0 && (q[0] !== p[0] || q[1] !== p[1])) a.g.rotation.y = cap([q[0] - p[0], q[1] - p[1]]);
        }
        dessiner();
        if (e < fin && !calme()) image = requestAnimationFrame(etape);
        else { image = 0; for (const a of acteurs) { a.g.position.x = a.d.x; a.g.position.z = a.d.z; a.g.rotation.y = a.d.r; } dessiner(); }
      };
      image = requestAnimationFrame(etape);
    },
    redessiner: dessiner,
    detruire() { vivant = false; clearInterval(minuterie); cancelAnimationFrame(image); cancelAnimationFrame(vie); oeil.disconnect(); taille.disconnect(); if (R) liberer(R); R = null; }
  };
}
function liberer(R) { R.scene.traverse(o => { o.geometry?.dispose(); o.shadow?.map?.dispose(); }); }
