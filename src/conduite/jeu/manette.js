// Commandes : manette (DualSense et autres), clavier, écran tactile. Donne des axes (volant, pédales) et des appuis nommés.
const zm = (x, z = .09) => Math.abs(x) < z ? 0 : (x - Math.sign(x) * z) / (1 - z);
const CLE = 'n40-jeu-manette';
/* boutons de la manette : seul, puis avec □ tenu (2) */
const SEUL = { 0: 'valider', 3: 'camera', 8: 'aide', 9: 'pause', 12: 'haut', 13: 'essuie', 14: 'cligG', 15: 'cligD', 17: 'touche' }, AVEC = { 0: 'moteur', 1: 'ceinture', 3: 'telephone', 5: 'abar', 4: 'lave', 12: 'route', 13: 'lave', 14: 'detresse', 15: 'abav' }, MENU = { 0: 'valider', 1: 'retour', 9: 'pause', 12: 'haut', 13: 'bas', 14: 'gauche', 15: 'droite' };
const TOUCHES = { KeyF: 'phares', KeyG: 'route', KeyA: 'cligG', KeyQ: 'cligG', KeyE: 'cligD', KeyV: 'essuie', KeyL: 'lave', KeyX: 'detresse', KeyB: 'abav', KeyN: 'abar', KeyI: 'moteur', KeyK: 'ceinture', KeyC: 'camera', Tab: 'aide', KeyP: 'pause', Escape: 'pause', KeyT: 'telephone', KeyR: 'r-1', Digit0: 'r0', Digit1: 'r1', Digit2: 'r2', Digit3: 'r3', Digit4: 'r4', Digit5: 'r5', Numpad0: 'r0', Numpad1: 'r1', Numpad2: 'r2', Numpad3: 'r3', Numpad4: 'r4', Numpad5: 'r5', PageUp: 'monter', PageDown: 'descendre' };
export class Commandes {
  constructor() {
    this.dir = 0; this.gaz = 0; this.frein = 0; this.embr = 0; this.regard = 0; this.klaxon = this.appel = this.arriere = false; this.manuelle = false; this.menu = true; this.appuis = new Set(); this.avant = []; this.touches = {}; this.tac = { dir: 0, gaz: 0, frein: 0, embr: 0 }; this.carre = 0; this.source = matchMedia('(pointer: coarse)').matches ? 'tactile' : 'clavier'; this.fini = new AbortController(); const s = { signal: this.fini.signal }; this.pedales = false; this.incline = null; this.aInc = null;
    try { this.carte = JSON.parse(localStorage.getItem(CLE)); this.pedales = localStorage.getItem('n40-jeu-pedales') === '1'; } catch { }
    addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; if (/^Arrow|Space|Tab|Page/.test(k) && !this.menu) e.preventDefault(); if (this.menu && (e.repeat ? /Enter|Space/.test(k) : /^Arrow(Up|Down)/.test(k))) e.preventDefault(); if (e.repeat) return; this.touches[k] = 1; if (k === 'Space' && !this.menu) { this.fmT = performance.now(); this.source = 'clavier'; return; } if (this.menu) { const M = { ArrowUp: 'haut', ArrowDown: 'bas', ArrowLeft: 'gauche', ArrowRight: 'droite', Escape: 'retour', KeyP: 'pause' }[k]; if (M) this.appuis.add(M); const q = document.activeElement; if (/Enter$/.test(k) && (!q || q === document.body || q.closest('.nj'))) { e.preventDefault(); this.appuis.add('valider'); } if (M || /Enter$/.test(k)) this.source = 'clavier'; return; } const a = TOUCHES[k]; if (a) this.appuis.add(a); if (a || /^Arrow|Key[WZSDHYU]|Shift/.test(k)) this.source = 'clavier'; }, s);
    addEventListener('keyup', e => { this.touches[e.code] = 0; if (e.code === 'Space') this.lacherFM(); }, s); addEventListener('blur', () => { this.touches = {}; }, s); addEventListener('gamepadconnected', e => { this.surConnexion?.(e.gamepad); }, s); addEventListener('gamepaddisconnected', () => { this.pedalesOff(); this.surPerte?.(); }, s); this.pedalesRetrouver();
    // incliner le téléphone comme un volant : angle de la pesanteur dans le plan de l'écran
    addEventListener('devicemotion', e => { const q = e.accelerationIncludingGravity; if (!q || q.x === null || Math.hypot(q.x, q.y) < 2.2) return; const o = ((screen.orientation?.angle ?? window.orientation ?? 0) + 360) % 360, n = o === 90 ? Math.atan2(q.y, q.x) : o === 270 ? Math.atan2(-q.y, -q.x) : Math.atan2(-q.x, q.y); const d = n - (this.aInc ?? n); this.aInc = (this.aInc ?? n) + Math.atan2(Math.sin(d), Math.cos(d)) * .35; }, s);
  }
  // frein à main : un appui bref le serre ou le desserre, un appui tenu le dose, et il revient quand on lâche
  tenirFM() { if (!this.fmT) this.fmT = performance.now(); }
  lacherFM() { if (this.fmT && performance.now() - this.fmT < 260 && !this.menu) this.appuis.add('freinMain'); this.fmT = 0; }
  get dose() { return this.fmT ? Math.max(0, Math.min(1, (performance.now() - this.fmT - 200) / 1100)) : 0; }
  manette() { const L = navigator.getGamepads?.() ?? []; let b = null; for (const g of L) if (g?.connected && g.buttons.length >= 6) { if (!b || g.timestamp > b.timestamp) b = g; } return b; }
  nom(g) { const i = g.id; return /0ce6|dualsense|054c.*0df2/i.test(i) ? 'Manette PS5 (DualSense)' : /054c|09cc|05c4|dualshock|wireless controller/i.test(i) ? 'Manette PlayStation' : /045e|xbox|xinput/i.test(i) ? 'Manette Xbox' : i.replace(/\(.*$/, '').trim().slice(0, 40) || 'Manette'; }
  lire(g) {      // valeurs brutes utiles, avec réglage appris si le téléphone range les touches autrement
    const c = this.carte?.id === g.id ? this.carte : null, v = d => { if (!d) return 0; if (d.t === 'b') return g.buttons[d.i]?.value ?? 0; const x = g.axes[d.i] ?? d.r; return Math.min(1, Math.max(0, (x - d.r) / (d.p - d.r))); }, b = i => g.buttons[i]?.pressed;
    if (c) return { dir: zm(g.axes[c.dir.i] * c.dir.s), gaz: v(c.gaz), frein: v(c.frein), rx: 0, ry: v(c.embr), b };
    let gaz = g.buttons[7]?.value ?? 0, frein = g.buttons[6]?.value ?? 0; let ix = 2, iy = 3;
    if (g.mapping !== 'standard' && g.axes.length >= 6) { const t = i => { const x = g.axes[i]; return (this.vuAxe ??= {})[i] || Math.abs(x) > .01 && x !== 0 ? ((this.vuAxe[i] = 1), Math.max(0, (x + 1) / 2)) : 0; }; gaz = Math.max(gaz, t(5)); frein = Math.max(frein, t(4)); }
    return { dir: zm(g.axes[0] ?? 0), gaz, frein, rx: zm(g.axes[ix] ?? 0, this.manuelle && (g.axes[iy] ?? 0) > .25 ? .6 : .18), ry: Math.max(0, zm(g.axes[iy] ?? 0, .12)), b };
  }
  maj(dt) {
    const g = this.manette(), P = this.avant; this.g = g; this.combo = false; this.pedalesMaj();
    if (g) {
      const l = this.lire(g); if (Math.abs(l.dir) > .15 || l.gaz > .1 || l.frein > .1 || g.buttons.some(b => b.pressed)) this.source = 'manette'; const c = l.b(2);
      for (let i = 0; i < 18; i++) { const d = !!l.b(i); if (d && !P[i]) { if (this.menu) { if (MENU[i]) this.appuis.add(MENU[i]); } else if (i === 2) { this.carre = performance.now(); this.carreU = 0; } else if (c) { if (AVEC[i]) { this.appuis.add(AVEC[i]); this.carreU = 1; } } else if (i === 4 || i === 5) this.appuis.add(this.manuelle ? (i === 5 ? 'monter' : 'descendre') : i === 5 ? 'cligD' : 'cligG'); else if (SEUL[i] && i !== 12) this.appuis.add(SEUL[i]); if (i === 0 && !this.menu && !c) this.klx = 1; if (i === 1 && !this.menu && !c) this.tenirFM(); } if (!d && P[i] && i === 1 && this.fmT) this.lacherFM(); if (!d && P[i] && i === 2 && !this.menu && !this.carreU && performance.now() - this.carre < 450) this.appuis.add('phares'); if (!d && i === 0) this.klx = 0; P[i] = d; }
      this.combo = c && !this.menu && performance.now() - this.carre > 260;
      if (this.source === 'manette') { const y = g.axes[1] ?? 0; for (const [a, on] of [['haut', y < -.6], ['bas', y > .6]]) { if (this.menu && on && !P['s' + a]) this.appuis.add(a); P['s' + a] = on; } this.dir = Math.sign(l.dir) * Math.abs(l.dir) ** 1.45; this.gaz = l.gaz; const inv = this.manuelle && this.pedales; this.frein = inv ? l.ry : l.frein; this.embr = this.manuelle ? inv ? l.frein : l.ry : 0; this.regard = l.rx; this.klaxon = !!(this.klx && !c || l.b(10)); this.appel = !c && !!l.b(12); this.arriere = !!l.b(11); return; }
    }
    const t = this.touches;
    if (this.source === 'tactile') { const T = this.tac; this.dir = this.incline && this.aInc !== null ? Math.max(-1, Math.min(1, zm(Math.atan2(Math.sin(this.aInc - (this.inc0 ?? 0)), Math.cos(this.aInc - (this.inc0 ?? 0))) / .62, .05))) : T.dir; this.gaz = T.gaz; this.frein = T.frein; this.embr = this.manuelle ? T.embr : 0; this.regard = T.regard || 0; this.klaxon = !!T.klaxon; this.appel = !!T.appel; this.arriere = !!T.arriere; return; }
    const d = (t.ArrowRight || t.KeyD ? 1 : 0) - (t.ArrowLeft ? 1 : 0), v = d ? 2.4 : 4.5; this.dir += Math.max(-v * dt, Math.min(v * dt, d - this.dir)); const mont = (x, on, k) => on ? Math.min(1, x + dt * k) : Math.max(0, x - dt * 5); const doux = this.manuelle && (this.tours ?? 0) < 2600 ? .9 : 2.2; this.gaz = t.ArrowUp || t.KeyW || t.KeyZ ? this.manuelle && this.gaz < .5 ? Math.min(1, this.gaz + dt * doux) : Math.min(1, this.gaz + dt * 1.1) : Math.max(0, this.gaz - dt * 4); this.frein = mont(this.frein, t.ArrowDown || t.KeyS, 2.8); { const r = (t.Semicolon || t.KeyM ? 1 : 0) - (t.KeyJ ? 1 : 0); this.regard += Math.max(-5 * dt, Math.min(5 * dt, r * .85 - this.regard)); } this.klaxon = !!t.KeyH; this.appel = !!t.KeyY; this.arriere = !!t.KeyU;
    // au clavier, la pédale remonte vite jusqu'au point de patinage, puis lentement
    if (this.manuelle) { const on = t.ShiftLeft || t.ShiftRight; this.embr = on ? Math.min(1, this.embr + dt * 6) : Math.max(0, this.embr - dt * (this.embr > .70 ? 2.2 : this.embr > .34 ? .34 : 2.4)); } else this.embr = 0;
  }
  pris(a) { return this.appuis.delete(a); }
  centrer() { this.inc0 = this.aInc ?? 0; }
  // vibrations comptées : les longues s'arrêtent d'elles-mêmes, pour ménager la batterie de la manette
  vibrer(fort, faible, ms) { const n = performance.now(); this.res = Math.min(3500, (this.res ?? 3500) + (n - (this.tv ?? n)) * .35); this.tv = n; if (fort < .55) { if (this.res < ms) return; this.res -= ms; } const v = this.g?.vibrationActuator; if (this.source === 'manette' && v?.playEffect) { try { v.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(1, fort), weakMagnitude: Math.min(1, faible) })?.catch?.(() => { }); } catch { } } else if (this.source === 'tactile' && fort > .5) navigator.vibrate?.(Math.min(200, ms)); }
  // apprentissage : on relâche tout, puis on bouge une commande à la fois
  repos() { const g = this.manette(); return g && { axes: [...g.axes], b: g.buttons.map(b => b.value) }; }
  bouge(r) { const g = this.manette(); if (!g || !r) return null; let m = null, k = .55; g.buttons.forEach((b, i) => { if (b.value - r.b[i] > k) { k = b.value - r.b[i]; m = { t: 'b', i }; } }); if (m) return m; g.axes.forEach((x, i) => { const d = Math.abs(x - r.axes[i]); if (d > k) { k = d; m = { t: 'a', i, r: r.axes[i], p: x > r.axes[i] ? 1 : -1 }; } }); return m; }
  garder(c) { const g = this.manette(); this.carte = { id: g.id, ...c }; try { localStorage.setItem(CLE, JSON.stringify(this.carte)); } catch { } }
  oublier() { this.carte = null; try { localStorage.removeItem(CLE); } catch { } }
  reglerPedales(v) { this.pedales = v; try { localStorage.setItem('n40-jeu-pedales', v ? '1' : '0'); } catch { } }

  // --- gâchettes adaptatives DualSense (WebHID, bonus : les entrées restent Gamepad)
  // Rapport commun de 47 octets : drapeaux, puis bloc R2 (10..20) et L2 (21..31), mode 0x21 = résistance par zones.
  // USB : rapport 0x02. Bluetooth : rapport 0x31, séquence, étiquette 0x10, CRC32 amorcé par 0xA2.
  get pedalesDispo() { return !!navigator.hid && !!this.manette(); } // le choix WebHID filtre déjà les DualSense
  get installee() { return matchMedia('(display-mode: standalone)').matches || !!navigator.standalone; } // PWA : la fenêtre d'autorisation WebHID ne s'y ouvre pas
  async pedalesRetrouver() { try { const L = await navigator.hid?.getDevices() ?? []; const d = L.find(x => x.vendorId === 0x054c && [0x0ce6, 0x0df2].includes(x.productId)); if (d) await this.pedalesOuvrir(d); } catch { } }
  async activerPedales() {
    try {
      const L = await navigator.hid.requestDevice({ filters: [{ vendorId: 0x054c, productId: 0x0ce6 }, { vendorId: 0x054c, productId: 0x0df2 }] });
      if (!L.length) { this.pedalesMsg = 'Aucune DualSense choisie : les pédales restent molles, le jeu continue.'; return false; }
      await this.pedalesOuvrir(L[0]); this.pedalesMsg = 'Pédales actives : appuie sur L2 et R2, tu dois sentir la résistance.'; return true;
    } catch { this.pedalesMsg = 'Autorisation refusée : les pédales restent molles, le jeu continue normalement.'; return false; }
  }
  async pedalesOuvrir(d) {
    if (!d.opened) await d.open();
    const rapports = d.collections.flatMap(c => c.outputReports ?? []).map(r => r.reportId);
    this.hid = d; this.hidBT = rapports.includes(0x31) && !rapports.includes(0x02); this.hidSeq = 0; this.pedalesCle = null; this.lumierePrete = false;
    d.oninputreport = null;
  }
  bloc(niveaux) { // 10 zones de course, niveau 1..8 par zone, 0 = libre
    const b = new Uint8Array(11); if (!niveaux) { b[0] = 0x05; return b; } b[0] = 0x21; let act = 0, niv = 0;
    niveaux.forEach((n, z) => { if (n) { act |= 1 << z; niv = (niv | ((n - 1) << (3 * z))) >>> 0; } });
    b[1] = act & 255; b[2] = act >> 8; b[3] = niv & 255; b[4] = niv >> 8 & 255; b[5] = niv >> 16 & 255; b[6] = niv >> 24 & 255; return b;
  }
  crc32(octets) { let c = 0xFFFFFFFF; for (const o of octets) { c ^= o; for (let i = 0; i < 8; i++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; } return (c ^ 0xFFFFFFFF) >>> 0; }
  pedalesEnvoi(gauche, droite, couleur = [0, 0, 64]) {
    const d = this.hid; if (!d?.opened) return;
    const commun = new Uint8Array(47); commun[0] = 0x04 | 0x08; commun[1] = 0x04; commun.set(this.bloc(droite), 10); commun.set(this.bloc(gauche), 21);
    // barre lumineuse : drapeau 0x04 dans l'octet 1, RGB aux octets 44..46. Au premier envoi, le setup (octets 38 et 41) éteint le bleu du firmware.
    if (!this.lumierePrete) { commun[38] = 0x02; commun[41] = 0x02; this.lumierePrete = true; }
    commun.set(couleur, 44);
    try {
      if (!this.hidBT) { d.sendReport(0x02, commun).catch(() => { }); return; }
      const data = new Uint8Array(77); data[0] = (this.hidSeq++ & 15) << 4; data[1] = 0x10; data.set(commun, 2);
      const crc = this.crc32([0xA2, 0x31, ...data.slice(0, 73)]); data[73] = crc & 255; data[74] = crc >> 8 & 255; data[75] = crc >> 16 & 255; data[76] = crc >> 24 & 255;
      d.sendReport(0x31, data).catch(() => { });
    } catch { }
  }
  pedalesMaj() {
    if (!this.hid) return;
    const actif = !this.menu && this.source === 'manette' && !!this.g;
    const embrayage = actif && this.manuelle && this.pedales;
    // frein : mou au début, dur en fin de course. gaz : résistance légère régulière.
    // embrayage : le point de patinage (pédale entre 0,30 et 0,72) se sent, zones 3 à 7 plus dures, puis ça relâche.
    const gauche = !actif ? null : embrayage ? [2, 2, 2, 5, 6, 6, 5, 3, 2, 2] : [1, 2, 3, 4, 5, 6, 7, 8, 8, 8];
    const droite = actif ? [1, 1, 2, 2, 2, 3, 3, 3, 3, 3] : null;
    const couleur = actif ? (this.lumiere ?? [0, 180, 60]) : [0, 0, 64];
    const cle = (gauche?.join() ?? '-') + '/' + (droite?.join() ?? '-') + '/' + couleur.join();
    if (cle === this.pedalesCle) return; this.pedalesCle = cle; this.pedalesEnvoi(gauche, droite, couleur);
  }
  pedalesOff() { if (this.hid && this.pedalesCle !== '-/-/0,0,64') { this.pedalesCle = '-/-/0,0,64'; this.pedalesEnvoi(null, null, [0, 0, 64]); } }
  detruire() { this.pedalesOff(); this.hid?.close?.().catch?.(() => { }); this.fini.abort(); }
}
