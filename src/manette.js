// Commandes : manette (DualSense et autres), clavier, écran tactile.
const zm = (x, z = .09) => Math.abs(x) < z ? 0 : (x - Math.sign(x) * z) / (1 - z);
export const ACTIONS = { valider: 0, retour: 1, phares: 2, camera: 3, cligG: 4, cligD: 5, carte: 8, pause: 9, klaxon: 10, detresse: 12, haut: 12, bas: 13, gauche: 14, droite: 15 };
const CLE = 'n40-jeu-manette';
export class Commandes {
  constructor(boite) {
    this.dir = 0; this.gaz = 0; this.frein = 0; this.regard = 0; this.appuis = new Set(); this.avant = {}; this.touches = {}; this.tac = { dir: 0, gaz: 0, frein: 0, actif: false }; this.source = matchMedia('(pointer: coarse)').matches ? 'tactile' : 'clavier'; this.fini = new AbortController(); const s = { signal: this.fini.signal };
    try { this.carte = JSON.parse(localStorage.getItem(CLE)); } catch { }
    addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey) return; const k = e.code; this.touches[k] = 1; if (/^Arrow|Space/.test(k)) e.preventDefault(); const A = { Enter: 'valider', Escape: 'pause', KeyP: 'pause', KeyC: 'camera', KeyF: 'phares', KeyA: 'cligG', KeyQ: 'cligG', KeyE: 'cligD', KeyH: 'klaxon', KeyW: 0, KeyX: 'detresse', Backspace: 'retour', KeyM: 'carte' }[k]; if (A && !(k === 'KeyA' && navigator.language?.startsWith('en'))) this.appuis.add(A); if (/^Arrow|Key[WZSDQ]|Space/.test(k)) this.source = 'clavier'; if (k === 'ArrowUp') this.appuis.add('haut'); if (k === 'ArrowDown') this.appuis.add('bas'); if (k === 'ArrowLeft') this.appuis.add('gauche'); if (k === 'ArrowRight') this.appuis.add('droite'); }, s);
    addEventListener('keyup', e => { this.touches[e.code] = 0; }, s); addEventListener('blur', () => { this.touches = {}; }, s); addEventListener('gamepadconnected', e => { this.surConnexion?.(e.gamepad); }, s); addEventListener('gamepaddisconnected', () => { this.surPerte?.(); }, s);
  }
  manette() { const L = navigator.getGamepads?.() ?? []; let b = null; for (const g of L) if (g?.connected && g.buttons.length >= 6) { if (!b || g.timestamp > b.timestamp) b = g; } return b; }
  nom(g) { const i = g.id; return /0ce6|dualsense|054c.*0df2/i.test(i) ? 'Manette PS5 (DualSense)' : /054c|09cc|05c4|dualshock|wireless controller/i.test(i) ? 'Manette PlayStation' : /045e|xbox|xinput/i.test(i) ? 'Manette Xbox' : i.replace(/\(.*$/, '').trim().slice(0, 40) || 'Manette'; }
  lire(g) {      // valeurs brutes utiles, avec réglage appris si le téléphone range les touches autrement
    const c = this.carte?.id === g.id ? this.carte : null, v = d => { if (!d) return 0; if (d.t === 'b') return g.buttons[d.i]?.value ?? 0; const x = g.axes[d.i] ?? d.r; return Math.min(1, Math.max(0, (x - d.r) / (d.p - d.r))); };
    if (c) return { dir: zm(g.axes[c.dir.i] * c.dir.s), gaz: v(c.gaz), frein: v(c.frein), rx: 0, b: i => g.buttons[i]?.pressed };
    let gaz = g.buttons[7]?.value ?? 0, frein = g.buttons[6]?.value ?? 0;
    if (g.mapping !== 'standard' && g.axes.length >= 6) { const t = i => { const x = g.axes[i]; return (this.vuAxe ??= {})[i] || Math.abs(x) > .01 && x !== 0 ? ((this.vuAxe[i] = 1), Math.max(0, (x + 1) / 2)) : 0; }; gaz = Math.max(gaz, t(5)); frein = Math.max(frein, t(4)); }
    return { dir: zm(g.axes[0] ?? 0), gaz, frein, rx: zm(g.axes[2] ?? 0, .15), b: i => g.buttons[i]?.pressed };
  }
  maj(dt) {
    const g = this.manette(), P = this.avant; this.g = g;
    if (g) { const l = this.lire(g); if (Math.abs(l.dir) > .15 || l.gaz > .1 || l.frein > .1 || g.buttons.some(b => b.pressed)) this.source = 'manette'; for (const [a, i] of Object.entries(ACTIONS)) { const d = l.b(i); if (d && !P[a]) this.appuis.add(a); P[a] = d; } if (this.source === 'manette') { const y = g.axes[1] ?? 0; for (const [a, on] of [['haut', y < -.6], ['bas', y > .6]]) { if (on && !P['s' + a]) this.appuis.add('menu' + a); P['s' + a] = on; } this.dir = Math.sign(l.dir) * Math.abs(l.dir) ** 1.45; this.gaz = l.gaz; this.frein = l.frein; this.regard = l.rx; this.klaxon = l.b(10); return; } }
    const t = this.touches;
    if (this.source === 'tactile') { this.dir = this.tac.dir; this.gaz = this.tac.gaz; this.frein = this.tac.frein; this.regard = 0; this.klaxon = this.tac.klaxon; return; }
    const d = (t.ArrowRight || t.KeyD ? 1 : 0) - (t.ArrowLeft ? 1 : 0), v = d ? 2.4 : 4.5; this.dir += Math.max(-v * dt, Math.min(v * dt, d - this.dir)); const mont = (x, on, k) => on ? Math.min(1, x + dt * k) : Math.max(0, x - dt * 5); this.gaz = mont(this.gaz, t.ArrowUp || t.KeyW || t.KeyZ, 2.2); this.frein = mont(this.frein, t.ArrowDown || t.KeyS || t.Space, 2.8); this.regard = 0; this.klaxon = t.KeyH;
  }
  pris(a) { return this.appuis.delete(a); }
  vibrer(fort, faible, ms) { const v = this.g?.vibrationActuator; if (this.source === 'manette' && v?.playEffect) { try { v.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(1, fort), weakMagnitude: Math.min(1, faible) })?.catch?.(() => { }); } catch { } } else if (this.source === 'tactile' && fort > .5) navigator.vibrate?.(Math.min(200, ms)); }
  // apprentissage : on relâche tout, puis on bouge une commande à la fois
  repos() { const g = this.manette(); return g && { axes: [...g.axes], b: g.buttons.map(b => b.value) }; }
  bouge(r) { const g = this.manette(); if (!g || !r) return null; let m = null, k = .55; g.buttons.forEach((b, i) => { if (b.value - r.b[i] > k) { k = b.value - r.b[i]; m = { t: 'b', i }; } }); if (m) return m; g.axes.forEach((x, i) => { const d = Math.abs(x - r.axes[i]); if (d > k) { k = d; m = { t: 'a', i, r: r.axes[i], p: x > r.axes[i] ? 1 : -1 }; } }); return m; }
  garder(c) { const g = this.manette(); this.carte = { id: g.id, ...c }; try { localStorage.setItem(CLE, JSON.stringify(this.carte)); } catch { } }
  oublier() { this.carte = null; try { localStorage.removeItem(CLE); } catch { } }
  detruire() { this.fini.abort(); }
}
