// S'installer, manœuvrer, voyants, entretien, ceinture, aides à la conduite, écologie. R311-1 à R317-28, R412-1 à R412-3, R416-19, R417-7 à R417-12.
import { source } from '../sources.js';
import { film, images } from '../signes.js';
import { svg, t, tr, re, ro, pl, auto as voit, C } from '../dessins.js';
const ville = { r: 'r', env: 'ville', face: 0, dev: 0 }, camp = { r: 'r', env: 'camp', face: 0, dev: 0 }, A = { r: 'r', env: 'auto', dev: 0, face: 0 }, tr1 = { trace: ['moi'] }, R = 0xd5202a, V = 0x1c9a50, B = 0x3f7fe0;
const dit = (o, plus) => ({ dit: o, ...plus }), stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } }), g = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${c}</g>`;
const pres = { p: [-6.2, 4.2, 5.6], v: [2, .5, -1.5], f: 44 }, arriere = { p: [-5.5, 5.4, -7], v: [2.2, .3, 2.6], f: 48 };
const mainsV = (a, nom) => ({ nom, svg: svg(320, 170, `<circle cx="160" cy="86" r="62" fill="none" stroke="${C.N}" stroke-width="12"/>` + ro(160, 86, 18) + tr('M100 86h42M178 86h42M160 104v44', C.N, 9) + a.map(d => { const x = 160 + 62 * Math.sin(d * Math.PI / 180), y = 86 - 62 * Math.cos(d * Math.PI / 180); return ro(x.toFixed(1), y.toFixed(1), 15, C.V); }).join('')) });
const siege = (genou, ok, l) => ({ nom: l, svg: svg(320, 170, tr('M84 24l22 92h70', C.G, 18) + ro(112, 26, 15, C.B) + tr('M116 50l12 58', C.B, 24) + tr(genou === 2 ? 'M130 110L200 90L214 136' : genou === 1 ? 'M130 110L190 100L246 128' : 'M130 110L262 122', C.B, 15) + tr('M120 60L172 72L206 58', C.B, 10) + tr('M200 40l22 34', C.N, 8) + tr(genou === 2 ? 'M212 128l14 22' : 'M250 112l18 24', C.N, 8) + (ok ? C.coche(290, 30, 1.1) : C.croix(290, 30, 1.1))) });
const retro = (contenu, l) => ({ nom: l, svg: svg(320, 170, re(30, 34, 260, 92, C.N, 26) + re(40, 44, 240, 72, '#cfe0f5', 18) + contenu) });
const lunette = retro(pl('M70 112L86 58h148l16 54z', '#8fb0d6') + tr('M70 112L86 58h148l16 54', C.N, 5) + pl('M140 112l14-40h12l14 40z', '#5b616b') + t(160, 152, 'Toute la vitre arrière', { s: 15 }), 'Le rétroviseur intérieur montre toute la vitre arrière');
const aile = retro(pl('M40 62a18 18 0 0 1 18-18h10v72H58a18 18 0 0 1-18-18z', C.B) + pl('M110 116l60-46h16l40 46z', '#5b616b') + t(160, 152, 'Un petit bout de ma voiture, puis la route', { s: 14 }), 'Le rétroviseur extérieur montre un petit bout de la voiture');
const choc = (n, l) => ({ nom: l, svg: svg(320, 180, re(196, 14, 84, 154, '#dfe5ee', 4) + [0, 1, 2, 3].map(i => re(206, 24 + i * 37, 24, 20, '#8fb0d6', 2) + re(246, 24 + i * 37, 24, 20, '#8fb0d6', 2) + t(300, 40 + i * 37, 3 - i || 'RdC', { s: 13, w: 600 })).join('') + re(150, 168, 160, 6, C.N) + g(150, 36, .62, C.debout(0, 0, 1, C.R)) + tr('M150 94v56M140 138l10 12 10-12', C.R, 5) + t(74, 70, '50 km/h', { s: 22 }) + t(74, 96, 'sans ceinture', { s: 15, w: 600 }) + t(74, 130, '= 10 mètres', { s: 18, f: C.R })) });
const jauge = (y, ok, l, bas = 'min', h = 'max') => ({ nom: l, svg: svg(320, 170, re(130, 14, 60, 142, '#eef1f4', 10, `stroke="${C.N}" stroke-width="4"`) + re(134, y, 52, 152 - y, ok ? C.J : C.R, 6) + tr('M190 48h22M190 118h22', C.N, 4) + t(240, 54, h, { s: 16 }) + t(240, 124, bas, { s: 16 }) + (ok ? C.coche(80, 86, 1.3) : C.croix(80, 86, 1.3))) });
const pression = (p, ok, l) => ({ nom: l, svg: svg(320, 170, ro(100, 80, 58, C.N) + ro(100, 80, 28, '#c9ced6') + (ok ? '' : pl('M46 118h108l10 20H36z', C.N)) + re(20, 138, 160, 8, '#5b616b') + `<path d="M206 118a44 44 0 0 1 88 0" fill="none" stroke="${C.N}" stroke-width="7"/>` + tr(ok ? 'M250 116V84' : 'M250 116L222 98', C.R, 5) + t(250, 148, p, { s: 18 })) });
const barres = (L, unite = '') => ({ nom: L.map(l => `${l[0]} : ${l[1]}${unite}`).join(', '), svg: svg(340, 170, (() => { const m = Math.max(...L.map(l => l[1])); return L.map(([a, b, c], i) => t(8, 28 + i * 54, a, { s: 15, a: 'start' }) + `<g class="det-pousse">${re(8, 36 + i * 54, 250 * b / m, 20, c ?? C.B, 4)}</g>` + t(16 + 250 * b / m, 52 + i * 54, `${String(b).replace('.', ',')}${unite}`, { s: 15, a: 'start' })).join(''); })()) });
const prise = { nom: 'Le moteur recharge la batterie quand je ralentis', svg: svg(320, 170, voit(14, 46, 1.2, C.V) + re(210, 56, 84, 44, '#fff', 8, `stroke="${C.N}" stroke-width="5"`) + re(294, 68, 8, 20, C.N) + `<g class="det-pousse">${re(216, 62, 62, 32, C.V, 4)}</g>` + tr('M182 78h18M192 70l10 8-10 8', C.V, 5) + t(160, 142, 'Je ralentis : la batterie se remplit', { s: 15 })) };
const poubelle = { nom: 'L’huile usée va à la déchèterie, pas à l’égout', svg: svg(320, 170, re(40, 40, 60, 84, C.N, 8) + re(56, 26, 22, 16, C.N, 3) + t(70, 90, 'Huile', { s: 15, f: '#fff' }) + tr('M116 66h60M164 56l12 10-12 10', C.V, 6) + t(236, 72, 'Déchèterie', { s: 17, f: C.V }) + tr('M116 112h60M164 102l12 10-12 10', C.R, 6) + t(240, 118, 'Égout, terre', { s: 17, f: C.R })) };
const crit = { nom: 'La vignette se colle en bas à droite du pare-brise', svg: svg(320, 180, pl('M52 26c70-12 146-12 216 0l34 118c-90-14-194-14-284 0z', '#dfeaf5', `stroke="${C.N}" stroke-width="6" stroke-linejoin="round"`) + `<g class="det-clig">${ro(264, 116, 15, C.V)}</g>` + t(160, 90, 'Vue depuis mon siège', { s: 14, w: 600 }) + t(160, 172, 'En bas à droite, visible de dehors', { s: 14 })) };
const cable = { nom: 'Un câble orange : haute tension', svg: svg(320, 170, re(30, 24, 260, 110, '#dfe5ee', 14) + tr('M50 100c40-70 80 40 120-20s60 30 100-20', C.O, 13) + pl('M150 40l22 38h-44z', C.J, `stroke="${C.N}" stroke-width="4" stroke-linejoin="round"`) + pl('M152 50l-8 15h7l-3 9 9-14h-7l4-10z') + t(160, 158, 'Orange : je ne touche pas', { s: 16 })) };
const voyant = (code, nom, dit, faire, plus) => images(nom, [['Je le vois s’allumer', dit, 'v:' + code], ['Ce que je fais', faire, 'v:' + code], ...(plus ? [[...plus, 'v:' + code]] : [])]);
const fig = (nom, c, h = 170) => ({ nom, svg: svg(320, h, c) }), flotte = (n, c) => `<g class="det-${n}">${c}</g>`, CONTROLE = k => C.frise([['Pneus'], ['Vitres'], ['Feux'], ['Sol']], k, 'Pneus, vitres, feux, sol');
const etat = (ok, x = 292, y = 28) => ok ? C.coche(x, y, 1.2) : C.croix(x, y, 1.2), SOL = y => re(0, y, 320, 12, '#5b616b');
const flaque = (c, l, d) => fig(l, SOL(128) + g(78, 62, 1.28, voit(0, 0, 1)) + `<ellipse cx="206" cy="132" rx="40" ry="8" fill="${c}"/>` + flotte('clig', pl('M206 108c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z', c)) + t(160, 26, l, { s: 16 }) + t(160, 162, d, { s: 14, w: 600 }));
const feuSale = sale => fig(sale ? 'Des feux et une plaque couverts de boue' : 'Des feux et une plaque propres', pl('M46 118V74c0-10 6-16 16-18l22-32c4-6 8-8 16-8h120c8 0 12 2 16 8l22 32c10 2 16 8 16 18v44z', C.B) + pl('M100 28h120l16 26H84z', '#dce8f5') + [60, 224].map(x => re(x, 70, 36, 20, C.R, 5)).join('') + re(116, 82, 88, 24, '#fff', 3, `stroke="${C.N}" stroke-width="3"`) + t(160, 100, 'AB-123-CD', { s: 14 }) + (sale ? [[74, 82, 15], [240, 78, 16], [150, 96, 13], [176, 92, 15], [120, 100, 9], [92, 96, 10], [222, 102, 11]].map(([x, y, r]) => ro(x, y, r, '#7a5a3a')).join('') : '') + re(70, 118, 30, 24, C.N, 5) + re(220, 118, 30, 24, C.N, 5) + etat(!sale, 296, 26));
const tapis = ok => fig(ok ? 'Le tapis est fixé, loin des pédales' : 'Le tapis remonte et bloque la pédale', tr('M20 142h196l60-104', C.G, 9) + tr('M206 40l-24 66', C.N, 6) + pl('M168 100l28 12-6 14-28-12z', C.N) + (ok ? pl('M30 128h108v10H30z', C.O) + ro(42, 133, 4, C.N) + t(84, 118, 'fixé', { s: 14, w: 600 }) : pl('M60 128h74c20 0 26-22 44-14l10 5c-16 2-22 22-50 22H60z', C.O)) + t(150, 76, 'Pédale', { s: 14, w: 600 }) + etat(ok));
const dossier = (k, l) => fig(l, tr(k ? 'M104 24l12 92h70' : 'M70 30l32 86h70', C.G, 18) + (k ? ro(132, 26, 15, C.B) + tr('M136 50l10 58', C.B, 24) + tr('M140 60L184 78L214 58', C.B, 10) : ro(112, 28, 15, C.B) + tr('M112 52L116 108', C.B, 24) + tr('M116 60L212 60', C.B, 10)) + tr('M208 36l18 40', C.N, 8) + tr('M146 110L206 100L250 128', C.B, 15) + (k ? '' : tr('M92 70h14', C.R, 5)) + t(160, 160, k ? 'Coudes un peu pliés' : 'Bras tendus, dos décollé', { s: 15 }) + etat(k));
const ecart = ok => fig(ok ? 'Au moins 25 cm entre le volant et ma poitrine' : 'Trop près du volant', tr('M70 26l18 90h68', C.G, 18) + ro(ok ? 104 : 136, 28, 15, C.B) + tr(ok ? 'M108 52l10 56' : 'M142 52l4 56', C.B, 24) + tr('M214 40l20 40', C.N, 8) + (ok ? '' : flotte('clig', ro(190, 62, 22, C.J))) + tr(ok ? 'M126 88h88' : 'M162 88h48', ok ? C.V : C.R, 4) + tr(ok ? 'M126 80v16M214 80v16' : 'M162 80v16M210 80v16', ok ? C.V : C.R, 4) + t(ok ? 170 : 236, ok ? 78 : 112, ok ? '25 cm' : '10 cm', { s: 16, f: ok ? C.V : C.R }) + t(160, 160, ok ? 'L’airbag a la place de se gonfler' : 'L’airbag me frappe', { s: 15 }) + etat(ok));
const chien = ok => fig(ok ? 'Un chien dans une caisse, derrière' : 'Un chien libre dans la voiture', g(26, 30, 2.05, voit(0, 0, 1, '#c5d3e6')) + g(ok ? 62 : 150, ok ? 66 : 48, .8, pl('M0 22c0-8 6-12 14-12h22l8-12 10 6 10 2-2 8-10 3v25h-7V28H18v14h-7V28c-6 0-11 0-11-6z', '#7a5a3a')) + (ok ? tr('M56 58h64v44H56zM72 58v44M88 58v44M104 58v44', C.N, 3) : flotte('souffle', tr('M208 62h44M242 54l10 8-10 8', C.R, 5))) + etat(ok));
const manteau = k => fig(k ? 'Un gros manteau laisse du jeu' : 'La ceinture touche le corps', ro(120, 26, 17, '#e9b48e') + (k ? pl('M78 50c20-10 64-10 84 0l14 96H64z', '#8fb0d6') : '') + pl('M96 50c14-6 34-6 48 0l6 96H90z', C.B) + tr(k ? 'M150 46L78 122M68 130h104' : 'M140 48L92 122M90 130h60', C.N, 8) + (k ? tr('M196 84h-24M182 76l-10 8 10 8', C.R, 4) + t(204, 80, 'De l’air :', { s: 15, a: 'start', f: C.R }) + t(204, 100, 'je glisse', { s: 15, a: 'start', f: C.R }) : t(186, 84, 'Bien', { s: 15, a: 'start', f: C.V }) + t(186, 104, 'plaquée', { s: 15, a: 'start', f: C.V })) + etat(!k));
const enceinte = fig('La sangle du bas passe sous le ventre', ro(130, 24, 16, '#e9b48e') + pl('M112 46c14-6 26-4 34 4 4 10 4 16 4 20 26 4 36 40 10 54l-6 22h-44z', C.B) + tr('M144 46C126 70 116 90 112 118', C.N, 8) + tr('M108 134h56', C.V, 9) + t(188, 60, 'Entre les seins,', { s: 14, a: 'start' }) + t(188, 78, 'à côté du ventre', { s: 14, a: 'start' }) + t(188, 132, 'Sous le ventre', { s: 16, a: 'start', f: C.V }));
const pneuUse = (k, l, d) => fig(l, pl(k === 0 ? 'M84 30h152v98H84z' : k === 1 ? 'M84 30h152v82c-10 14-24 16-36 16h-80c-12 0-26-2-36-16z' : 'M84 30h152v98c-26 0-40-14-76-14s-50 14-76 14z', C.N) + [104, 134, 164, 194].map(x => re(x + 4, k === 1 ? 108 : k === 2 ? 98 : 104, 14, k === 1 ? 20 : k === 2 ? 18 : 24, '#c9ced6')).join('') + (k === 1 ? tr('M70 122l12-10M250 122l-12-10', C.R, 6) : k === 2 ? tr('M160 142v-18M152 132l8-8 8 8', C.R, 5) : '') + re(60, 132, 200, 6, '#5b616b') + t(160, 20, l, { s: 16 }) + t(160, 162, d, { s: 14, w: 600 }), 172);
const bosse = fig('Une bosse sur le côté du pneu : une hernie', ro(150, 84, 66, C.N) + flotte('clig', ro(206, 46, 16, C.R)) + ro(150, 84, 34, '#c9ced6') + ro(150, 84, 9, C.N) + tr('M240 28l-18 10', C.R, 5) + t(244, 26, 'Bosse', { s: 16, a: 'start', f: C.R }));
const etiquette = k => fig('L’étiquette donne deux pressions', re(24, 12, 272, 146, '#fff', 10, `stroke="${C.N}" stroke-width="4"`) + t(160, 38, 'Pression à froid, en bars', { s: 15 }) + [['Vide', '2,2', '2,1'], ['Chargée', '2,5', '2,9']].map(([a, b, c], i) => re(34, 50 + i * 52, 252, 44, k === i ? '#fdeecb' : '#eef1f4', 8) + g(44, 56 + i * 52, .5, voit(0, 0, 1) + (i ? re(22, -10, 62, 10, C.O, 2) : '')) + t(122, 77 + i * 52, a, { s: 15, a: 'start', w: 600 }) + t(276, 79 + i * 52, `${b} / ${c}`, { s: 16, a: 'end' })).join(''));
const flanc = fig('Le chiffre sur le pneu est un maximum', ro(110, 86, 70, C.N) + ro(110, 86, 38, '#c9ced6') + t(110, 36, 'MAX 3,5', { s: 13, f: '#fff' }) + C.croix(206, 42) + t(226, 48, 'Pas ce chiffre', { s: 14, a: 'start' }) + C.coche(206, 96) + t(226, 92, 'Celui de', { s: 14, a: 'start' }) + t(226, 110, 'l’étiquette', { s: 14, a: 'start' }));
const galette = fig('La galette est plus étroite', SOL(140) + re(58, 44, 56, 96, C.N, 14) + t(86, 32, 'Mon pneu', { s: 14 }) + re(196, 54, 30, 86, C.N, 10) + re(202, 84, 18, 26, C.J, 3) + t(211, 32, 'La galette', { s: 14 }) + ro(276, 92, 24, '#fff', `stroke="${C.R}" stroke-width="7"`) + t(276, 99, '80', { s: 20 }));
const deuxNeufs = fig('Les deux pneus les plus neufs à l’arrière', pl('M70 50h166c24 0 40 14 40 35s-16 35-40 35H70c-14 0-22-14-22-35s8-35 22-35z', '#c5d3e6') + pl('M196 60h20c8 0 12 12 12 25s-4 25-12 25h-20z', '#fff') + [[84, 38], [84, 118]].map(([x, y]) => re(x, y, 38, 15, C.V, 4)).join('') + [[206, 38], [206, 118]].map(([x, y]) => re(x, y, 38, 15, C.N, 4)).join('') + t(103, 28, 'Neufs', { s: 16, f: C.V }) + t(225, 28, 'Plus usés', { s: 15 }) + tr('M286 85h22M300 76l10 9-10 9', C.N, 4) + t(160, 160, 'Avant de la voiture à droite', { s: 13, w: 600 }));
const forme = k => fig('Rond : essence. Carré : gazole. Losange : gaz', [['E10', 'Essence'], ['B7', 'Gazole'], ['LPG', 'Gaz']].map(([a, b], i) => `<g opacity="${k == null || k === i ? 1 : .3}">` + (i === 0 ? ro(58, 70, 34, '#fff', `stroke="${C.N}" stroke-width="5"`) : i === 1 ? re(126, 36, 68, 68, '#fff', 0, `stroke="${C.N}" stroke-width="5"`) : pl('M262 26l44 44-44 44-44-44z', '#fff', `stroke="${C.N}" stroke-width="5"`)) + t([58, 160, 262][i], 77, a, { s: 20 }) + t([58, 160, 262][i], 142, b, { s: 17 }) + '</g>').join(''));
const erreur = k => fig('Le mauvais carburant dans le réservoir', re(30, 40, 84, 100, C.V, 10) + re(42, 52, 60, 30, '#fff', 4) + t(72, 74, 'SP95', { s: 16 }) + tr('M114 64c26 0 14 46 34 46s16-30 34-30', C.N, 6) + re(186, 60, 104, 72, '#fff', 12, `stroke="${C.N}" stroke-width="5"`) + re(191, 96, 94, 31, C.J, 6) + t(238, 86, 'Diesel', { s: 16 }) + (k ? re(110, 8, 180, 34, C.R, 8) + t(200, 31, 'Je ne démarre pas', { s: 16, f: '#fff' }) : C.croix(166, 34, 1.2)));
const gelee = k => fig(k ? 'Un produit antigel : le liquide coule' : 'De l’eau : elle gèle', pl('M60 40h70l10 96H50z', '#fff', `stroke="${C.N}" stroke-width="4"`) + pl('M56 76h78l5 56H52z', k ? '#7db4ea' : '#d9ebfb') + (k ? '' : [74, 112].map(x => tr(`M${x} 88v30M${x - 13} 95l26 16M${x + 13} 95l-26 16`, C.B, 4)).join('')) + t(95, 28, k ? 'Antigel' : 'Eau du robinet', { s: 15 }) + tr('M156 104h40M184 94l12 10-12 10', C.N, 5) + (k ? tr('M226 126C230 70 250 56 286 54M226 126C224 90 226 66 214 46', '#5a9fdc', 6) + C.coche(280, 122, 1.2) : re(212, 66, 84, 60, '#d9ebfb', 6, `stroke="${C.N}" stroke-width="4"`) + t(254, 102, 'Bouché', { s: 16, f: C.R })));
const recul = k => fig(k ? 'Garé en marche arrière, je vois en repartant' : 'Garé en marche avant, je recule sans voir', [0, 1, 2, 3].map(i => tr(`M${24 + i * 90} 14v74`, '#c9ced6', 5)).join('') + re(38, 18, 60, 64, C.G, 10) + re(222, 18, 60, 64, C.G, 10) + re(130, 18, 60, 64, C.B, 10) + re(138, k ? 58 : 28, 44, 11, '#dce8f5', 3) + (k ? pl('M160 72L70 160h180z', '#cfe9d8') : pl('M150 84L138 104h44l-12-20z', '#f7d2d4')) + g(258, 108, .8, C.debout(0, 0, 1, C.O)) + tr('M160 92v44M150 126l10 12 10-12', k ? C.V : C.R, 6) + (k ? C.coche(40, 134, 1.2) : C.croix(40, 134, 1.2)));
const garee = desc => fig(desc ? 'En descente : marche arrière' : 'En montée : première', pl(desc ? 'M0 60L320 150V170H0z' : 'M0 150L320 60V170H0z', '#5b616b') + `<g transform="translate(${desc ? 104 : 92} ${desc ? 34 : 72}) rotate(${desc ? 15.7 : -15.7})">${voit(0, 0, 1)}</g>` + ro(desc ? 268 : 52, desc ? 46 : 46, 30, '#fff', `stroke="${C.N}" stroke-width="5"`) + t(desc ? 268 : 52, 57, desc ? 'R' : '1', { s: 30, f: C.V }));
const neutre = k => fig('Le levier au point mort', re(36, 14, 116, 132, '#eef1f4', 14, `stroke="${C.N}" stroke-width="4"`) + tr('M62 44v72M94 44v72M126 44v72M62 80h64', C.N, 5) + [[62, 36, '1'], [62, 136, '2'], [94, 36, '3'], [94, 136, '4'], [126, 36, '5'], [126, 136, 'R']].map(([x, y, l]) => t(x, y, l, { s: 14 })).join('') + ro(k ? 94 : 62, k ? 80 : 50, 14, k ? C.V : C.R) + (k ? t(180, 72, 'Point mort :', { s: 16, a: 'start' }) + t(180, 94, 'la voiture', { s: 16, a: 'start' }) + t(180, 116, 'ne bouge pas', { s: 16, a: 'start' }) : t(180, 72, 'Première :', { s: 16, a: 'start' }) + t(180, 94, 'elle bondit', { s: 16, a: 'start', f: C.R })));
const pedales = fig('Deux pédales, et un seul pied : le droit', tr('M112 14v52M206 14v52', C.G, 8) + re(72, 62, 80, 50, C.N, 8) + re(184, 62, 44, 74, C.N, 8) + [0, 1, 2].map(i => tr(`M84 ${76 + i * 12}h56`, '#8d939c', 3)).join('') + [0, 1, 2, 3].map(i => tr(`M194 ${78 + i * 14}h24`, '#8d939c', 3)).join('') + t(112, 134, 'Frein', { s: 16 }) + t(206, 158, 'Accélérateur', { s: 16 }) + t(278, 82, 'Pied', { s: 14, w: 600 }) + t(278, 100, 'droit', { s: 14, w: 600 }) + tr('M256 90h-16M246 84l-7 6 7 6', C.B, 4));
const projete = fig('Sans ceinture, le passager arrière est projeté sur le siège avant', SOL(152) + tr('M70 40l16 82h54', C.G, 16) + tr('M196 40l16 82h54', C.G, 16) + ro(222, 34, 14, C.B) + tr('M226 56l10 52', C.B, 22) + tr('M242 112l50 8', C.B, 14) + `<g>` + ro(172, 44, 14, C.R) + tr('M156 64l-26 40', C.R, 22) + tr('M128 112l44 10', C.R, 14) + tr('M160 70l28 -6', C.R, 9) + `</g>` + tr('M84 22h52M124 13l13 9-13 9', C.R, 5));
const levier = k => fig('Le levier est sur ' + 'PRND'[k], re(96, 8, 128, 154, C.N, 16) + ['P', 'R', 'N', 'D'].map((l, i) => t(134, 42 + i * 34, l, { s: 24, f: i === k ? C.J : '#8d939c' })).join('') + re(172, 22, 14, 126, '#3a3f49', 7) + ro(179, 34 + k * 34, 15, C.J));
const cachette = k => fig('Une camionnette me cache l’allée', [0, 1, 2, 3].map(i => tr(`M${24 + i * 90} 8v84`, '#c9ced6', 5)).join('') + re(38, 14, 60, 64, C.G, 10) + re(126, k ? 26 : 14, 68, 64, C.B, 10) + re(134, k ? 74 : 62, 52, 10, '#dce8f5', 3) + re(218, 8, 68, 108, '#fff', 6, `stroke="${C.N}" stroke-width="4"`) + t(252, 66, 'Fourgon', { s: 15, w: 600 }) + (k === 1 ? pl('M126 92L60 160H190L194 118z', '#cfe9d8', 'opacity=".8"') : '') + (k === 0 ? t(270, 146, '?', { s: 34, f: C.R }) : '') + (k === 1 ? tr('M160 98v20M152 110l8 9 8-9', C.V, 6) : '') + (k ? `<g transform="translate(${k === 2 ? 92 : 268} 142)"><g class="det-pousse">${tr('M-22 0h44', C.N, 5) + ro(-20, 0, 8, C.N) + ro(20, 0, 8, C.N) + ro(0, 0, 9, C.V)}</g></g>` : '') + (k === 2 ? tr('M60 142H22M34 132l-12 10 12 10', C.V, 5) + g(160, 124, .9, C.croix(0, 0)) : ''));
const filtre = sale => fig(sale ? 'Un filtre à air encrassé' : 'Un filtre à air propre', re(110, 24, 100, 112, '#fff', 6, `stroke="${C.N}" stroke-width="5"`) + [0, 1, 2, 3, 4, 5].map(i => tr(`M${122 + i * 15} 34v92`, sale ? '#7a6a55' : '#c9ced6', sale ? 11 : 5)).join('') + tr('M20 80h70M78 68l14 12-14 12', C.B, 6) + (sale ? tr('M228 80h26', C.B, 3) : tr('M228 80h70M286 68l14 12-14 12', C.B, 6)) + t(56, 60, 'Air', { s: 15 }) + t(264, 60, sale ? 'Peu d’air' : 'Air', { s: 15, f: sale ? C.R : C.N }) + t(160, 160, 'Filtre', { s: 15 }));
const bruit = fig('Le bruit gêne les habitants', SOL(136) + g(10, 88, .9, voit(0, 0, 1)) + flotte('clig', tr('M140 78c14 12 14 34 0 46M158 66c22 20 22 50 0 70', C.R, 5)) + re(212, 40, 88, 96, '#dfe5ee', 4) + [0, 1].map(i => re(224, 54 + i * 38, 22, 22, '#8fb0d6', 2) + re(266, 54 + i * 38, 22, 22, '#8fb0d6', 2)).join('') + pl('M204 42l52-30 52 30z', C.N) + t(80, 40, 'De jour comme de nuit', { s: 14, w: 600 }));
const partage = k => fig(k ? 'Autopartage : une voiture, chacun son tour' : 'Covoiturage : un trajet, plusieurs personnes', k ? g(98, 14, .92, voit(0, 0, 1)) + ['Lundi', 'Mardi', 'Jeudi'].map((l, i) => g(60 + i * 100, 84, .82, C.debout(0, 0, 1, [C.B, C.O, C.V][i])) + t(60 + i * 100, 160, l, { s: 14 })).join('') : g(44, 28, 1.8, voit(0, 0, 1, '#c5d3e6')) + [[134, C.B], [166, C.O], [198, C.V]].map(([x, c]) => ro(x, 48, 10, c)).join('') + t(160, 154, 'Un seul trajet, ensemble', { s: 15 }));
const file = k => fig(k ? 'Trois personnes dans une seule voiture' : 'Trois personnes, trois voitures', SOL(106) + (k ? [0] : [0, 1, 2]).map(i => g(8 + i * 104, 66, .74, voit(0, 0, 1))).join('') + (k ? [40, 52, 64] : [54, 158, 262]).map(x => ro(x, 74, 5, C.O)).join('') + t(160, 40, k ? 'Trois personnes, une voiture' : 'Trois personnes, trois voitures', { s: 16 }) + (k ? tr('M110 96h200', C.V, 6, 'stroke-dasharray="12 9"') + t(212, 86, 'Place libérée', { s: 14, f: C.V }) : ''));
const recycle = fig('Pneus, batterie et huile se recyclent', ro(52, 62, 34, C.N) + ro(52, 62, 16, '#fff') + t(52, 120, 'Pneus', { s: 15 }) + re(124, 40, 72, 48, C.B, 5) + re(134, 32, 14, 9, C.N) + re(172, 32, 14, 9, C.N) + t(142, 70, '+', { s: 20, f: '#fff' }) + t(178, 69, '−', { s: 20, f: '#fff' }) + t(160, 120, 'Batterie', { s: 15 }) + re(242, 34, 50, 62, C.O, 6) + re(254, 24, 18, 11, C.N, 2) + t(267, 72, 'Huile', { s: 13, f: '#fff' }) + t(267, 120, 'Huile usée', { s: 15 }) + t(160, 152, 'Garage ou déchèterie', { s: 16, f: C.V }));
const vignette = fig('La vignette porte le numéro de la plaque', ro(86, 78, 54, C.V) + ro(86, 78, 44, '#fff') + t(86, 90, '1', { s: 38, f: C.V }) + t(86, 154, 'AB-123-CD', { s: 14 }) + re(180, 60, 120, 34, '#fff', 4, `stroke="${C.N}" stroke-width="4"`) + t(240, 84, 'AB-123-CD', { s: 18 }) + t(240, 118, 'Même numéro :', { s: 14, w: 600 }) + t(240, 138, 'toujours valable', { s: 15, f: C.V }) + tr('M146 78h24', C.V, 5));
const alerteV = fig('La voiture lit parfois mal un panneau', ro(66, 68, 44, '#fff', `stroke="${C.R}" stroke-width="13"`) + t(66, 82, '50', { s: 38 }) + t(66, 142, 'Le vrai panneau', { s: 14 }) + re(178, 26, 124, 84, C.N, 12) + ro(240, 68, 28, '#fff', `stroke="${C.R}" stroke-width="8"`) + t(240, 77, '80', { s: 24 }) + t(240, 142, 'Ce qu’elle affiche', { s: 14 }) + C.coche(118, 30) + C.croix(296, 26));
export default {
  /* ---- Avant de partir ---- */
  installer: {
    titre: 'S’installer au volant', resume: 'Toujours dans le même ordre : siège, volant, appuie-tête, rétroviseurs, ceinture.',
    films: {
      siege: images('Le siège', [
        ['Trop loin', 'Jambe tendue : je n’arrive pas à appuyer à fond, et le choc remonte dans la hanche.', siege(0, 0, 'Jambe tendue : trop loin')], ['Trop près', 'Mes genoux touchent, et l’airbag est trop près de moi.', siege(2, 0, 'Jambe pliée : trop près')], ['Juste bien', 'J’enfonce l’embrayage à fond, ou le frein sur une automatique : ma jambe reste **un peu pliée**.', siege(1, 1, 'Jambe légèrement fléchie')]
      ]),
      ordre: images('L’ordre des réglages', [
        ['Le siège d’abord', 'Tout le reste en dépend.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 0)], ['Puis le volant et l’appuie-tête', 'Le haut du volant ne me cache pas les compteurs.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 1)], ['Ensuite les rétroviseurs', 'Si je les règle avant, tout est décalé quand j’avance le siège.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 2)], ['La ceinture en dernier', 'Je peux démarrer.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 3)]
      ]),
      volant: images('Les mains sur le volant', [
        ['9 h 15 ou 10 h 10', 'Comme les aiguilles d’une montre. Je tourne vite des deux côtés.', mainsV([-90, 90], 'Mains à 9 h 15')], ['Pas une seule main en haut', 'Je contrôle mal, et l’airbag me jetterait le bras au visage.', mainsV([5], 'Une seule main en haut')]
      ]),
      tete: images('L’appuie-tête', [
        ['Trop bas, il ne sert à rien', 'Dans un choc par l’arrière, ma tête bascule par-dessus : c’est le « coup du lapin ».', 'f:appui?'], ['Le haut au niveau du haut de ma tête', 'Et le plus près possible, à quelques centimètres.', 'f:appui']
      ]),
      retros: images('Les rétroviseurs', [
        ['Au milieu : toute la vitre arrière', 'Je le règle sans me pencher.', lunette], ['Sur les côtés : un petit bout de ma voiture', 'Le reste montre la route. L’horizon est au milieu.', aile], ['Il reste un angle mort', 'Même bien réglés, je tourne la tête avant de me déporter.', aile]
      ]),
      chaussures: images('Mes chaussures', [
        ['Elles doivent tenir au pied', 'Une tong se plie et se coince sous la pédale.', C.coches(['Fermées ou attachées', 'Semelle pas trop épaisse', 'Rien qui traîne au sol'])], ['Aucune n’est interdite par son nom', 'Mais si je ne peux pas manœuvrer sans gêne, je peux avoir une amende.', C.coches(['Fermées ou attachées', 'Semelle pas trop épaisse', 'Rien qui traîne au sol'])]
      ]),
      commandes: images('Connaître ses commandes', [
        ['Avant de démarrer', 'Feux, essuie-glaces, clignotants, désembuage : je les cherche à l’arrêt.', C.coches(['Feux', 'Essuie-glaces', 'Désembuage'])], ['En roulant, je les trouve sans regarder', 'Surtout dans une voiture de location ou d’ami.', C.coches(['Feux', 'Essuie-glaces', 'Désembuage'])]
      ]),
      dossier: images('Le dossier du siège', [
        ['Trop couché', 'Mes bras sont tendus et mon dos ne touche plus. Je tourne mal le volant, et je me fatigue.', dossier(0, 'Dossier trop couché')], ['Bien droit', 'Tout mon dos est contre le dossier. Mes coudes restent un peu pliés.', dossier(1, 'Dossier bien réglé')], ['Le test du poignet', 'Épaules contre le siège, je tends le bras : mon **poignet** arrive en haut du volant.', dossier(1, 'Dossier bien réglé')]
      ]),
      airbag: images('Trop près du volant', [
        ['Je suis collé au volant', 'L’airbag sort en un clin d’œil, à près de 300 km/h.', ecart(0)], ['Il me frappe avant d’être gonflé', 'Au lieu de me retenir, il me blesse au visage et aux bras.', ecart(0)], ['25 centimètres au moins', 'Entre ma poitrine et le milieu du volant. Une feuille de papier dans la longueur fait 30 centimètres : pratique pour vérifier.', ecart(1)]
      ]),
      nouvelle: images('Une voiture que je ne connais pas', [
        ['Je règle d’abord ma place', 'Siège, volant, appuie-tête, rétroviseurs. Celui d’avant n’avait pas ma taille.', C.frise([['Siège'], ['Volant'], ['Rétros'], ['Ceinture']], 2)], ['Je cherche les commandes', 'Feux, essuie-glaces, désembuage, frein à main. À l’arrêt, pas en roulant.', C.coches(['Feux', 'Essuie-glaces', 'Frein à main'])], ['Et le carburant', 'Lequel, et de quel côté est la trappe. Une petite flèche à côté de la jauge me le dit souvent.', forme()]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je règle de bas en haut : les pieds, les mains, la tête, les yeux.'], source: source('articles R412-1 et R412-6', 'guide')
  },
  tour: {
    titre: 'Avant de monter en voiture', resume: 'Un tour à pied prend dix secondes : pneus, feux, et personne derrière.',
    films: {
      tour: film('Le tour de la voiture', { ...ville, o: [['pieton', 'orange', 2.2, 4.2, 200, { enfant: 1, arret: 1 }]] }, [
        ['Je suis pressé, je monte', 'Du siège, je ne vois rien de ce qui est au ras du sol.', 'p', 0], ['Un enfant joue derrière', 'Plus petit que ma vitre arrière : invisible dans le rétroviseur.', arriere, undefined, dit({ o0: 'Enfant' })], ['En marchant autour, je l’aurais vu', 'Je regarde aussi les pneus, les feux et s’il y a une flaque sous la voiture.', arriere, { o0: [[5.4, 4.4]] }, va('Je peux partir')]
      ]),
      verifier: images('Avant de démarrer', [
        ['Tout le monde est attaché', 'Je demande à voix haute.', C.coches(['Ceintures', 'Portes fermées', 'Rien sous les pédales'])], ['Les portes sont fermées', 'Le voyant est éteint.', C.coches(['Ceintures', 'Portes fermées', 'Rien sous les pédales'])], ['Rien ne roule par terre', 'Une bouteille sous la pédale de frein m’empêche de freiner.', C.coches(['Ceintures', 'Portes fermées', 'Rien sous les pédales'])]
      ]),
      complet: film('Le tour complet avant un long trajet', { ...ville, pk: 1, sansmoi: 1, v: [['voiture', 'bleu', 0, 14]], o: [['pieton', 'orange', 6.5, -9, 90]] }, [
        ['Avant de partir, je fais le tour', 'Deux minutes à pied suffisent. Je pars d’une portière et j’y reviens.', { p: [-3.4, 4.6, -6.4], v: [4.6, .5, -13.6], f: 48 }, { o0: [[6.5, -17.4], [2.4, -17.6], [2.4, -13]] }, { ms: { o0: 5200 } }],
        ['Les pneus', 'Pas de bosse, pas de coupure, pas de pneu à plat. Pour un long trajet, je contrôle la pression à froid.', 'd', undefined, { img: CONTROLE(0) }],
        ['Les vitres et les feux', 'Propres et entiers. J’allume les feux et je regarde qu’aucun ne manque.', 'd', undefined, { img: CONTROLE(2) }],
        ['Le sol sous la voiture', 'Une tache fraîche peut annoncer une fuite : huile, liquide de frein ou de refroidissement.', 'd', undefined, { img: CONTROLE(3) }],
        ['Et personne derrière', 'Un enfant accroupi ne se voit pas dans le rétroviseur.', { p: [-3.4, 4.6, -6.4], v: [4.6, .5, -13.6], f: 48 }, { o0: [[2.4, -9.6], [5.2, -9.4]] }, { ...dit({ 0: 'va:Je peux partir' }), ms: { o0: 3600 } }]
      ]),
      flaque: images('Une flaque huileuse sous la voiture', [
        ['Une tache grasse et foncée', 'La voiture est restée garée, et quelque chose a coulé.', flaque(C.N, 'Une tache grasse', 'Huile, liquide de frein ou autre')], ['Aucun voyant rouge ?', 'Ça ne prouve rien. Certains voyants s’allument quand il est déjà trop tard.', 'v:huile'], ['Je ne pars pas comme ça', 'Je fais chercher la fuite. Si c’est le liquide de frein, je peux me retrouver **sans freins**.', C.croixTexte(['Rajouter de l’huile et partir', 'Attendre un voyant'])]
      ]),
      eau: images('De l’eau claire sous la voiture', [
        ['Il fait chaud, la clim a tourné', 'En arrivant, de l’eau goutte sous l’avant.', flaque('#7db4ea', 'De l’eau claire', 'Sans odeur, sans couleur')], ['C’est normal', 'La climatisation sèche l’air. L’eau retirée s’écoule dehors, comme sur une bouteille froide en été.', flaque('#7db4ea', 'De l’eau claire', 'Sans odeur, sans couleur')], ['Ce qui n’est pas normal', 'Un liquide gras, coloré ou qui sent fort. Je touche avec un papier pour vérifier.', C.duo(ro(81, 74, 26, '#7db4ea'), ro(239, 74, 26, C.N), 'Clair : normal', 'Gras : fuite', 0, 0, 1, -1)]
      ]),
      boue: images('Des feux et des plaques pleins de boue', [
        ['Je les vois à peine', 'La boue avale une bonne partie de la lumière. Derrière, on me voit au dernier moment.', feuSale(1)], ['Un chiffon humide suffit', 'Tous les feux, devant **et** derrière.', feuSale(0)], ['La plaque aussi', 'Illisible, elle peut me coûter une amende, même si c’est juste de la boue.', feuSale(0)]
      ]),
      tapis: images('Le tapis sous les pédales', [
        ['Il a glissé', 'Le tapis remonte et se coince sous la pédale de frein, ou contre l’accélérateur.', tapis(0)], ['En roulant, je ne peux rien faire', 'Me pencher pour le tirer, c’est ne plus regarder la route.', tapis(0)], ['À l’arrêt, je le fixe', 'Avec ses attaches. S’il n’en a pas, je l’enlève. Un seul tapis, jamais deux.', tapis(1)]
      ]),
      vitre: images('Un pare-brise gras à l’intérieur', [
        ['De jour, je ne remarque rien', 'Un film gras se dépose sur le verre, côté habitacle.', C.essuie(0)], ['La nuit, tout brille', 'Les phares d’en face s’étalent sur la saleté. Je suis ébloui bien plus longtemps.', C.essuie(1)], ['Et la buée arrive plus vite', 'L’humidité s’accroche au gras. Je nettoie aussi l’**intérieur**.', C.air]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Dehors je fais le tour, dedans je fais le tour.'], source: source('article R412-6', 'guide')
  },
  /* ---- Manœuvres ---- */
  manoeuvre: {
    titre: 'Démarrer, reculer, se garer', resume: 'Une manœuvre ne doit gêner personne : je regarde partout, je vais lentement, et les autres passent d’abord.',
    films: {
      partir: film('Quitter ma place', { ...ville, pk: 1, v: [['voiture', 'gris', 0, 6.4], ['voiture', 'rouge', 1, -30]] }, [
        ['Je veux partir', 'Clignotant à gauche, puis je regarde derrière.', 'pres', undefined, { de: { moi: [4.4, 0] } }], ['Une voiture arrive', 'Je la vois dans le rétroviseur : elle passe d’abord.', 'pres', { 1: [[1.75, 8]] }, dit({ 1: 'va:1', moi: 'stop:J’attends' })], ['Un coup d’œil par-dessus l’épaule', 'Pour le vélo caché dans l’angle mort. Puis je sors.', 'pres', { moi: [[3.4, 3], [1.75, 9], [1.75, 20]], 1: [[1.75, 50]] }, { trace: ['moi'], dit: { moi: 'va:2' } }]
      ]),
      reculer: film('Reculer', { ...ville, o: [['pieton', 'orange', 5.6, 12, -90, { enfant: 1 }]] }, [
        ['La caméra ne montre pas tout', 'Je me retourne et je regarde par la vitre arrière.', arriere, undefined, { de: { moi: [1.75, 2] } }], ['Quelqu’un passe derrière', 'Tous les autres ont la priorité sur moi : piétons, vélos, voitures.', arriere, { moi: [[1.75, -2]], o0: [[1.6, 9.5]] }, { recule: ['moi'], dit: { moi: 'stop:Je m’arrête', o0: 'va:1' } }], ['Je recule au pas', 'Prêt à m’arrêter à tout moment.', arriere, { o0: [[-5.4, 9.5]], moi: [[1.75, -7]] }, { recule: ['moi'], retard: { moi: 3000 }, dit: { o0: 'va:1' } }]
      ]),
      creneau: film('Le créneau', { ...ville, pk: 1, v: [['voiture', 'gris', 0, 13], ['voiture', 'noir', 0, 0]] }, [
        ['Clignotant avant de m’arrêter', 'Celui qui me suit comprend que je vais me garer, et il garde ses distances.', 'pres', { moi: [[1.75, 13.6]] }, dit({ moi: 'Clignotant à droite' })], ['Je recule en tournant à droite', 'Quand mon arrière arrive au niveau de l’arrière de la voiture grise.', 'pres', { moi: [[1.75, 11.6], [2.6, 9], [3.6, 7.2]] }, { recule: ['moi'], ms: { moi: 3600 } }], ['Puis je tourne à gauche', 'Pour ramener l’avant dans la place.', 'pres', { moi: [[4.2, 6.2], [4.4, 5.2]] }, { recule: ['moi'], ms: { moi: 2600 } }], ['Bien parallèle, près du trottoir', 'Je laisse de la place devant et derrière.', 'pres', { moi: [[4.4, 6.2], [4.4, 6.5]] }, va('Garé')]
      ]),
      radar: images('Le radar de recul', [
        ['Bip… bip… bip', 'Plus les bips sont rapprochés, plus l’obstacle est proche.', barres([['Bips espacés', 150, C.V], ['Bips rapprochés', 80, C.J], ['Son continu', 30, C.R]], ' cm')], ['Un son continu : stop', 'Il reste environ 30 centimètres. Je m’arrête.', barres([['Bips espacés', 150, C.V], ['Bips rapprochés', 80, C.J], ['Son continu', 30, C.R]], ' cm')]
      ]),
      cote: film('Démarrer en côte', { r: 'r', env: 'camp', cote: 1, face: 0, dev: 0, v: [['voiture', 'gris', 1, -8]] }, [
        ['Je suis arrêté dans la montée', 'Si je lâche le frein, je recule sur celui de derrière.', 'd', 0, stop('Je risque de reculer')], ['Je tire le frein à main', 'Il retient la voiture pendant que mon pied passe du frein à l’accélérateur.', 'p', undefined], ['Je sens la voiture prête', 'L’avant se lève un peu : je lâche le frein à main. Beaucoup de voitures ont une aide qui retient toute seule quelques secondes.', 'd', { moi: [[1.75, 16]] }, va('Je pars')]
      ]),
      demitour: film('Faire demi-tour', { r: 'r', env: 'ville', face: 0, dev: 0, axe: 'c' }, [
        ['Il y a une ligne continue', 'Je n’ai pas le droit de la franchir : pas de demi-tour ici.', 'd', 10, stop('Pas ici')], ['Je cherche un endroit sûr', 'Un giratoire, un parking, une rue calme où l’on me voit de loin.', 'd', 40], ['Jamais ici non plus', 'Sur autoroute et dans un tunnel.', 'd', undefined, { img: 'p:B2c' }]
      ]),
      cachee: images('Reculer sans rien voir', [
        ['Une camionnette me bouche la vue', 'Je dois reculer pour sortir de ma place, et je ne vois pas l’allée.', cachette(0)], ['Je recule très, très lentement', 'Quelques centimètres, puis je m’arrête. Les autres ont le temps de me voir.', cachette(1)], ['Il passe d’abord', 'Piétons, vélos, voitures : tout le monde passe avant moi. Je ne klaxonne pas pour forcer.', cachette(2)], ['Quelqu’un me guide', 'Si je ne vois vraiment rien, un passager descend et me fait signe, là où je peux le voir.', C.coches(['Au pas', 'Vitre ouverte', 'Guidé si besoin'])]
      ]),
      arriere: images('Se garer en marche arrière', [
        ['J’entre en avant', 'C’est facile maintenant. Mais pour repartir, je recule vers l’allée où passent des gens.', recul(0)], ['J’entre en reculant', 'Je recule vers une place **vide**. Personne n’y marche.', recul(1)], ['Je repars en voyant tout', 'De face, et plus vite si je dois partir en urgence. En sortant, je laisse quand même passer les autres.', recul(1)]
      ]),
      embrayage: images('Démarrer une voiture à boîte manuelle', [
        ['Une vitesse est restée enclenchée', 'Si je mets le contact comme ça, la voiture **bondit** d’un coup.', neutre(0)], ['J’appuie sur l’embrayage', 'La pédale de gauche, à fond. Le moteur n’entraîne plus les roues.', C.frise([['Embrayage'], ['Point mort'], ['Contact']], 0)], ['Je vérifie le point mort', 'Le levier bouge librement de gauche à droite. Puis je démarre, sans accélérer.', neutre(1)]
      ]),
      automatique: images('Démarrer une boîte automatique', [
        ['Le levier est sur P', 'P comme « parking » : les roues sont bloquées.', levier(0)], ['Pied droit sur le frein', 'Sans le frein, la voiture refuse de démarrer. C’est une sécurité.', C.frise([['P'], ['Frein'], ['Démarrer'], ['D']], 1)], ['Pourquoi ?', 'Dès que je passe sur D, elle avance toute seule. Mon pied est déjà au bon endroit.', levier(3)]
      ]),
      troisfois: film('Le demi-tour en trois fois', { ...ville, axe: 'c' }, [
        ['Je choisis mon endroit', 'Loin d’un virage, d’une côte et d’une ligne continue. On doit me voir de loin.', 'd', 6], ['1. À gauche, en avant', 'Clignotant, coup d’œil partout, puis je braque à fond vers la gauche.', 'd', [[1.6, 10], [.4, 13], [-1.9, 14.2]], tr1], ['2. À droite, en arrière', 'Je recule en braquant de l’autre côté, au pas.', 'd', [[-.2, 13], [1.9, 10.6]], { recule: ['moi'], ...tr1 }], ['3. Je repars', 'Dans l’autre sens. Pendant tout ce temps, je n’ai **jamais** la priorité.', 'd', [[.4, 9.6], [-1.4, 7], [-1.75, 0], [-1.75, -10]], tr1]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Celui qui manœuvre attend.'], source: source('articles R412-10, R415-9 et R417-7')
  },
  quitter: {
    titre: 'Quitter sa voiture', resume: 'Frein à main, moteur coupé, clé, portes. Et jamais un enfant ou un animal à l’intérieur.',
    films: {
      ordre: images('Dans l’ordre', [
        ['Frein à main, puis moteur', 'La voiture ne peut plus bouger.', C.frise([['Frein'], ['Moteur'], ['Clé'], ['Portes']], 1)], ['Je prends la clé et je ferme', 'Rien de visible à l’intérieur, et pas de papiers dans la boîte à gants.', C.frise([['Frein'], ['Moteur'], ['Clé'], ['Portes']], 3)]
      ]),
      chaud: images('Cinq minutes au soleil', [
        ['Une voiture fermée est un four', 'Dehors il fait 27 °C. Dedans, environ 45 °C en une demi-heure.', barres([['Dehors', 27, C.V], ['Dedans, 10 min', 37, C.O], ['Dedans, 30 min', 46, C.R]], ' °C')], ['La vitre entrouverte ne change rien', 'Un enfant se réchauffe bien plus vite qu’un adulte. Je l’emmène **toujours** avec moi.', barres([['Dehors', 27, C.V], ['Dedans, 10 min', 37, C.O], ['Dedans, 30 min', 46, C.R]], ' °C')], ['J’en vois un enfermé ?', 'J’appelle le 112 tout de suite.', C.tel112]
      ]),
      auto: images('Boîte automatique', [
        ['Je m’arrête, pied sur le frein', 'Le levier est encore sur D : si je lâche le frein, elle avance.', 'f:boite'], ['P, puis frein à main', 'P bloque les roues. Le frein à main évite que tout le poids repose dessus.', levier(0)]
      ]),
      enfant: film('Faire descendre un enfant', { ...ville, pk: 1, sansmoi: 1, v: [['voiture', 'bleu', 0, 8, { portD: 1 }], ['voiture', 'rouge', 1, -30]], o: [['pieton', 'orange', 6.9, -7, 60, { enfant: 1, arret: 1 }], ['pieton', 'violet', 7.6, -8.4, 100, { arret: 1 }]] }, [
        ['Côté route, des voitures passent', 'Un enfant saute de la voiture sans regarder.', { p: [-4, 4.4, 2], v: [4, .4, -8], f: 46 }, { 1: [[1.75, 30]] }], ['Je le fais sortir côté trottoir', 'J’ouvre moi-même, de l’extérieur.', { p: [-4, 4.4, 2], v: [4, .4, -8], f: 46 }, undefined, dit({ o0: 'va:Trottoir' })], ['La sécurité enfants', 'Un petit cran dans la porte arrière : elle ne s’ouvre plus de l’intérieur.', { p: [-4, 4.4, 2], v: [4, .4, -8], f: 46 }]
      ]),
      pente: images('Garé dans une descente ou une montée', [
        ['Le frein à main peut lâcher', 'La voiture se met à rouler toute seule. J’ajoute une deuxième sécurité : une vitesse.', garee(1)], ['En descente : marche arrière', 'Elle veut partir en avant, le moteur la retient dans l’autre sens.', garee(1)], ['En montée : première', 'Elle veut partir en arrière. C’est l’inverse. Et je tourne les roues vers le trottoir en descente.', garee(0)]
      ]),
      signal: images('La voiture sonne quand j’ouvre', [
        ['Elle me dit que j’oublie quelque chose', 'Je ne sors pas tout de suite.', 'v:position'], ['Les feux sont restés allumés', 'Demain matin, la batterie serait vide.', 'v:batterie'], ['Le frein à main n’est pas serré', 'Ou la clé est encore là. La voiture pourrait rouler toute seule.', 'v:frein']
      ])
    },
    astuce: ['Pour m’en souvenir', 'Personne dedans, rien dedans.'], source: source('articles R412-6, R417-7 et R417-8')
  },
  /* ---- Voyants ---- */
  voyants: {
    titre: 'Les voyants du tableau de bord', resume: 'Rouge : je m’arrête. Orange : je fais vérifier vite. Vert ou bleu : simple information.',
    films: {
      couleurs: images('Trois couleurs', [
        ['Rouge : danger', 'Je m’arrête dès que c’est possible, en sécurité, et je coupe le moteur.', 'v:huile'], ['Orange : à vérifier', 'Je peux rouler doucement jusqu’au garage, sauf s’il clignote.', 'v:moteur'], ['Vert ou bleu : ça marche', 'Il me dit simplement qu’une fonction est allumée.', 'v:croisement']
      ]),
      huile: voyant('huile', 'Pression d’huile', 'Une burette avec une goutte. L’huile ne circule plus : les pièces du moteur frottent à sec.', 'Je m’arrête et je coupe **tout de suite**. En quelques instants, le moteur peut être détruit.', ['Puis je vérifie le niveau', 'Moteur froid. Si le voyant reste, j’appelle un dépanneur.']),
      temp: voyant('temp', 'Température', 'Un thermomètre dans des vagues. Le moteur est trop chaud.', 'Je m’arrête et j’attends qu’il refroidisse.', ['Je n’ouvre jamais le bouchon à chaud', 'Le liquide est bouillant et sous pression : il jaillit et brûle.']),
      batterie: voyant('batterie', 'Batterie', 'La batterie ne se recharge plus. La voiture vit sur ses réserves.', 'J’éteins ce qui ne sert pas, je rejoins un endroit sûr et je fais contrôler. Le moteur peut s’arrêter à tout moment.'),
      frein: voyant('frein', 'Freins', 'Il s’allume quand le frein à main est serré. Desserré, il devrait s’éteindre.', 'S’il reste allumé, il manque peut-être du liquide de frein. **Je ne roule plus** et j’appelle un dépanneur.'),
      abs: voyant('abs', 'ABS', 'Le système qui empêche les roues de se bloquer est en panne.', 'Mes freins marchent encore. Mais si je freine fort, les roues peuvent se bloquer : je roule doucement jusqu’au garage.'),
      moteur: voyant('moteur', 'Moteur', 'Un défaut du moteur ou du système antipollution.', 'Fixe : je prends rendez-vous vite.', ['S’il clignote', 'Je lève le pied et je m’arrête : le pot catalytique peut surchauffer.']),
      pneu: voyant('pneu', 'Pneus', 'Un pneu coupé en deux avec un point d’exclamation. Un pneu perd de l’air.', 'Je ralentis, je contrôle la pression à la prochaine station, puis je réinitialise le système.'),
      brouAR: voyant('brouAR', 'Brouillard arrière', 'Orange, les traits vont vers la **droite**. Mon feu rouge très puissant est allumé.', 'Je l’éteins dès que le brouillard ou la neige s’arrête.', ['Et le vert ?', 'Vert, traits vers la gauche : ce sont les feux de brouillard avant.']),
      route: voyant('route', 'Feux de route', 'Bleu, avec des traits bien droits. Ils éclairent loin et ils éblouissent.', 'Dès que je croise ou que je suis quelqu’un, le bleu doit s’éteindre.'),
      croisement: voyant('croisement', 'Feux de croisement', 'Vert, avec des traits qui descendent : la lumière va vers le sol.', 'Rien à faire : c’est le bon réglage pour croiser quelqu’un.'),
      ceinture: voyant('ceinture', 'Ceinture', 'Quelqu’un n’est pas attaché.', 'Je m’attache avant de rouler, et je vérifie tous mes passagers.'),
      prechauffage: voyant('prechauffage', 'Préchauffage', 'Un petit ressort orange. Sur un diesel, le moteur chauffe avant de démarrer.', 'J’attends qu’il s’éteigne, deux ou trois secondes, puis je démarre.'),
      airbag: voyant('airbag', 'Airbag', 'Un défaut du système. En cas de choc, il pourrait ne pas s’ouvrir.', 'Je fais contrôler rapidement. La ceinture, elle, me protège toujours.'),
      esp: voyant('esp', 'ESP', 'Il clignote : la voiture glissait, et le système vient de la rattraper.', 'Je ralentis tout de suite. J’allais trop vite pour cette route.', ['S’il reste allumé sans clignoter', 'Le système est coupé ou en panne.']),
      clignotant: voyant('clignotant', 'Clignotant trop rapide', 'Il bat deux fois plus vite que d’habitude.', 'Une ampoule est grillée. Je fais le tour pour trouver laquelle et je la change.'),
      carburant: voyant('carburant', 'Carburant', 'Il me reste en général de quoi faire 50 kilomètres environ. Cela dépend de la voiture.', 'Je fais le plein à la prochaine station. Sur autoroute, tomber en panne sèche met tout le monde en danger.'),
      contact: images('Tout s’allume quand je mets le contact', [
        ['Une guirlande de voyants', 'Huile, batterie, ABS, airbag : ils s’allument tous ensemble.', 'v:abs'], ['La voiture se contrôle', 'Elle vérifie ses systèmes, et que chaque ampoule marche.', C.frise([['Contact', 'tout s’allume'], ['Moteur', 'tout s’éteint'], ['Je pars']], 0)], ['Après quelques secondes, plus rien', 'Si l’un d’eux reste allumé, ou s’allume en roulant, là je m’en occupe.', C.frise([['Contact', 'tout s’allume'], ['Moteur', 'tout s’éteint'], ['Je pars']], 1)]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Les couleurs du feu tricolore : rouge je m’arrête, orange je me méfie, vert tout va bien.'], source: ['Notice du constructeur', 'Sécurité routière, guide du bon conducteur', 'https://www.securite-routiere.gouv.fr/sites/default/files/2026-07/nv_guide_bon_conducteur-exe_bd.pdf']
  },
  /* ---- Entretien ---- */
  pneus: {
    titre: 'Les pneus', resume: 'Seul contact avec la route : quatre surfaces grandes comme une carte postale. Rainures de 1,6 mm au moins, pression contrôlée chaque mois.',
    films: {
      usure: images('L’usure', [
        ['Je cherche les petits ponts', 'Dans les rainures, de petites barres de gomme. On les appelle témoins d’usure.', 'f:pneu'], ['Au ras de la gomme : je change', 'Il reste alors 1,6 mm, le minimum légal. En dessous : 135 €, et la voiture peut être immobilisée.', 'f:pneu'], ['Par deux, sur le même essieu', 'Même marque, même type, même taille à gauche et à droite. Sinon, la voiture tire d’un côté au freinage.', 'f:pneu']
      ]),
      pression: images('La pression', [
        ['Une fois par mois', 'Et avant un long trajet. Le bon chiffre est écrit dans la portière, la trappe à essence ou la notice.', pression('2,3 bar', 1, 'Pneu bien gonflé')], ['À froid', 'Avant de rouler, ou après moins de 3 kilomètres. Chaud, l’air gonfle et le chiffre est faux.', pression('2,3 bar', 1, 'Pneu bien gonflé')], ['Si je suis obligé de le faire à chaud', 'J’ajoute 0,3 bar au chiffre conseillé et je ne dégonfle jamais.', pression('+ 0,3 bar', 1, 'À chaud, 0,3 bar de plus')]
      ]),
      sous: images('Un pneu pas assez gonflé', [
        ['Il s’écrase', 'Ses bords frottent et chauffent. Il peut **éclater**.', pression('1,6 bar', 0, 'Pneu sous-gonflé')], ['Il freine moins bien sous la pluie', 'Et il flotte plus vite sur l’eau.', pression('1,6 bar', 0, 'Pneu sous-gonflé')], ['Il consomme plus', '0,5 bar en moins, c’est environ 2,4 % de carburant en plus.', barres([['Bien gonflé', 100, C.V], ['0,5 bar en moins', 102.4, C.R]])]
      ]),
      bosse: images('Une bosse sur le côté', [
        ['Une boule sur le flanc', 'Souvent après un trottoir ou un nid-de-poule pris trop vite.', bosse], ['L’intérieur est cassé', 'On appelle cela une hernie. Seule une fine couche de gomme retient l’air.', bosse], ['Je le remplace tout de suite', 'Il peut éclater à tout moment. Je ne le regonfle pas et je n’attends pas le contrôle technique.', C.croixTexte(['Rouler doucement avec', 'Le dégonfler un peu'])]
      ]),
      etiquette: images('Où trouver la bonne pression', [
        ['Une étiquette sur la voiture', 'Dans la portière du conducteur ou derrière la trappe à carburant. Sinon, dans la notice.', etiquette()], ['Un chiffre pour l’avant, un pour l’arrière', 'Exemple : 2,2 devant et 2,1 derrière.', etiquette(0)], ['Pas celui du pneu', 'Le nombre écrit sur le flanc est un **maximum** à ne pas dépasser.', flanc]
      ]),
      charge: images('Je pars en vacances, voiture pleine', [
        ['Les bagages écrasent les pneus', 'Mal gonflés, ils chauffent sur l’autoroute et peuvent éclater.', pression('Trop bas', 0, 'Un pneu écrasé par la charge')], ['Il y a une deuxième ligne', 'L’étiquette donne la pression pour la voiture **chargée**. Elle est plus haute, surtout à l’arrière.', etiquette(1)], ['Au retour, je redescends', 'À froid, quand la voiture est vide de nouveau.', etiquette(0)]
      ]),
      bords: images('Lire l’usure de mon pneu', [
        ['Bien gonflé : usure régulière', 'Toute la largeur touche la route.', pneuUse(0, 'Bonne pression', 'Tout le pneu travaille')], ['Usé sur les deux bords', 'Pas assez d’air : il s’appuie sur ses côtés.', pneuUse(1, 'Pas assez gonflé', 'Les bords s’usent')], ['Usé au milieu', 'Trop d’air : seul le centre touche la route.', pneuUse(2, 'Trop gonflé', 'Le milieu s’use')]
      ]),
      galette: images('Rouler avec une galette', [
        ['Elle est plus fine', 'Une roue de secours qui prend peu de place. Elle accroche beaucoup moins.', galette], ['80 km/h au maximum', 'C’est écrit dessus. Je freine et je tourne en douceur.', galette], ['Juste jusqu’au garage', 'Ce n’est pas un pneu pour finir les vacances.', C.coches(['80 au plus', 'Droit au garage'])]
      ]),
      eclate: film('Un pneu éclate en roulant', { ...camp, v: [['voiture', 'rouge', 1, -40]] }, [
        ['Un bruit fort, la voiture tire', 'Elle part d’un côté. Mon réflexe serait de freiner fort. **Surtout pas.**', 'c', { moi: [[1.75, 10], [2.1, 16]], 0: [[1.75, -28]] }, dit({ moi: 'stop:Elle tire' })], ['Je tiens le volant à deux mains', 'Je garde la voiture droite. Je ne touche pas au frein.', 'c', { moi: [[1.5, 24], [1.75, 32]], 0: [[1.75, -10]] }], ['Je lève le pied', 'Elle ralentit toute seule. Freiner fort la ferait tourner sur elle-même.', 'c', { moi: [[1.75, 50]], 0: [[1.75, 16]] }, va('Je laisse ralentir')], ['Puis je me range', 'Dès qu’elle est stable et lente : clignotant, hors de la route, feux de détresse.', 'd', { moi: [[2.8, 58], [4.9, 66], [5, 69]], 0: [[1.75, 90]] }, tr1]
      ]),
      deux: images('Je ne change que deux pneus', [
        ['Les plus neufs à l’arrière', 'Même si la voiture est tirée par l’avant.', deuxNeufs], ['Si l’avant glisse', 'La voiture va tout droit. Je lève le pied, et elle accroche de nouveau.', deuxNeufs], ['Si l’arrière glisse', 'Elle tourne sur elle-même. C’est presque impossible à rattraper : voilà pourquoi je protège l’arrière.', deuxNeufs]
      ])
    },
    astuce: ['Pour m’en souvenir', '1,6 mm, 1 fois par mois, à froid.'], sanction: 'Pneu usé : 135 € et immobilisation possible.', source: source('article R314-1', 'equipement')
  },
  capot: {
    titre: 'Sous le capot', resume: 'Moteur froid, sol plat, niveau entre mini et maxi. Si un niveau baisse sans arrêt, il y a une fuite.',
    films: {
      huile: images('L’huile', [
        ['Moteur froid, sol plat', 'Sinon, l’huile n’est pas toute redescendue et le chiffre est faux.', C.coches(['Moteur froid', 'Sol plat'])], ['Je tire la jauge, je l’essuie, je la remets', 'Je la ressors et je lis la trace.', jauge(80, 1, 'Niveau entre mini et maxi')], ['Entre mini et maxi : c’est bon', 'En dessous, j’ajoute un peu d’huile. Au-dessus, ce n’est pas mieux.', jauge(80, 1, 'Niveau entre mini et maxi')]
      ]),
      frein: images('Le liquide de frein', [
        ['Le niveau a baissé', 'Ce liquide ne se consomme pas : il s’échappe, ou mes plaquettes sont usées.', jauge(134, 0, 'Niveau sous le mini')], ['Je n’ajoute pas, je fais contrôler', 'C’est ce liquide qui pousse mes freins. Il se remplace environ tous les 2 ans.', 'v:frein']
      ]),
      refroid: images('Le liquide de refroidissement', [
        ['Je regarde le petit réservoir', 'On voit le niveau à travers, sans l’ouvrir.', jauge(80, 1, 'Niveau entre mini et maxi')], ['Jamais à chaud', 'Le liquide est à plus de 100 °C, sous pression. Si j’ouvre, il me saute au visage.', 'v:temp']
      ]),
      amortisseurs: film('Des amortisseurs usés', { ...camp, dos: 0 }, [
        ['La voiture rebondit', 'Après une bosse, elle continue de monter et descendre.', 'p', 10], ['Les roues quittent un peu la route', 'Je freine plus long et je tiens moins bien les virages.', 'd', [[1.75, 20], [1.95, 26], [1.6, 32], [1.75, 38]], { trace: ['moi'], ...stop('Freinage plus long') }], ['Je les fais contrôler', 'Environ tous les 80 000 kilomètres, toujours par deux.', 'd', undefined, { img: 'f:ct' }]
      ]),
      tire: film('Elle tire d’un côté', camp, [
        ['Je freine, elle part à droite', 'Je dois tenir le volant pour rester droit.', 'd', [[1.75, 14], [2.2, 22], [2.6, 28]], { trace: ['moi'], ...stop('Elle tire') }], ['Un côté freine plus que l’autre', 'Un frein, une pression ou un pneu usé. Je commence par la pression, puis le garage.', 'd', undefined, { img: 'v:pneu' }]
      ]),
      descente: film('La pédale devient molle', { r: 'r', env: 'mont', cote: -1, axe: 'c', face: 0, dev: 0 }, [
        ['Longue descente, pied sur le frein', 'Les freins chauffent. Le liquide aussi : il fait des bulles.', 'p', 10], ['La pédale s’enfonce sans effet', 'Je rétrograde : le moteur retient la voiture.', 'd', 30, stop('Frein mou')], ['Je m’arrête et je laisse refroidir', 'Un bon quart d’heure, sans jeter d’eau dessus. La prochaine fois, je rétrograde **avant** la descente.', 'd', [[1.9, 40], [2.6, 48], [2.65, 52]]]
      ]),
      cable: images('Un câble orange', [
        ['Voiture électrique ou hybride', 'Sous le capot, de gros câbles orange.', cable], ['Haute tension', 'Plusieurs centaines de volts. Je n’y touche jamais, même voiture arrêtée. Seul un professionnel formé intervient.', cable]
      ]),
      vidange: images('L’huile usée', [
        ['Je fais ma vidange', 'Il me reste un bidon d’huile noire.', poubelle], ['En déchèterie ou au garage', 'Un litre d’huile suffit à polluer une très grande surface d’eau. Dans l’égout ou la terre, c’est interdit.', poubelle]
      ]),
      trop: images('Trop d’huile', [
        ['La trace dépasse le maximum', 'On se dit que trop vaut mieux que pas assez. C’est faux.', jauge(30, 0, 'L’huile dépasse le maximum')], ['Le moteur s’abîme', 'L’huile en trop mousse et passe où elle ne devrait pas. Elle peut casser des joints.', jauge(30, 0, 'L’huile dépasse le maximum')], ['Je fais retirer le surplus', 'Au garage. Le bon niveau est entre les deux repères.', jauge(74, 1, 'L’huile est entre les deux repères')]
      ]),
      laveglace: images('Le lave-glace en hiver', [
        ['Je remplis avec de l’eau', 'Il gèle. L’eau se bloque dans le réservoir et les tuyaux.', gelee(0)], ['Ou elle gèle sur le pare-brise', 'Je lave en roulant, et je ne vois plus rien d’un seul coup.', C.givre(1)], ['Un produit antigel', 'La température minimale est écrite sur le bidon.', gelee(1)]
      ]),
      carburants: images('Lire l’étiquette de la pompe', [
        ['Rond, avec un E : essence', 'E5, E10, E85.', forme(0)], ['Carré, avec un B : gazole', 'B7, B10. C’est le « diesel ».', forme(1)], ['Losange : gaz', 'Le même dessin est collé près de ma trappe. Je compare, et je ne me trompe pas.', forme()]
      ]),
      erreur: images('J’ai mis le mauvais carburant', [
        ['De l’essence dans une diesel', 'Je m’en rends compte à la pompe.', erreur(0)], ['Je ne démarre pas', 'Je ne mets même pas le contact. S’il est mis, je coupe tout.', erreur(1)], ['On vide le réservoir', 'Un dépanneur s’en occupe. Si je démarre, l’essence abîme la pompe et les injecteurs : la réparation coûte bien plus cher.', C.croixTexte(['Rajouter du gazole', 'Rentrer doucement'])]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Froid et plat pour tout regarder.'], source: ['Notice du constructeur', 'Sécurité routière, guide du bon conducteur', 'https://www.securite-routiere.gouv.fr/sites/default/files/2026-07/nv_guide_bon_conducteur-exe_bd.pdf']
  },
  /* ---- Sécurité ---- */
  ceinture: {
    titre: 'La ceinture', resume: 'À toutes les places, pour tous les trajets. Elle passe sur l’épaule et sur les hanches, bien tendue.',
    films: {
      tous: images('Devant et derrière', [
        ['À l’avant et à l’arrière', 'Même pour aller chercher le pain. Beaucoup d’accidents arrivent tout près de chez soi.', 'f:ceinture'], ['Derrière sans ceinture', 'Dans un choc, je suis projeté sur la personne assise devant moi.', projete], ['Une ceinture, une personne', 'Jamais deux enfants dans la même.', C.coches(['Une place', 'Une ceinture', 'Une personne'])]
      ]),
      mettre: images('Bien la mettre', [
        ['En bas : sur les hanches', 'Bien à plat sur les os, pas sur le ventre. Enceinte, la sangle passe **sous** le ventre.', 'f:ceinture'], ['En haut : au milieu de l’épaule', 'Ni sur le cou, ni sous le bras.', 'f:ceinture'], ['Je tire pour la tendre', 'J’enlève le gros manteau : il laisse du jeu, et je glisserais dessous.', 'f:ceinture']
      ]),
      choc: images('Sans ceinture, à 50', [
        ['Un choc à 50 km/h', 'La voiture s’arrête d’un coup. Moi, je continue à 50.', choc(3, 'Un choc à 50 km/h')], ['Comme tomber du troisième étage', 'Environ 10 mètres. Personne ne peut se retenir avec les bras.', choc(3, 'Un choc à 50 km/h équivaut à une chute de 10 mètres')]
      ]),
      amende: images('Qui paie', [
        ['Le conducteur sans ceinture', '135 € et 3 points.', C.points(12, 3, '3 points perdus')], ['Un passager adulte', 'Il paie lui-même 135 €. Pas de points.', C.coches(['Adulte : il paie pour lui'])], ['Un passager de moins de 18 ans', 'C’est le **conducteur** qui paie : 135 € par enfant.', C.coches(['Adulte : il paie pour lui', 'Mineur : le conducteur paie'])]
      ]),
      airbag: images('Et l’airbag ?', [
        ['Il complète la ceinture', 'Il sort à environ 300 km/h. Sans ceinture, je le prends en plein visage.', 'v:airbag'], ['25 centimètres au moins', 'Entre ma poitrine et le volant. Pas de pieds sur le tableau de bord.', 'f:siege']
      ]),
      manteau: images('Le gros manteau', [
        ['La ceinture serre le manteau, pas moi', 'Il reste plusieurs centimètres d’air entre elle et mon corps.', manteau(1)], ['Dans un choc, je pars en avant', 'Le tissu s’écrase, et je peux glisser sous la sangle.', manteau(1)], ['Je l’enlève avant', 'Pareil pour un enfant dans son siège : je l’attache, puis je pose le manteau par-dessus.', manteau(0)]
      ]),
      enceinte: images('Enceinte, je m’attache aussi', [
        ['Oui, toujours', 'Jusqu’au dernier jour. Sans ceinture, le ventre frapperait le volant.', enceinte], ['La sangle basse **sous** le ventre', 'Bien à plat sur les hanches. La haute passe entre les seins et contourne le ventre.', enceinte], ['Une seule exception', 'Un certificat du médecin. La grossesse seule ne dispense de rien.', C.coches(['Ceinture attachée', 'Siège un peu reculé'])]
      ]),
      car: images('Dans un autocar', [
        ['Il y a une ceinture à mon siège', 'Alors je dois l’attacher. En ville comme sur autoroute.', 'f:ceinture'], ['Un car peut se renverser', 'Sans ceinture, les passagers sont projetés les uns sur les autres.', choc()], ['C’est moi qui paie', '135 € pour le passager adulte non attaché, pas pour le chauffeur.', C.carte('Passager non attaché', ['135 €', 'payés par lui'], C.R)]
      ]),
      chien: images('Mon chien en voiture', [
        ['Libre, il peut venir vers moi', 'Il saute sur mes genoux, ou se glisse sous les pédales.', chien(0)], ['Au premier freinage, il s’envole', 'Même un petit chien frappe très fort à 50 km/h.', chien(0)], ['Attaché, en caisse ou derrière une grille', 'S’il me gêne pour conduire, je peux avoir une amende.', chien(1)]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Clic, je tire, je roule.'], sanction: 'Conducteur sans ceinture : 135 € et 3 points.', source: source('articles R412-1 et R412-2', 'ceinture')
  },
  enfants: {
    titre: 'Transporter un enfant', resume: 'Un siège à sa taille jusqu’à 10 ans, à l’arrière. Dos à la route le plus longtemps possible.',
    films: {
      dix: images('Jusqu’à 10 ans', [
        ['Un siège adapté', 'La ceinture est faite pour un adulte. Sur un petit, elle passe sur le cou et le ventre.', 'f:enfant'], ['Sauf s’il est assez grand', 'Quand la ceinture passe bien sur l’épaule et les hanches, soit environ 1,50 mètre.', 'f:enfant'], ['Chaque enfant mal attaché : 135 €', 'C’est le conducteur qui paie.', C.coches(['Siège homologué R44 ou R129', 'Bien fixé', 'Sangles serrées'])]
      ]),
      avant: images('À l’avant ?', [
        ['Pas avant 10 ans', 'À l’arrière, il est plus loin du choc et de l’airbag.', 'f:enfant'], ['Trois exceptions', 'Il est dans un siège **dos à la route**, il n’y a pas de ceinture ou de place à l’arrière, ou toutes les places arrière sont prises par d’autres enfants de moins de 10 ans.', C.coches(['Siège dos à la route', 'Pas de ceinture derrière', 'Places prises par des enfants'])]
      ]),
      bebe: images('Le siège bébé', [
        ['Dos à la route', 'Dans un choc, tout son dos est retenu. Sa tête est lourde et son cou fragile.', 'f:bebe'], ['Jusqu’à 15 mois au moins', 'C’est la norme i-Size (R129). Plus longtemps, c’est encore mieux.', 'f:bebe'], ['À l’avant : j’éteins l’airbag', 'S’il sort, il frappe le dos du siège avec une force **mortelle**.', 'v:airbag']
      ]),
      accident: images('Après un accident, le siège', [
        ['Il a l’air intact', 'Pas une trace, pas une fissure visible.', 'f:enfant'], ['À l’intérieur, il est peut-être cassé', 'La mousse et la coque se déforment pour absorber le choc. Elles ne servent qu’une fois.', C.croixTexte(['Le garder', 'Le revendre', 'Le prêter'])], ['Je le remplace', 'Je le signale à mon assureur : beaucoup de contrats le remboursent.', C.coches(['Un siège neuf', 'À sa taille', 'Bien fixé'])]
      ])
    },
    astuce: ['Pour m’en souvenir', '10 ans, 1 mètre 50, à l’arrière.'], source: source('articles R412-2 et R412-3', 'ceinture')
  },
  gilet: {
    titre: 'Gilet et triangle', resume: 'Le gilet à portée de main, le triangle dans la voiture. Je mets le gilet avant de sortir.',
    films: {
      obligatoire: images('Ce qui doit être à bord', [
        ['Un gilet et un triangle', 'Obligatoires. Sans eux : une amende.', 'f:gilet'], ['L’éthylotest est conseillé', 'Il n’est plus obligatoire, mais il est utile après une soirée.', C.coches(['Gilet : obligatoire', 'Triangle : obligatoire', 'Éthylotest : conseillé'])]
      ]),
      ou: film('Où ranger le gilet', { ...camp, w: 'nuit', vie: 0, v: [['voiture', 'jaune', 0, 30, { lat: 4.4, cl: 'W' }]], o: [['pieton', 0x59606b, 2.6, -26, 200, { arret: 1 }]] }, [
        ['Il est dans le coffre', 'Pour l’attraper, je sors et je marche sur la route, invisible.', 'p', 8, dit({ o0: 'stop:Invisible' })], ['Il est dans la portière', 'Je l’enfile assis. Quand je sors, on me voit à plus de 150 mètres.', 'p', undefined, { img: 'f:gilet-plie' }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je dois pouvoir l’attraper sans détacher ma ceinture.'], source: source('article R416-19', 'equipement')
  },
  /* ---- Aides ---- */
  aides: {
    titre: 'Les aides à la conduite', resume: 'Elles corrigent une erreur, elles ne conduisent pas à ma place. Je reste responsable.',
    films: {
      abs: film('L’ABS', { ...camp, o: [['carton', '', 1.8, -42, 12]] }, [
        ['Un obstacle devant moi', 'Je freine à fond.', 'p', 8], ['Sans ABS, les roues se bloquent', 'La voiture glisse tout droit. Tourner le volant ne sert à rien.', 'd', { moi: [[1.75, 22]] }, { sol: [[.2, 3.3, 24, 43, R, 'Tout droit']] }], ['Avec l’ABS, je peux tourner', 'Il relâche et reprend le frein très vite. **La pédale vibre : c’est normal, je continue d’appuyer à fond.**', 'd', { moi: [[1.4, 28], [-1.2, 38], [-1.6, 46]] }, tr1]
      ]),
      esp: film('L’ESP', { ...camp, vir: [55, 26], axe: 'c' }, [
        ['J’arrive trop vite dans le virage', 'L’avant ou l’arrière commence à glisser.', 'd', 24], ['Il freine une seule roue', 'La bonne, au bon moment : la voiture revient dans sa trajectoire.', 'd', 48, dit({ moi: 'ESP' })], ['Il a ses limites', 'Si je vais vraiment trop vite, je sors de la route quand même.', 'd', undefined, { img: 'v:esp' }]
      ]),
      limiteur: images('Le limiteur', [
        ['Je choisis 110', 'La voiture ne dépasse pas 110, même si j’appuie.', 'f:regul'], ['C’est moi qui accélère', 'Si je lâche la pédale, elle ralentit.', 'f:regul'], ['En cas d’urgence, j’appuie à fond', 'Le limiteur se coupe et je peux accélérer.', 'f:regul']
      ]),
      regulateur: images('Le régulateur', [
        ['Je choisis 110', 'La voiture reste à 110 toute seule. Je n’appuie plus.', 'f:regul'], ['Je freine : il se coupe', 'C’est la façon la plus simple de l’arrêter.', 'f:regul'], ['Pas sous la pluie, ni dans un bouchon', 'Sur l’eau ou la neige, il peut accélérer alors que je glisse.', pneuEau()]
      ]),
      adaptatif: film('Le régulateur adaptatif', { ...A, v: [['voiture', 'rouge', 1, 40]] }, [
        ['Je règle 130 et une distance', 'Un radar mesure l’écart avec la voiture de devant.', 'd', { moi: [[1.75, 8]], 0: [[1.75, 58]] }, { sol: [[.2, 3.3, 11, 54, V, 'Distance gardée']] }], ['Elle ralentit, je ralentis', 'Tout seul. Puis il reprend sa vitesse.', 'd', { moi: [[1.75, 26]], 0: [[1.75, 66]] }, { sol: [[.2, 3.3, 29, 62, V, 'Distance gardée']] }], ['Il ne voit pas tout', 'Une voiture arrêtée ou une moto peuvent lui échapper. Je garde le pied près du frein.', 'p', undefined]
      ]),
      urgence: film('Le freinage automatique', { ...camp, v: [['voiture', 'rouge', 1, 30, { stop: 1 }]] }, [
        ['Je regarde ailleurs', 'Celui de devant s’arrête d’un coup.', 'd', { moi: [[1.75, 10]] }, dit({ 0: 'Arrêtée' })], ['La voiture m’alerte, puis freine', 'Elle évite le choc, ou le rend moins fort.', 'd', { moi: [[1.75, 23]] }, stop('Freinage auto')], ['Je ne compte pas dessus', 'Sous la pluie, face au soleil ou avec une caméra sale, elle peut ne rien voir.', 'p']
      ]),
      ligne: film('L’alerte de ligne', { ...A, w: 'nuit', vie: 0 }, [
        ['Je dérive sans clignotant', 'La voiture croit que je m’endors.', 'd', [[1.9, 14], [2.8, 24]], tr1], ['Un son, ou le volant qui vibre', 'Certaines me remettent doucement au milieu.', 'd', [[2.2, 34], [1.75, 42], [1.75, 50]], stop('Bip')], ['Avec le clignotant, elle se tait', 'Elle comprend que je change de voie exprès.', 'p']
      ]),
      ecall: images('L’appel automatique', [
        ['Un choc grave', 'Les airbags s’ouvrent.', 'v:airbag'], ['La voiture appelle le 112', 'Elle envoie ma position toute seule, même si je ne peux pas parler.', C.tel112], ['Le bouton SOS', 'Près du plafonnier. Je peux aussi l’utiliser pour quelqu’un d’autre. Tous les nouveaux modèles l’ont depuis 2018.', C.tel112]
      ]),
      responsable: film('Qui conduit ?', A, [
        ['La voiture tient sa voie et sa vitesse', 'J’ai l’impression qu’elle conduit.', 'p', 10], ['Une ligne effacée, une caméra sale', 'Et elle se trompe sans prévenir.', 'd', [[1.9, 26], [2.6, 36]], stop('Elle se trompe')], ['C’est moi le conducteur', 'Mains sur le volant, yeux sur la route. En cas d’accident, c’est ma responsabilité.', 'd', [[1.75, 46], [1.75, 56]], va('Je reprends')]
      ]),
      auto: images('La boîte automatique', [
        ['Deux pédales', 'Frein et accélérateur, toujours avec le pied **droit**. Le gauche ne fait rien.', pedales], ['En D, elle avance toute seule', 'Dès que je lâche le frein, même sans accélérer. À l’arrêt, je garde le pied dessus.', 'f:boite'], ['P, R, N, D', 'P : garé. R : marche arrière. N : point mort. D : j’avance.', 'f:boite']
      ]),
      angle: film('Le détecteur d’angle mort', { ...A, el: 1, v: [['moto', 'noir', 2, -12]] }, [
        ['Une lumière dans mon rétroviseur', 'Quelqu’un est à côté de moi.', 'c', { moi: [[1.75, 14]], 0: [[-1.75, 12.6]] }, dit({ 0: 'Moto' })], ['J’attends', 'Je ne change pas de voie tant qu’elle est allumée.', 'c', { moi: [[1.75, 30]], 0: [[-1.75, 46]] }, stop('J’attends')], ['Éteinte, je tourne quand même la tête', 'Le capteur peut rater un vélo ou une moto rapide.', 'c', { moi: [[.8, 42], [-1.75, 56]], 0: [[-1.75, 90]] }, tr1]
      ]),
      alerte: images('L’alerte de vitesse', [
        ['Elle sonne quand je dépasse', 'Une caméra lit les panneaux, ou le GPS connaît la limite.', 'f:regul-alerte'], ['Elle peut se tromper', 'Un panneau sale, des travaux, une carte pas à jour.', alerteV], ['Je crois le panneau, pas l’écran', 'Elle ne m’empêche pas d’aller trop vite. Et c’est moi qui reçois l’amende.', alerteV]
      ]),
      seule: images('Quand la voiture conduit seule', [
        ['Sur certaines routes seulement', 'Et sous certaines conditions, écrites dans la notice.', C.coches(['Route prévue pour', 'Vitesse limitée', 'Beau temps'])], ['Elle me rend la main', 'Quand elle ne sait plus faire, elle me demande de reprendre. J’ai quelques secondes.', C.frise([['Elle conduit'], ['Elle m’alerte'], ['Je reprends']], 1)], ['Je reste donc prêt', 'Assis à ma place, attaché, réveillé.', C.croixTexte(['Dormir', 'Passer à l’arrière'])]
      ]),
      regulPluie: film('Le régulateur sous la pluie', { ...A, w: 'pluie' }, [
        ['Il pleut fort, il est réglé à 110', 'Il ne voit pas l’eau sur la route. Il veut juste garder 110.', 'p', 10], ['Une flaque : les roues glissent', 'La voiture ralentit, alors il **accélère**. C’est le pire moment.', 'c', 30, { sol: [[-1.75, 3.5, 24, 34, B, 'Flaque']], ...stop('Il accélère') }], ['Je le coupe avant', 'Dès qu’il pleut, je gère moi-même. Le pied prêt à lever.', 'c', 58, va('Je lève le pied')]
      ])
    },
    astuce: ['Pour m’en souvenir', 'L’aide aide. Le conducteur conduit.'], source: source('sécurité routière et règlement (UE) 2019/2144 sur la sécurité des véhicules', 'guide')
  },
  /* ---- Écologie ---- */
  eco: {
    titre: 'Conduire en consommant moins', resume: 'J’anticipe, je roule souple, je coupe le moteur à l’arrêt. C’est aussi plus sûr.',
    films: {
      souple: film('Rouler souple', { r: 'x', env: 'ville', fx: { S: 'rouge' }, lg: { S: 'feu' } }, [
        ['Le feu est rouge, au loin', 'Accélérer jusqu’au bout puis freiner fort : je brûle du carburant pour rien.', 'p', 28], ['Je lâche l’accélérateur tôt', 'Sans débrayer. Le moteur freine la voiture et ne consomme **presque rien**.', 'c', 17, { dit: { S: 'va:Pied levé' } }], ['J’arrive, il passe au vert', 'Je repars sans m’être arrêté.', 'c', 'passe', { feu: { S: 'vert' }, dit: { S: 'va:Je repars' } }]
      ]),
      gestes: images('Les bons gestes', [
        ['Je passe les vitesses tôt', 'Le moteur tourne lentement, il boit moins.', C.coches(['Vitesses passées tôt'])], ['Je regarde loin', 'Moins de freinages, donc moins de reprises.', C.coches(['Vitesses passées tôt', 'J’anticipe'])], ['Une conduite nerveuse coûte 20 % de plus', 'En ville, pour gagner à peine une ou deux minutes. Et j’use mes freins et mes pneus.', barres([['Conduite souple', 100, C.V], ['Conduite nerveuse', 120, C.R]])]
      ]),
      arret: images('Moteur au ralenti', [
        ['Plus de 10 secondes ?', 'Le couper consomme moins que le laisser tourner.', C.cle], ['Laisser tourner garé est interdit', '135 €. Ça pollue pour rien, surtout devant une école.', C.cle]
      ]),
      vitesse: images('120 au lieu de 130', [
        ['Sur 500 kilomètres', 'J’économise de 1 à 3 litres.', barres([['À 130 : 3 h 51', 231, C.R], ['À 120 : 4 h 10', 250, C.V]], ' min')], ['Je perds moins de 20 minutes', 'Et je m’arrête plus court en cas de danger.', barres([['À 130 : 3 h 51', 231, C.R], ['À 120 : 4 h 10', 250, C.V]], ' min')]
      ]),
      coffre: film('Un coffre de toit vide', { ...A, moi: ['voiture', 'bleu', { coffre: 1 }] }, [
        ['Les vacances sont finies', 'Il est resté sur le toit.', { p: [-4.5, 2.7, 4], v: [1.7, .7, 0], f: 40 }, 0], ['L’air pousse dessus', 'Même vide : **10 à 20 %** de carburant en plus. Je le démonte.', 'd', 40, stop('+ 10 à 20 %')]
      ]),
      clim: images('La climatisation', [
        ['Elle consomme', 'Surtout en ville, quand la voiture est brûlante.', C.air], ['J’ouvre d’abord les vitres', 'Une minute, pour chasser l’air chaud. Puis je règle quelques degrés sous la température de dehors.', barres([['Dehors', 32, C.R], ['Dans la voiture', 27, C.V]], ' °C')]
      ]),
      electrique: images('La voiture électrique', [
        ['Je ralentis : elle se recharge', 'Le moteur tourne à l’envers et produit de l’électricité.', prise], ['J’anticipe', 'Plus je lève le pied tôt, plus je récupère. Freiner fort gaspille cette énergie.', prise]
      ]),
      court: images('Les petits trajets', [
        ['Moteur froid, moteur gourmand', 'Sur les premiers kilomètres, une voiture consomme et pollue beaucoup plus.', barres([['1er kilomètre, moteur froid', 145, C.R], ['Moteur chaud', 100, C.V]])], ['Un trajet en ville sur deux fait moins de 3 kilomètres', 'À pied ou à vélo, c’est souvent aussi rapide, et je ne cherche pas de place.', C.coches(['À pied', 'À vélo', 'En bus'])]
      ]),
      froid: images('Partir un matin d’hiver', [
        ['Faire chauffer à l’arrêt ?', 'Cinq minutes au ralenti : il chauffe mal, consomme et pollue pour rien. C’est aussi interdit.', C.croixTexte(['Attendre 5 minutes', 'Accélérer fort'])], ['Je dégivre, puis je pars', 'Le moteur chauffe beaucoup mieux en roulant.', C.givre(0)], ['Doucement les premiers kilomètres', 'Sans monter haut dans les tours : l’huile est encore épaisse.', C.frise([['Je dégivre'], ['Je démarre'], ['Je roule', 'doucement']], 2)]
      ]),
      autonomie: images('Aller plus loin en électrique', [
        ['La vitesse vide la batterie', 'Sur autoroute, l’air freine énormément. Un peu moins vite, et je vais bien plus loin.', { nom: 'Autonomie selon la vitesse', svg: svg(320, 170, [['130 km/h', .58, C.R], ['110 km/h', .8, C.V]].map(([l, k, c], i) => t(16, 34 + i * 70, l, { s: 16, a: 'start' }) + re(16, 44 + i * 70, 288, 24, '#eef1f4', 6) + `<g class="det-pousse">${re(16, 44 + i * 70, 288 * k, 24, c, 6)}</g>`).join('')) }], ['Je garde la récupération', 'Quand je ralentis, la batterie se remplit un peu. Je ne la coupe pas.', prise], ['Je prépare mes arrêts', 'Je sais où je recharge. Et je compte large en hiver : le froid et le chauffage réduisent l’autonomie.', C.coches(['Bornes repérées', 'Marge en hiver'])]
      ]),
      filtre: images('Un entretien en retard', [
        ['Un filtre à air propre', 'Le moteur a besoin d’air pour bien brûler le carburant.', filtre(0)], ['Encrassé, il étouffe', 'Il consomme plus et pollue plus.', filtre(1)], ['Je suis le carnet d’entretien', 'J’évite des pannes, et une contre-visite au contrôle technique pour la pollution.', 'f:ct']
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je conduis comme si je n’avais plus de freins : j’anticipe.'], source: ['ADEME, conseils d’éco-conduite', 'Sécurité routière, guide du bon conducteur', 'https://www.securite-routiere.gouv.fr/sites/default/files/2026-07/nv_guide_bon_conducteur-exe_bd.pdf']
  },
  air: {
    titre: 'Pollution et partage', resume: 'La vignette Crit’Air dit combien ma voiture pollue. Dans certaines villes, elle décide si je peux entrer.',
    films: {
      crit: images('La vignette', [
        ['Un numéro de 0 à 5', 'Verte pour l’électrique, puis 1, 2, 3, 4, 5. Plus le chiffre est grand, plus la voiture pollue.', 'f:crit'], ['Les plus anciennes n’en ont pas', 'Elles sont « non classées ».', C.carte('Non classée', ['Pas de vignette', 'pour cette voiture'], C.G)], ['3,85 € sur le site officiel', 'Je me méfie des copies de site, qui la vendent bien plus cher.', C.carte('Certificat qualité de l’air', ['3,85 €', 'port compris'], C.V)]
      ]),
      coller: images('Où la coller', [['À l’intérieur, en bas à droite', 'Vu depuis mon siège. Sur un verre propre et sec : elle ne se recolle pas.', crit], ['On doit la lire de dehors', 'Sinon, c’est comme si je ne l’avais pas.', crit]]),
      pic: images('Un pic de pollution', [
        ['L’air est mauvais ce jour-là', 'Pas de vent, il fait chaud ou très froid.', 'p:B14_70'], ['Le préfet peut baisser les vitesses', 'Souvent 20 km/h de moins. C’est affiché sur les panneaux lumineux, et c’est obligatoire.', 'p:B14_70'], ['Et interdire certaines voitures', 'Les plus polluantes, selon leur vignette.', 'f:crit']
      ]),
      covoiturage: film('Une voie pour ceux qui partagent', { ...A, el: 2, losange: 1, v: [['voiture', 'rouge', 1, 26, { stop: 1 }], ['voiture', 'gris', 1, 33, { stop: 1 }], ['voiture', 'noir', 1, 40, { stop: 1 }]] }, [
        ['Un losange blanc au sol', 'Sur la voie de gauche. Un panneau dit combien il faut être : 2 ou 3 et plus.', 'p', 6], ['Nous sommes deux, j’y ai droit', 'Les bus et les taxis aussi. Seul, je n’y vais pas : 135 €.', 'd', { moi: [[-3.4, 20], [-5.25, 30], [-5.25, 56]] }, tr1], ['À plusieurs, tout le monde gagne', 'Moins de voitures, et on partage l’essence et le péage.', 'd', { moi: [[-5.25, 90]] }]
      ]),
      megot: images('Par la fenêtre', [
        ['Un mégot, un papier, un gobelet', 'C’est interdit, avec une amende de 135 €.', C.coches(['Un sac dans la voiture', 'Une poubelle à l’aire'])], ['Un mégot peut tuer', 'Il déclenche un feu de forêt, ou brûle le motard qui me suit.', C.coches(['Un sac dans la voiture', 'Une poubelle à l’aire'])]
      ]),
      silence: film('Une voiture sans bruit', { ...ville, zb: 26, o: [['pieton', 'orange', 4.6, -27.5, 90, { tel: 1 }]] }, [
        ['Je roule en électrique, à 20', 'On ne m’entend presque pas.', 'p', 8], ['Il ne m’a pas entendu', 'Beaucoup de gens traversent à l’oreille. Une personne aveugle ne fait que ça.', 'c', { moi: [[1.75, 18]], o0: [[-4.6, -27.5]] }, dit({ moi: 'stop:Je m’arrête', o0: 'va:1' })], ['Je redouble d’attention', 'Les modèles récents émettent un petit son à basse vitesse. Ça ne suffit pas toujours.', 'c']
      ]),
      bruit: images('Un pot d’échappement bruyant', [
        ['Je le modifie pour qu’on m’entende', 'C’est interdit, à toute heure et partout.', bruit], ['Toute la rue le subit', 'Le bruit empêche de dormir et abîme la santé.', bruit], ['Ce que je risque', 'Une amende, et mon véhicule peut être immobilisé jusqu’à la réparation.', C.croixTexte(['Pot modifié', 'Silencieux enlevé'])]
      ]),
      autopartage: images('Covoiturage ou autopartage ?', [
        ['Covoiturage : un même trajet', 'Plusieurs personnes vont au même endroit, dans la voiture de l’une d’elles.', partage(0)], ['Autopartage : une même voiture', 'Chacun la loue à son tour, une heure ou une journée. Un peu comme un vélo en libre-service.', partage(1)]
      ]),
      seul: images('Une personne par voiture', [
        ['Le matin, presque tout le monde est seul', 'Trois personnes prennent la place de trois voitures.', file(0)], ['Ensemble, la route se vide', 'Moins de bouchons, et la pollution se partage aussi.', file(1)], ['Un trajet sur deux, c’est déjà bien', 'Avec un collègue, un voisin, ou en transport en commun.', C.coches(['Moins de bouchons', 'Moins de pollution', 'Frais partagés'])]
      ]),
      recycler: images('Que deviennent mes vieux pneus ?', [
        ['Le garage les reprend', 'Quand j’en achète des neufs, il garde les anciens, sans supplément.', recycle], ['Jamais à la poubelle, jamais au feu', 'Un pneu qui brûle dégage une fumée toxique.', C.croixTexte(['Poubelle', 'Jardin', 'Nature'])], ['Batterie et huile aussi', 'Au garage ou en déchèterie.', recycle]
      ]),
      occasion: images('J’achète une voiture qui a déjà sa vignette', [
        ['Elle est liée à la plaque', 'Pas au propriétaire. Le numéro est écrit dessus.', vignette], ['La plaque n’a pas changé : je la garde', 'Elle est valable toute la vie de la voiture.', vignette], ['Si la plaque change', 'Voiture ancienne ou étrangère qui reçoit un nouveau numéro : je commande une nouvelle vignette, sur le site officiel.', C.coches(['Même plaque : je garde', 'Nouvelle plaque : je commande'])]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Petit chiffre, petit nuage.'], source: source('articles L318-1, R318-2 et R411-19', 'critair')
  }
};
function pneuEau() { return { nom: 'Un pneu qui flotte sur l’eau', svg: svg(320, 180, re(0, 142, 320, 38, '#5b616b') + re(0, 122, 320, 20, '#7db4ea') + ro(170, 72, 50, C.N) + ro(170, 72, 26, '#c9ced6') + tr('M112 132h116', C.R, 5) + t(170, 170, 'Le pneu ne touche plus la route', { s: 15, f: '#fff' })) }; }
