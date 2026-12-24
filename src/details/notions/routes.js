// Nuit, mauvais temps, autoroute, tunnel, passage à niveau, animaux. R412-8, R412-11-1, R414-4, R416-4 à R416-19, R421-2 à R421-9, R422-3.
import { source } from '../sources.js';
import { film, images } from '../signes.js';
import { svg, t, tr, re, ro, pl, auto as voit, C } from '../dessins.js';
const camp = { r: 'r', env: 'camp', face: 0, dev: 0 }, nuit = { ...camp, w: 'nuit', vie: 0 }, ville = { r: 'r', env: 'ville', face: 0, dev: 0 }, A = { r: 'r', env: 'auto', dev: 0, face: 0 };
const tr1 = { trace: ['moi'] }, R = 0xd5202a, V = 0x1c9a50, J = 0xffd21f, B = 0x3f7fe0;
const stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } }), dit = (o, plus) => ({ dit: o, ...plus });
const haut = { p: [11, 15, 14], v: [1.5, 0, -14], f: 46 }, cote = { p: [-1.5, 4.6, -21.5], v: [6.4, .5, -32.5], f: 48 };
const rail = o => ({ ...camp, rail: { d: 24, b: 0, f: 0, ...o }, sg: [['A7', 6]] });
const pneu = eau => ({ nom: eau ? 'Un pneu qui flotte sur l’eau' : 'Un pneu qui touche la route', svg: svg(320, 180, re(0, 142, 320, 38, '#5b616b') + (eau ? re(0, 122, 320, 20, '#7db4ea') + tr('M0 122c20-6 40 6 60 0s40 6 60 0', '#4f8fd0', 3) : re(0, 136, 320, 6, '#7db4ea')) + ro(170, eau ? 72 : 88, 50, C.N) + ro(170, eau ? 72 : 88, 26, '#c9ced6') + (eau ? tr('M112 132h116', C.R, 5) + t(170, 170, 'Le pneu ne touche plus la route', { s: 15, f: '#fff' }) : tr('M146 140h48', C.V, 6) + t(170, 170, 'Les rainures évacuent l’eau', { s: 15, f: '#fff' })) + tr('M30 60h50M66 48l14 12-14 12', C.N, 5)) });
const gel = { nom: 'Un pont est froid dessus et dessous', svg: svg(320, 180, re(0, 96, 90, 84, '#9a8468') + re(230, 96, 90, 84, '#9a8468') + re(0, 84, 320, 14, '#5b616b') + re(90, 80, 140, 5, '#a9d4f7') + tr('M160 20v44M146 50l14 14 14-14M160 160v-44M146 130l14-14 14 14', '#3f7fe0', 5) + t(160, 14, 'Froid', { s: 14 }) + t(160, 176, 'Froid', { s: 14 }) + t(45, 130, 'Terre', { s: 14, f: '#fff' }) + t(275, 130, 'Terre', { s: 14, f: '#fff' })) };
const tauxPluie = { nom: 'Quand il commence à pleuvoir, la route est la plus glissante', svg: svg(320, 180, tr('M40 20v120h260', C.N, 3) + tr('M44 126c14 0 20-94 44-94 40 0 60 58 200 62', C.R, 6) + ro(88, 32, 7, C.R) + t(196, 30, 'Les premières minutes', { s: 15 }) + t(170, 168, 'Temps de pluie', { s: 14, w: 600 }) + `<g transform="translate(20 80) rotate(-90)">${t(0, 0, 'Ça glisse', { s: 14, w: 600 })}</g>`) };
const borneSOS = { nom: 'Une borne d’appel d’urgence', svg: svg(300, 180, re(20, 150, 260, 8, '#8d939c', 4) + re(116, 36, 68, 114, C.O, 10) + t(150, 66, 'SOS', { s: 24, f: '#fff' }) + ro(150, 96, 13, '#fff') + ro(150, 96, 7, C.N) + [122, 130, 138].map(y => tr(`M134 ${y}h32`, '#fff', 3)).join('') + tr('M40 100h50M76 86l14 14-14 14', C.V, 6) + t(60, 76, '2 km', { s: 15 })) };
const issue = { nom: 'Panneau vert vers l’issue de secours', svg: svg(320, 170, re(40, 26, 240, 92, C.V, 10) + `<g transform="translate(84 48)">${ro(8, 0, 8, '#fff')}${tr('M2 14l14 4 10-6M8 16l-4 18 12 8-2 16M4 34l-16 6', '#fff', 7)}</g>` + re(128, 40, 34, 64, '#fff', 2) + tr('M182 72h66M228 54l20 18-20 18', '#fff', 8) + t(160, 146, 'Issue de secours', { s: 17 })) };
const lampe = (n, a, b, c, l) => ({ nom: a, svg: svg(320, 180, re(0, 128, 320, 12, '#5b616b') + `<g transform="translate(2 84)">${voit(0, 0, .5)}</g>` + `<path d="M74 104L${74 + n} ${n > 150 ? 70 : 118}V128H74z" fill="${n > 150 ? '#ffd21f' : '#ffe894'}" opacity=".85"/>` + tr(`M74 152h${n}M74 146v12M${74 + n} 146v12`, C.N, 3) + t(74 + n / 2, 174, b, { s: 16 }) + t(160, 34, l, { s: 16 })) });
const mont = { r: 'r', env: 'mont', w: 'neige', face: 0, dev: 0 }, fig = (nom, c, h = 170) => ({ nom, svg: svg(320, h, c) }), g = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${c}</g>`;
const phares = k => fig(k ? 'Une voiture dont un phare est grillé' : 'Un seul point blanc dans la nuit', re(0, 0, 320, 170, '#10131a') + (k === 2 ? g(222, 48, 1, ro(20, 20, 15, '#2b313d') + re(8, 32, 24, 44, '#2b313d', 10)) : k ? re(80, 46, 130, 76, '#2b313d', 22) + re(98, 56, 94, 26, '#1a1f29', 8) : '') + `<g class="det-clig">${ro(k === 2 ? 242 : 188, 92, 13, '#fff6d8')}</g>` + (k === 1 ? ro(102, 92, 11, '#0b0d12') + g(102, 92, .8, C.croix(0, 0)) : '') + t(160, 28, ['Un seul phare arrive', 'Une voiture, phare grillé ?', 'Une moto ?'][k ?? 0], { s: 16, f: '#fff' }) + (k === 1 ? t(160, 150, 'Elle prend toute sa voie', { s: 15, f: '#ffd21f' }) : ''));
const chaine = fig('Des chaînes sur les roues qui font avancer', re(0, 140, 320, 14, '#fff', 0, 'stroke="#c9ced6" stroke-width="2"') + ro(96, 84, 58, C.N) + ro(96, 84, 28, '#c9ced6') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a} 96 84)">${re(90, 20, 12, 34, '#8d939c', 5)}</g>`).join('') + ro(234, 72, 38, '#fff', `stroke="${C.R}" stroke-width="11"`) + t(234, 85, '50', { s: 34 }) + t(234, 134, 'au maximum', { s: 15 }));
const toit = k => fig(k ? 'Le toit est dégagé' : 'La neige du toit glisse sur le pare-brise', re(0, 134, 320, 12, '#5b616b') + g(60, 52, 1.6, voit(0, 0, 1)) + (k ? C.coche(290, 30, 1.2) : `<path d="M130 53c4-20 20-26 46-26 28 0 44 6 50 22l30 26c-10 6-22 2-30-8l-24-14z" fill="#fff" stroke="#a9c9ea" stroke-width="4" stroke-linejoin="round"/>` + `<g class="det-souffle">${tr('M262 92l22 22M284 100v14h-14', C.R, 5)}</g>` + C.croix(290, 30, 1.2)));
const aireRepos = k => fig(k ? 'Je suis les flèches jusqu’à l’autoroute' : 'La voie d’entrée à contresens', re(0, 118, 320, 44, '#5b616b') + tr('M0 140h320', '#fff', 3, 'stroke-dasharray="18 14"') + tr('M20 118C54 92 62 66 104 58h112c42 8 50 34 84 60', '#5b616b', 22) + re(104, 22, 112, 48, '#5b616b', 6) + t(160, 16, 'Aire de repos', { s: 13 }) + [116, 138, 160, 182].map(x => tr(`M${x} 28v18`, '#fff', 2)).join('') + re(142, 28, 14, 22, C.B, 3) + `<g class="det-clig">${k ? tr('M160 60h52c30 6 44 28 66 48M262 104l18 6 2-18', C.V, 6) : tr('M142 60h-34C74 66 62 92 40 108M42 92l-4 18 18 0', C.R, 6)}</g>` + tr('M180 152h70M240 145l10 7-10 7', '#fff', 4) + (k ? C.coche(296, 40, 1.2) : C.croix(24, 40, 1.2)));
const freinTrain = fig('Un train a besoin d’environ 800 mètres pour s’arrêter', t(10, 34, 'Ma voiture, à 90 km/h', { s: 15, a: 'start' }) + `<g class="det-pousse">${re(10, 44, 27, 24, C.B, 4)}</g>` + t(46, 62, '70 m', { s: 16, a: 'start' }) + t(10, 104, 'Un train, à 90 km/h', { s: 15, a: 'start' }) + `<g class="det-pousse">${re(10, 114, 300, 24, C.R, 4)}</g>` + t(160, 160, '800 m', { s: 18, f: C.R }));
const stopHS = k => fig(k ? 'Un feu stop sur deux ne marche plus' : 'Deux feux stop allumés', pl('M46 128V84c0-10 6-16 16-18l22-32c4-6 8-8 16-8h120c8 0 12 2 16 8l22 32c10 2 16 8 16 18v44z', '#c5d3e6') + pl('M100 38h120l16 26H84z', '#dce8f5') + [60, 224].map((x, i) => re(x, 80, 36, 22, k && i ? '#6f1c20' : C.R, 5) + (k && i ? '' : `<g class="det-clig">${tr(i ? 'M268 82l16-6M270 92h18M268 102l16 6' : 'M52 82l-16-6M50 92H32M52 102l-16 6', C.R, 4)}</g>`)).join('') + re(70, 128, 30, 22, C.N, 5) + re(220, 128, 30, 22, C.N, 5) + (k ? C.croix(296, 60, 1.1) : ''));
export default {
  /* ---- Nuit ---- */
  nuit: {
    titre: 'Rouler de nuit', resume: 'Feux de route quand je suis seul sur une route sans éclairage. Feux de croisement dès que je peux éblouir quelqu’un.',
    films: {
      seul: film('Seul sur une route noire', nuit, [
        ['Aucune lumière, personne', 'Pas de lampadaire, aucune voiture devant ni en face.', 'p', 6],
        ['J’allume les feux de route', 'On les appelle aussi pleins phares. Ils éclairent à **100 mètres** au moins.', 'p', 26, { phares: 'route' }],
        ['Je vois un danger bien avant', 'Un animal ou un piéton apparaît assez tôt pour que je m’arrête.', 'p', 44]
      ]),
      face: film('Une voiture arrive en face', { ...nuit, phares: 'route', v: [['voiture', 'gris', -1, 90]] }, [
        ['Deux points blancs au loin', 'Je vois ses phares arriver.', 'p', { moi: [[1.75, 6]], 0: [[-1.75, 74]] }],
        ['Je passe en feux de croisement', 'Assez tôt, avant de l’éblouir. Il fait la même chose pour moi.', 'p', { moi: [[1.75, 16]], 0: [[-1.75, 52]] }, { phares: 'croisement' }],
        ['Je regarde le bord droit', 'Pas ses phares. La ligne blanche à droite me guide. Je ralentis.', 'p', { moi: [[1.75, 26]], 0: [[-1.75, 38]] }],
        ['Il est passé', 'Je remets les feux de route.', 'p', { moi: [[1.75, 50]], 0: [[-1.75, -10]] }, { phares: 'route' }]
      ]),
      suivre: film('Je suis une voiture', { ...nuit, v: [['voiture', 'rouge', 1, 34]] }, [
        ['Je vois ses feux rouges', 'Elle roule devant moi, dans le même sens.', 'p', { moi: [[1.75, 6]], 0: [[1.75, 40]] }],
        ['Mes pleins phares iraient dans ses rétroviseurs', 'Le conducteur serait ébloui, comme par une lampe dans les yeux.', 'p', { moi: [[1.75, 20]], 0: [[1.75, 50]] }],
        ['Je reste en feux de croisement', 'Et je garde plus de distance que le jour.', 'p', { moi: [[1.75, 34]], 0: [[1.75, 70]] }, { img: 'v:croisement' }]
      ]),
      pieton: film('Un piéton en vêtements sombres', { ...nuit, v: [['pieton', 'noir', 1, 40, { lat: 2.9 }]] }, [
        ['Je ne vois personne', 'Mes feux de croisement éclairent à environ **30 mètres**. Au-delà, tout est noir.', 'p', 4],
        ['Il apparaît d’un coup', 'En noir, je le vois à 30 mètres. Avec un gilet réfléchissant, à plus de 150 mètres.', 'p', 14],
        ['À 50, je m’arrête à temps', 'Il me faut 28 mètres. À 70, il m’en faudrait environ 45 : trop tard.', 'p', 26],
        ['La règle à retenir', 'Je roule assez lentement pour m’arrêter dans ce que mes feux éclairent.', 'p', 32]
      ]),
      ebloui: film('Je suis ébloui', { ...nuit, v: [['voiture', 'gris', -1, 44]] }, [
        ['Il a gardé ses pleins phares', 'Pendant quelques secondes, je ne vois presque plus rien.', 'p', { moi: [[1.75, 6]], 0: [[-1.75, 34]] }],
        ['Je ralentis, sans freiner fort', 'Quelqu’un me suit peut-être.', 'p', { moi: [[1.75, 12]], 0: [[-1.75, 26]] }],
        ['Je suis le bord droit des yeux', 'Je ne le fixe pas et je ne me venge pas avec mes propres phares.', 'p', { moi: [[1.75, 20]], 0: [[-1.75, 4]] }]
      ]),
      derriere: film('Ébloui par l’arrière', { ...nuit, v: [['voiture', 'noir', 1, -9]] }, [
        ['Ses phares remplissent mon rétroviseur', 'La lumière me gêne à chaque regard.', 'retro', { moi: [[1.75, 8]], 0: [[1.75, -1]] }],
        ['Je bascule le rétroviseur', 'Une petite languette en dessous le met en position nuit. Certains le font tout seuls.', 'p', { moi: [[1.75, 22]], 0: [[1.75, 13]] }],
        ['Je le laisse passer', 'Dès que la route le permet, je serre un peu à droite. Je n’accélère pas pour le fuir.', 'd', { moi: [[2.3, 34], [2.3, 52]], 0: [[-1.4, 28], [-1.75, 52], [-1, 66]] }, { trace: [0] }]
      ]),
      ville: film('En ville, sous les lampadaires', { ...ville, w: 'nuit', zb: 30 }, [
        ['La rue est éclairée', 'Je vois assez loin sans pleins phares.', 'p', 6],
        ['Feux de croisement', 'Les feux de position seuls ne suffisent pas pour rouler : ils me montrent, ils n’éclairent pas.', 'p', 16, { img: 'v:croisement' }],
        ['Je cherche les piétons', 'La nuit, un manteau sombre se confond avec le trottoir.', 'p', 24]
      ]),
      eteint: film('Rouler sans feux', { ...nuit, v: [['voiture', 'gris', -1, 70]] }, [
        ['Je crois que je vois assez', 'La lune éclaire un peu la route.', 'p', { moi: [[1.75, 6]], 0: [[-1.75, 54]] }],
        ['Mais personne ne me voit', 'Un conducteur peut doubler et arriver droit sur moi.', 'd', { moi: [[1.75, 18]], 0: [[-1.75, 40]] }, stop('Invisible')],
        ['135 € et 4 points', 'J’allume dès que le jour baisse, dans un tunnel et par mauvais temps.', 'p', { moi: [[1.75, 26]] }]
      ]),
      portees: images('Deux feux, deux distances', [
        ['Feux de croisement : 30 mètres', 'Ils éclairent vers le bas, pour ne gêner personne.', lampe(66, 'Feux de croisement', '30 m', 0, 'Croisement : court et vers le bas')],
        ['Feux de route : 100 mètres', 'Ils éclairent loin et droit devant. C’est pour cela qu’ils éblouissent.', lampe(220, 'Feux de route', '100 m', 0, 'Route : loin et droit devant')],
        ['Le témoin me le dit', 'Vert pour croisement, **bleu** pour route. Si le bleu est allumé et que quelqu’un arrive, je l’éteins.', 'v:route']
      ]),
      pourquoi: images('Pourquoi la nuit est dangereuse', [
        ['Je vois moins loin', '30 mètres en feux de croisement, contre plusieurs centaines le jour.', lampe(66, 'Portée des feux de croisement', '30 m', 0, 'Tout ce que j’éclaire')],
        ['Je suis fatigué', 'Mon corps veut dormir, surtout entre 2 h et 5 h du matin.', C.horloge([[2, 5], [13, 15]])],
        ['D’autres ont bu', 'La nuit et le week-end, je me méfie des voitures qui zigzaguent.', 'f:verres']
      ]),
      borgne: film('Un seul phare en face', { ...nuit, v: [['moto', 'noir', -1, 70]] }, [
        ['Un point blanc arrive', 'Une moto ? Peut-être. Mais je ne vois pas ce qu’il y a derrière.', 'p', { moi: [[1.75, 6]], 0: [[-1.75, 34]] }, { img: phares(0) }], ['Ou une voiture au phare grillé', 'Elle est **trois fois plus large** qu’une moto. Si je me place au milieu, je la touche.', 'p', undefined, { img: phares(1) }], ['Je serre à droite', 'Je me prépare au plus large des deux. Et je ralentis.', 'p', { moi: [[2.1, 12]], 0: [[-1.75, 22]] }]
      ]),
      lueur: film('Une lueur après le virage', { ...nuit, vir: [-45, 26], phares: 'route', v: [['voiture', 'gris', -1, 74]] }, [
        ['Je suis en pleins phares', 'La route est noire et je crois être seul. Mais une lueur bouge au loin.', 'p', 5], ['Quelqu’un arrive, encore caché', 'Sa lumière éclaire les arbres avant que je voie ses phares.', 'p', { moi: [[1.75, 10]], 0: [[-1.75, 58]] }], ['Je baisse mes feux tout de suite', 'Si j’attends de le voir, je l’aurai déjà ébloui, en plein virage.', 'p', { moi: [[1.75, 16]], 0: [[-1.75, 40]] }, { phares: 'croisement' }], ['Nous nous croisons', 'Je serre un peu à droite. Puis je remets les feux de route.', 'p', { moi: [[1.9, 26]], 0: [[-1.75, 10]] }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Les feux de croisement s’appellent ainsi parce que je les mets quand je **croise** quelqu’un.'],
    pieges: [['L’erreur classique', 'Rouler à 80 en feux de croisement sur une route noire : je ne peux pas m’arrêter dans les 30 mètres que je vois.']], source: source('articles R416-4 à R416-11', 'guide')
  },
  feux: {
    titre: 'Quels feux allumer', resume: 'Position : je suis visible. Croisement : je vois et on me voit. Route : je vois loin. Brouillard : quand le temps bouche la vue.',
    films: {
      jour: images('Les feux de jour', [
        ['Ils s’allument tout seuls', 'Deux petites lumières à l’avant, dès que je démarre. Ils me rendent visible en plein jour.', 'v:position'],
        ['À l’arrière, souvent rien', 'Sous la pluie ou au crépuscule, ceux qui me suivent ne me voient pas.', 'v:croisement'],
        ['Je tourne la commande', 'Dès que la lumière baisse ou qu’il pleut, j’allume moi-même les feux de croisement.', 'v:croisement']
      ]),
      position: images('Les feux de position', [
        ['Ils disent : je suis là', 'De petites lumières à l’avant et à l’arrière.', 'v:position'],
        ['Ils n’éclairent pas la route', 'Je ne roule pas avec eux seuls la nuit. Il me faut les feux de croisement ou de route.', 'v:croisement'],
        ['Ils servent à l’arrêt', 'Garé la nuit sur une route sans éclairage, je les laisse allumés.', 'v:position']
      ]),
      brouillard: images('Les feux de brouillard', [
        ['Avant, vert : trois cas', 'Brouillard, neige, et **forte pluie**.', 'v:brouAV'], ['Arrière, orange : deux cas', 'Brouillard et neige. **Jamais sous la pluie**.', 'v:brouAR'],
        ['Pourquoi pas sous la pluie', 'Ce feu rouge est très fort. Sur une route mouillée, il éblouit celui qui me suit et cache mes feux stop.', 'v:brouAR']
      ]),
      detresse: images('Les feux de détresse', [
        ['Les quatre clignotants ensemble', 'Le bouton avec un triangle rouge, au milieu du tableau de bord.', 'v:detresse'], ['Je les mets en cas de danger', 'Panne sur la route, ou dernier d’une file qui ralentit d’un coup.', 'v:detresse'], ['Ils ne donnent aucun droit', 'Je n’ai pas le droit de me garer en double file parce que je les ai allumés.', 'v:detresse']
      ]),
      charge: film('La voiture est chargée', { ...camp, moi: ['voiture', 'bleu', { coffre: 1 }], v: [['voiture', 'rouge', -1, 60]] }, [
        ['Le coffre est lourd', 'L’arrière s’enfonce, donc l’avant se relève.', { p: [-4.5, 2.7, 4], v: [1.7, .7, 0], f: 40 }, 0],
        ['Mes phares visent trop haut', 'Même en feux de croisement, j’éblouis celui d’en face.', 'd', { moi: [[1.75, 12]], 0: [[-1.75, 36]] }],
        ['Je baisse les phares', 'Une petite molette à gauche du volant : 0 à vide, puis 1, 2 ou 3 selon la charge.', 'p', { moi: [[1.75, 20]], 0: [[-1.75, 28]] }]
      ]),
      appel: film('Prévenir la nuit', { ...nuit, v: [['voiture', 'gris', -1, 80]] }, [
        ['Il ne m’a peut-être pas vu', 'La nuit, le klaxon est réservé au danger immédiat.', 'p', { moi: [[1.75, 6]], 0: [[-1.75, 64]] }],
        ['Un appel de phares', 'J’allume et j’éteins vite les feux de route. C’est visible de loin et ça ne réveille personne.', 'p', { moi: [[1.75, 14]], 0: [[-1.75, 48]] }, { phares: 'route' }]
      ]),
      garer: film('Garé la nuit sur une route noire', { ...nuit, v: [['voiture', 'jaune', 0, 34, { lat: 4.6 }]] }, [
        ['Une voiture au bord', 'Sans lumière, elle apparaît au dernier moment.', 'p', 8], ['Elle garde ses feux de position', 'Ou au moins celui du côté de la circulation, en agglomération. On la voit de loin.', 'd', 18, dit({ 0: 'Feux de position' })]
      ]),
      verifier: images('Vérifier mes feux', [
        ['Je fais le tour', 'J’allume tout et je regarde chaque lampe, devant et derrière.', 'v:croisement'], ['Pour les feux stop, je me fais aider', 'Ou je me gare devant une vitrine et je regarde le reflet en appuyant sur le frein.', 'v:position'], ['Une ampoule grillée se change tout de suite', 'Sinon : 68 €. La nuit, la voiture peut être immobilisée.', 'v:croisement']
      ]),
      stop: film('Les feux stop', { ...camp, v: [['voiture', 'rouge', 1, 14, { f: 'c' }], ['voiture', 'rouge', 1, -40, { f: 'c', stop: 1 }]] }, [
        ['Elle roule devant moi', 'Ses feux stop sont éteints.', 'p', { moi: [[1.75, 8]], 0: [[1.75, 18]] }, { de: { 1: [60, -40] } }], ['Elle appuie sur le frein', 'Trois lumières rouges vives s’allument. Je lève le pied tout de suite.', 'p', { moi: [[1.75, 12]], 0: [[60, -40]], 1: [[1.75, 21]] }, { ms: { 0: 1, 1: 1 } }], ['Blanc, c’est autre chose', 'Une lumière blanche à l’arrière veut dire : elle recule.', 'p']
      ]),
      stopGrille: images('Un feu stop grillé', [
        ['Je freine, on ne le voit pas bien', 'Avec une seule lumière, celui de derrière comprend moins vite que je ralentis.', stopHS(1)], ['Il freine trop tard', 'Une demi-seconde de retard, à 80 km/h, c’est 11 mètres.', C.arret([['Feux qui marchent, 80 km/h', 22, 35], ['Feu stop grillé', 33, 35]], 90)], ['Je change l’ampoule tout de suite', 'Sinon, 68 € d’amende. Une fois par mois, je regarde le reflet dans une vitrine.', stopHS(0)]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Brouillard **a**rrière : jamais sous l’**a**verse.'], source: source('articles R416-4 à R416-18', 'guide')
  },
  /* ---- Mauvais temps ---- */
  pluie: {
    titre: 'Rouler sous la pluie', resume: 'Je vois moins bien et je freine plus long. Je ralentis, j’allume les feux de croisement et je double la distance.',
    films: {
      debut: images('Les premières gouttes', [
        ['La route est sale', 'Après des jours secs, elle est couverte de poussière, de gomme et d’huile.', pneu(0)], ['L’eau en fait une pellicule grasse', 'C’est au tout début de la pluie que ça glisse le plus. Ensuite, l’eau lave la route.', tauxPluie], ['Je ralentis dès les premières gouttes', 'Je n’attends pas que la pluie soit forte.', 'v:croisement']
      ]),
      feux: film('Feux et vitesse', { ...camp, w: 'pluie', v: [['voiture', 'rouge', 1, 40]] }, [
        ['Tout devient gris', 'Une voiture sans feux disparaît dans la pluie.', 'p', { moi: [[1.75, 6]], 0: [[1.75, 46]] }], ['J’allume les feux de croisement', 'Même en plein jour : pour voir, et surtout pour être vu.', 'p', { moi: [[1.75, 14]], 0: [[1.75, 56]] }, { img: 'v:croisement' }], ['80 reste le maximum ici', 'La limite ne change pas sur cette route, mais je roule moins vite et je laisse plus de place.', 'd', { moi: [[1.75, 26]], 0: [[1.75, 78]] }, { sol: [[.2, 3.3, 29, 74, V, 'Plus de distance']] }]
      ]),
      aqua: film('L’aquaplanage', { ...camp, w: 'pluie', v: [] }, [
        ['L’eau s’accumule', 'Je roule vite. Mes pneus n’arrivent plus à la chasser.', 'p', 8], ['Normalement, le pneu touche la route', 'Ses rainures évacuent l’eau sur les côtés.', 'p', undefined, { img: pneu(0) }], ['Là, il flotte', 'Une couche d’eau passe dessous. Le volant devient léger, le frein ne sert plus à rien.', 'p', undefined, { img: pneu(1) }], ['Je lâche l’accélérateur', 'Je tiens le volant **droit** et je ne freine pas. La voiture ralentit et retrouve la route.', 'd', 34, va('Je laisse ralentir')]
      ]),
      risque: images('Ce qui le provoque', [['La vitesse', 'Plus je roule vite, moins le pneu a le temps de chasser l’eau.', pneu(1)], ['Des pneus usés', 'Sans rainures, l’eau n’a plus de chemin pour sortir. Le minimum est 1,6 mm.', 'f:pneu'], ['Des pneus pas assez gonflés', 'Ils s’écrasent et flottent plus vite.', 'v:pneu']]),
      inonde: film('La route est sous l’eau', { ...camp, w: 'pluie' }, [
        ['L’eau couvre la chaussée', 'Je ne vois pas le fond : un trou ou un fossé peut être dessous.', 'p', 10, { sol: [[-3.5, 3.5, 24, 44, B, '30 cm d’eau']] }], ['Je n’entre pas', '30 centimètres d’eau suffisent à **emporter une voiture**.', 'd', 12, { sol: [[-3.5, 3.5, 24, 44, B, '30 cm d’eau']], ...stop('Je n’avance pas') }], ['Je fais demi-tour', 'Même si une autre voiture est passée. Le niveau peut monter en quelques minutes.', 'd', [[1.4, 13], [-.4, 15], [-1.75, 13], [-1.75, 8]], { sol: [[-3.5, 3.5, 24, 44, B, '30 cm d’eau']], ...tr1 }]
      ]),
      freins: film('Après une grande flaque', { ...camp, w: 'pluie' }, [
        ['Mes freins sont mouillés', 'L’eau reste entre le disque et la plaquette.', 'd', 14, { sol: [[-3.5, 3.5, 5, 12, B, 'Flaque']] }], ['J’appuie doucement', 'Deux ou trois petits coups, si personne ne me suit de près : la chaleur sèche les freins.', 'd', 40, { ...va('Petits coups de frein'), sol: [[-3.5, 3.5, 5, 12, B, 'Flaque']] }]
      ]),
      camion: film('Un camion sous la pluie', { ...A, w: 'pluie', v: [['camion', 'gris', 1, 26]] }, [
        ['Ses roues projettent de l’eau', 'À côté de lui, mon pare-brise se couvre d’un coup.', 'p', { moi: [[1.75, 6]], 0: [[1.75, 32]] }], ['J’accélère mes essuie-glaces avant', 'Pas pendant : c’est à ce moment que je ne vois plus.', 'p', { moi: [[1.75, 12]], 0: [[1.75, 38]] }], ['Je double sans traîner', 'Je m’écarte bien et je tiens le volant, à cause de l’air qu’il déplace.', 'd', { moi: [[.5, 22], [-1.75, 32], [-1.75, 62], [1.75, 84]], 0: [[1.75, 56]] }, tr1]
      ]),
      buee: images('De la buée sur le pare-brise', [['L’air intérieur est humide', 'Il se colle au verre froid. Je ne vois plus.', 'v:brouAV'], ['Air chaud vers le pare-brise', 'Je tourne la commande de désembuage, ventilation à fond.', C.air], ['J’ajoute la climatisation', 'Même en hiver : elle sèche l’air, et la buée part bien plus vite.', C.air]]),
      essuie: images('Mes essuie-glaces laissent des traces', [['Le caoutchouc est usé', 'La nuit, sous la pluie, chaque trace brille dans les phares et me cache la route.', C.essuie(1)], ['Je change les balais', 'Environ une fois par an. C’est peu cher et ça se clipse à la main.', C.essuie(0)]])
    },
    astuce: ['Pour m’en souvenir', 'Pluie : 2 secondes d’écart ne suffisent plus, j’en compte au moins 3.'], pieges: [['L’erreur classique', 'Freiner ou tourner pendant l’aquaplanage. Quand les pneus retrouvent la route, la voiture part d’un coup sur le côté.']], source: source('articles R413-2, R416-6 et R416-7', 'guide')
  },
  brouillard: {
    titre: 'Rouler dans le brouillard', resume: 'Je ralentis, j’allume croisement et brouillard, et je garde mes distances. Si je vois à moins de 50 mètres : 50 km/h au plus.',
    films: {
      ralentir: film('Garder ses distances', { ...camp, w: 'brouillard', vis: 48, v: [['voiture', 'rouge', 1, 22]] }, [
        ['Deux feux rouges devant', 'J’ai envie de les suivre de près, pour ne pas me perdre.', 'p', { moi: [[1.75, 8]], 0: [[1.75, 24]] }], ['C’est le piège', 'S’il freine ou s’il quitte la route, je fais pareil. C’est comme ça que naissent les carambolages.', 'p', { moi: [[1.75, 14]], 0: [[1.75, 28]] }, dit({ 0: 'stop:Trop près' })], ['Je ralentis et je le laisse partir', 'Je suis la ligne du bord droit. Je roule assez doucement pour m’arrêter dans ce que je vois.', 'p', { moi: [[1.75, 20]], 0: [[1.75, 60]] }]
      ]),
      feux: film('Pas de pleins phares', { ...camp, w: 'brouillard', vis: 48 }, [
        ['J’allume les pleins phares', 'Je me dis que je verrai plus loin.', 'p', 6], ['Un mur blanc', 'La lumière rebondit sur les gouttes d’eau et revient dans mes yeux. Je vois **moins** bien.', 'p', undefined, { img: C.gouttes }], ['Croisement et brouillard', 'Ils éclairent bas, sous le brouillard. À l’arrière, le feu de brouillard me signale de loin.', 'p', 18, { img: 'v:brouAV' }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je vois à 50 mètres, je roule à 50.'], source: source('articles R413-4 et R416-7', 'vitesse')
  },
  neige: {
    titre: 'Neige, verglas et vent', resume: 'Tout en douceur : volant, frein, accélérateur. Les distances de freinage peuvent être multipliées par dix.',
    films: {
      demarrer: film('Démarrer sur la neige', { r: 'r', env: 'mont', w: 'neige', face: 0, dev: 0 }, [
        ['Les roues patinent', 'Si j’accélère fort, elles tournent sur place et creusent la neige.', 'd', 0, stop('Ça patine')], ['En seconde, tout doucement', 'La deuxième vitesse donne moins de force aux roues : elles accrochent mieux.', 'd', 24, va('En seconde')]
      ]),
      gestes: film('Des gestes doux', { r: 'r', env: 'mont', w: 'neige', face: 0, dev: 0, v: [['voiture', 'rouge', 1, 44]] }, [
        ['Je m’éloigne de celui de devant', 'Sur le verglas, je freine jusqu’à **10 fois** plus long que sur le sec.', 'd', { moi: [[1.75, 4]], 0: [[1.75, 66]] }, { sol: [[.2, 3.3, 7, 62, V, 'Beaucoup d’espace']] }], ['Je freine avec le moteur', 'Je lève le pied tôt et je rétrograde. Un coup de frein me ferait glisser.', 'p', { moi: [[1.75, 24]], 0: [[1.75, 84]] }], ['Je tourne le volant lentement', 'Un geste brusque, et les roues avant partent tout droit.', 'p', { moi: [[1.75, 40]] }]
      ]),
      ou: images('Où se cache le verglas', [['Sur les ponts', 'Le froid les prend par-dessus et par-dessous : ils gèlent avant la route.', gel], ['À l’ombre et tôt le matin', 'Un virage sous les arbres peut rester gelé quand le reste a fondu.', 'p:A4'], ['Une route qui brille', 'Si elle a l’air mouillée alors qu’il fait 0 °C, c’est peut-être de la glace.', gel]]),
      vent: film('Le vent de côté', { ...A, sg: [['A24', 16]], v: [['camion', 'gris', 1, 40]] }, [
        ['La manche à air est gonflée', 'Le vent souffle de côté. Une caravane ou un coffre de toit lui donne encore plus de prise.', 'p', { moi: [[1.75, 8]], 0: [[1.75, 46]] }], ['Je double un camion', 'Tant que je suis à côté, il me cache du vent.', 'd', { moi: [[.5, 22], [-1.75, 34], [-1.75, 58]], 0: [[1.75, 60]] }], ['Je sors de son abri', 'Le vent me pousse d’un coup. Je m’y attends et je tiens le volant à deux mains.', 'd', { moi: [[-1.75, 74], [-2.4, 82], [-1.75, 90]], 0: [[1.75, 72]] }, { trace: ['moi'], dit: { moi: 'stop:Coup de vent' } }]
      ]),
      givre: images('Du givre sur les vitres', [['Un petit trou ne suffit pas', 'Je dois voir partout : pare-brise, vitres avant et rétroviseurs.', C.givre(1)], ['Je gratte tout avant de partir', 'Avec une raclette ou un produit dégivrant. Jamais d’eau bouillante : le verre peut se fendre.', C.givre(0)]]),
      glisse: film('L’arrière glisse', mont, [
        ['L’arrière part sur le côté', 'Une plaque de verglas. Mon réflexe serait de freiner à fond : **surtout pas**.', 'c', [[1.75, 8], [2.3, 14]], stop('Ça glisse')], ['Je lâche l’accélérateur', 'Les roues retrouvent un peu d’adhérence en tournant librement.', 'c', [[2, 20]]], ['Je regarde où je veux aller', 'Et je tourne le volant dans cette direction, doucement. La voiture me suit.', 'c', [[1.6, 30], [1.75, 42]], { ...tr1, ...va('Vers ma route') }]
      ]),
      chaines: images('Rouler avec des chaînes', [
        ['Sur les roues qui font avancer', 'Souvent à l’avant. C’est écrit dans la notice de ma voiture.', chaine], ['50 km/h au maximum', 'C’est ce qu’indiquent les fabricants. Plus vite, elles peuvent casser et abîmer la voiture.', chaine], ['Plus de neige : je les enlève', 'Sur la route nue, elles s’usent et je freine mal.', C.coches(['Je les essaie une fois avant', 'Gants et lampe dans le coffre', 'Je les retire sur route nue'])]
      ]),
      engin: film('Derrière un engin de déneigement', { ...mont, v: [['camion', 'orange', 1, 24, { sel: 1, disque: 0 }]] }, [
        ['Il dégage la neige et jette du sel', 'Il roule lentement. J’ai envie de passer.', 'p', { moi: [[1.75, 6]], 0: [[1.75, 28]] }], ['Devant lui, rien n’est fait', 'Neige et verglas. Derrière lui, la route est propre : je suis à la **meilleure** place.', { p: [-9, 12, 6], v: [.5, 0, -34], f: 44 }, { moi: [[1.75, 14]], 0: [[1.75, 40]] }, { sol: [[-3.4, 3.4, 46, 64, R, 'Pas dégagé']] }], ['Le dépasser est interdit', 'Quand il travaille, gyrophare allumé : 135 €. Je reste loin derrière : le sel et la neige volent.', 'd', { moi: [[1.75, 22]], 0: [[1.75, 56]] }, stop('Je reste derrière')]
      ]),
      toit: images('De la neige sur le toit', [
        ['J’ai dégagé les vitres, ça suffit ?', 'Il reste une grosse couche au-dessus de ma tête.', toit(0)], ['Au premier freinage, elle glisse', 'Elle tombe d’un bloc sur mon pare-brise. Je ne vois plus rien.', toit(0)], ['Ou elle s’envole', 'Sur la voiture qui me suit. Je l’enlève donc aussi, avant de partir.', toit(1)]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je conduis comme si j’avais un verre plein posé sur le tableau de bord.'], source: source('articles R413-17 et R316-3', 'guide')
  },
  /* ---- Autoroute ---- */
  inserer: {
    titre: 'Entrer sur l’autoroute', resume: 'La voie d’accélération sert à atteindre la vitesse des autres. Ceux qui sont déjà sur l’autoroute passent d’abord.',
    films: {
      moi: film('Je m’insère', { ...A, ins: 1, el: 0, v: [['camion', 'gris', 1, 40], ['voiture', 'rouge', 1, -14]] }, [
        ['Je suis sur une voie à part', 'Elle s’appelle voie d’accélération. Les pointillés larges me séparent de l’autoroute.', 'd', { moi: [[5.25, 10]], 0: [[1.75, 50]], 1: [[1.75, 4]] }],
        ['J’accélère franchement', 'Si j’arrive à 60 au milieu de gens à 110, c’est moi le danger.', 'p', { moi: [[5.25, 28]], 0: [[1.75, 66]], 1: [[1.75, 34]] }],
        ['Je regarde, et je choisis mon trou', 'Rétroviseur, clignotant, coup d’œil sur le côté. La rouge est trop près : elle passe.', 'd', { moi: [[5.25, 48]], 0: [[1.75, 90]], 1: [[1.75, 62]] }, dit({ 1: 'va:1', moi: 'stop:J’attends' })],
        ['J’entre derrière elle', 'À la même vitesse qu’elle, sans la faire freiner ni celui de derrière.', 'd', { moi: [[4.6, 62], [2.2, 76], [1.75, 84]], 0: [[1.75, 130]], 1: [[1.75, 110]] }, { trace: ['moi'], dit: { 1: 'va:1', moi: 'va:2' } }]
      ]),
      autre: film('Quelqu’un veut entrer', { ...A, ins: 1, v: [['voiture', 'rouge', 'I', 26, { cl: 'G' }]] }, [
        ['Une voiture à ma droite', 'Son clignotant me dit qu’elle veut entrer.', 'p', { moi: [[1.75, 8]], 0: [[5.25, 32]] }],
        ['J’ai la priorité', 'Mais nous arrivons ensemble au même endroit.', 'd', { moi: [[1.75, 18]], 0: [[5.25, 42]] }, dit({ moi: 'Priorité', 0: 'Doit céder' })],
        ['Je l’aide', 'La voie de gauche est libre : je regarde derrière, je mets le clignotant et je lui laisse la place.', 'd', { moi: [[1, 30], [-1.75, 44], [-1.75, 60]], 0: [[4.6, 56], [1.75, 72], [1.75, 80]] }, { trace: ['moi'], ms: { moi: 3400, 0: 4200 } }]
      ]),
      bout: film('Personne ne me laisse entrer', { ...A, ins: 1, el: 0, v: [['camion', 'gris', 1, 6], ['voiture', 'rouge', 1, -8], ['voiture', 'noir', 1, -20], ['voiture', 'blanc', 1, -58]] }, [
        ['La file est serrée', 'Mon clignotant prévient. Il ne me donne **pas** la priorité.', 'd', { moi: [[5.25, 20]], 0: [[1.75, 34]], 1: [[1.75, 20]], 2: [[1.75, 6]], 3: [[1.75, -36]] }], ['J’arrive au bout de la voie', 'Je ne force pas, et je ne continue pas sur la bande d’arrêt d’urgence. Je ralentis, et je m’arrête s’il le faut.', 'd', { moi: [[5.25, 44]], 0: [[1.75, 84]], 1: [[1.75, 70]], 2: [[1.75, 56]], 3: [[1.75, 0]] }, stop('J’attends')], ['Un espace se présente', 'Je regarde derrière, longtemps, puis j’accélère franchement.', 'd', { moi: [[4.4, 54], [2, 68], [1.75, 80]], 0: [[1.75, 140]], 1: [[1.75, 126]], 2: [[1.75, 112]], 3: [[1.75, 34]] }, { trace: ['moi'], dit: { moi: 'va:J’y vais' } }], ['C’est rare, heureusement', 'Le plus souvent, en prenant de la vitesse et en regardant tôt, je trouve une place avant la fin.', 'd']
      ])
    },
    astuce: ['Pour m’en souvenir', 'J’accélère **d’abord**, je m’insère ensuite.'], pieges: [['L’erreur classique', 'S’arrêter au bout de la voie. Repartir de zéro au milieu de voitures à 130 est très dangereux.']], source: source('article R421-3')
  },
  sortir: {
    titre: 'Sortir de l’autoroute', resume: 'Je me place à droite bien avant, je mets le clignotant, et je freine seulement sur la voie de sortie.',
    films: {
      bien: film('Bien sortir', { ...A, sortie: 40, sg: [['D_SORTIE', 58, { l: 5.4, h: 4, lat: 10.4 }]] }, [
        ['Je suis déjà à droite', 'Les panneaux annoncent la sortie longtemps avant.', 'p', 8], ['Clignotant, sans ralentir', 'Tant que je suis sur l’autoroute, je garde ma vitesse. Sinon, on me rentre dedans.', 'd', [[1.75, 30], [3.2, 42], [5.25, 56]], tr1], ['Je freine sur la voie de sortie', 'C’est à cela qu’elle sert.', 'd', 76, va('Je freine')]
      ]),
      rate: film('J’ai raté ma sortie', { ...A, sortie: 20, v: [['voiture', 'rouge', 1, -34]] }, [
        ['Je m’en rends compte trop tard', 'La sortie est déjà à ma droite.', 'd', { moi: [[1.75, 50]], 0: [[1.75, 14]] }], ['Je ne freine pas, je ne recule pas', 'Derrière, on arrive à 130, soit 36 mètres par seconde. Demi-tour et marche arrière sont interdits : au moins 135 € et 4 points.', 'd', { moi: [[1.75, 66]], 0: [[1.75, 34]] }, stop('Surtout pas')], ['Je prends la sortie suivante', 'Le GPS recalcule tout seul, je n’y touche pas. Je perds quelques minutes. C’est tout.', 'd', { moi: [[1.75, 100]], 0: [[1.75, 66]] }, va('Je continue')]
      ]),
      vitesse: film('L’illusion de lenteur', { ...A, sortie: 30, sg: [['B14_70', 80, { lat: 9.4 }]] }, [
        ['Des heures à 130', 'Mes yeux se sont habitués. À 90, j’ai l’impression d’être presque à l’arrêt.', 'p', 12], ['Le virage arrive vite', 'Beaucoup de voitures sortent de la route ici.', 'd', [[1.75, 24], [3.4, 36], [5.25, 50]]], ['Je regarde le compteur', 'Pas mes sensations : lui ne se trompe pas.', 'p', [[5.25, 66]], { img: 'f:regul' }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Clignotant, je sors, **puis** je freine. Dans cet ordre.'], sanction: 'Demi-tour ou marche arrière sur autoroute : au moins 135 € et 4 points.', source: source('articles R421-5 et R421-6', 'points')
  },
  autoroute: {
    titre: 'Rouler sur l’autoroute', resume: 'Je roule à droite, je double à gauche, je reviens à droite. Et je regarde très loin devant.',
    films: {
      droite: film('Revenir à droite', { ...A, el: 2, v: [['voiture', 'rouge', 2, -40]] }, [
        ['Je suis au milieu, seul', 'La voie de droite est vide.', 'd', { moi: [[-1.75, 10]], 0: [[-1.75, -20]] }], ['Je bloque les autres', 'Pour me doubler, la rouge doit aller tout à gauche, puis revenir.', 'd', { moi: [[-1.75, 24]], 0: [[-1.75, 4]] }, stop('Je gêne')], ['Je me rabats', 'Rétroviseur, clignotant, angle mort. La voie de droite n’est pas réservée aux camions.', 'd', { moi: [[-1, 34], [1.75, 48], [1.75, 58]], 0: [[-1.75, 60]] }, tr1]
      ]),
      bouchon: film('Un bouchon arrive', { ...A, v: [['voiture', 'rouge', 1, 74, { stop: 1 }], ['voiture', 'gris', 2, 70, { stop: 1 }], ['voiture', 'blanc', 1, 81, { stop: 1 }], ['voiture', 'noir', 1, -40]] }, [
        ['Des feux rouges partout devant', 'La file s’arrête d’un coup.', 'p', { moi: [[1.75, 10]], 3: [[1.75, -30]] }], ['J’allume mes feux de détresse', 'Je suis le dernier de la file : c’est moi que le suivant va voir en premier.', 'd', { moi: [[1.75, 38]], 3: [[1.75, -4]] }, dit({ moi: 'Détresse' })], ['Je garde un œil derrière', 'Je laisse de la place devant moi, pour pouvoir m’écarter. Je les éteins quand quelqu’un s’est arrêté derrière.', 'd', { moi: [[1.75, 58]], 3: [[1.75, 51]] }, dit({ 3: 'Il m’a vu' })]
      ]),
      contresens: film('Une voiture à contresens', { ...A, el: 2, v: [['voiture', 'rouge', 3, 130, { rot: 180, phares: 1 }]] }, [
        ['La radio ou un panneau m’alerte', 'Quelqu’un roule en face, sur **mes** voies.', 'd', { moi: [[-1.75, 8]], 0: [[-5.25, 118]] }], ['Il est souvent à ma gauche', 'Il croit être sur une route normale, à droite dans son sens. Pour moi, c’est la voie de gauche.', 'd', { moi: [[-1.75, 20]], 0: [[-5.25, 90]] }, dit({ 0: 'stop:Contresens' })], ['Je serre à droite et je ralentis', 'Je ne double plus. Je m’arrête sur la prochaine aire, et j’appelle le 112 si je l’ai vu.', 'd', { moi: [[0, 32], [1.75, 42], [1.75, 50]], 0: [[-5.25, 64]] }, tr1]
      ]),
      flux: film('Le péage sans barrière', { ...A, portique: 60 }, [
        ['Un grand portique au-dessus de la route', 'Il n’y a plus de barrière ni de guichet : on dit « flux libre ».', 'p', 10], ['Il lit ma plaque', 'Je passe sans ralentir ni m’arrêter.', 'd', 50], ['Je paie dans les 72 heures', 'Sur le site de l’autoroute ou chez un point de paiement. Avec un badge, c’est automatique.', 'd', 90, dit({ moi: '72 h pour payer' })]
      ]),
      radio: film('107.7 FM', A, [
        ['Une seule fréquence, partout', '107.7 sur toutes les autoroutes de France.', 'p', 10], ['Elle me prévient avant', 'Bouchon, accident, objet sur la route, contresens : je ralentis avant de voir le danger.', 'd', 40]
      ]),
      croix: film('Une croix rouge au-dessus de ma voie', { ...A, portique: 40, voies: ['X', 'V', 'V'], nl: 2 }, [
        ['Des signaux au-dessus des voies', 'Une flèche verte : voie ouverte. Une croix rouge : voie **fermée**.', 'p', 8], ['La croix est sur ma voie', 'Plus loin, il y a un accident, un chantier ou une voiture arrêtée.', 'p', 16], ['Je change de voie', 'Rétroviseur, clignotant, angle mort. Je ne m’arrête pas sous la croix et je ne continue pas dessous.', 'd', [[1.2, 22], [-1.75, 34], [-1.75, 58]], tr1]
      ]),
      aire: images('Repartir d’une aire de repos', [
        ['Je suis arrivé fatigué', 'Je me suis garé n’importe comment. Au moment de repartir, je ne sais plus par où je suis entré.', aireRepos(0)], ['La voie d’entrée est un piège', 'Si je la reprends, j’arrive sur l’autoroute **à l’envers**, face aux voitures.', aireRepos(0)], ['Je suis les flèches', 'Au sol et sur les panneaux, jusqu’à la voie d’accélération. Un panneau sens interdit : je m’arrête et je fais demi-tour sur l’aire.', aireRepos(1)]
      ])
    },
    astuce: ['Pour m’en souvenir', 'La droite pour rouler, la gauche pour doubler.'], source: source('articles R412-23, R412-25, R416-18 et R421-9', 'guide')
  },
  panne: {
    titre: 'En panne sur l’autoroute', resume: 'Je sors les gens par la droite, tout le monde passe derrière la glissière, et seulement après j’appelle.',
    films: {
      faire: film('Dans l’ordre', { ...A, bauD: -30, sansmoi: 1, v: [['voiture', 'bleu', 1, 0, { cl: 'W' }]], o: [['pieton', 'orange', 6.7, -33, 0, { arret: 1, gilet: 0xd9f03a, n: 4 }]] }, [
        ['Feux de détresse', 'Je me range sur la bande d’arrêt d’urgence, le plus à droite possible.', cote, { 0: [[1.75, 8], [3.6, 20], [5.1, 30], [5.2, 34]] }, { de: { o0: [40, 20] } }],
        ['Gilet avant de sortir', 'Il est à portée de main, pas dans le coffre. Je l’enfile assis.', cote, { o0: [[6.7, -33]] }, { img: 'f:gilet-plie', ms: { o0: 1 } }],
        ['Tout le monde sort à droite', 'Jamais du côté des voitures. Même le conducteur, s’il peut passer.', cote, { o0: [[7.3, -34], [8.3, -31], [8.9, -28]] }, { dit: { o0: 'Côté droit' } }],
        ['Derrière la glissière, puis j’appelle', 'La borne orange la plus proche, ou le 112. Je marche derrière la glissière, jamais sur la bande.', cote, undefined, { img: borneSOS }]
      ]),
      triangle: film('Et le triangle ?', { ...A, sansmoi: 1, v: [['voiture', 'jaune', 0, 40, { cl: 'W' }], ['voiture', 'rouge', 1, -40]] }, [
        ['Sur une route : 30 mètres derrière', 'Au moins, et plus loin après un virage ou une côte.', 'd', undefined, { img: C.triangle }], ['Sur autoroute : non', 'Marcher au bord des voies à 130 est plus dangereux que la panne elle-même.', haut, { 1: [[1.75, 60]] }, { sol: [[3.7, 6.2, 4, 36, R, 'Je n’y marche pas']] }]
      ]),
      bande: film('La bande d’arrêt d’urgence', { ...A, v: [['voiture', 'rouge', 1, 24, { stop: 1 }], ['voiture', 'gris', 1, 31, { stop: 1 }], ['ambulance', 'blanc', 0, -50]] }, [
        ['Tout est bloqué', 'La bande de droite est vide. C’est tentant.', 'p', { moi: [[1.75, 14]] }], ['Elle est pour les secours', 'Une ambulance arrive derrière. Si je suis dessus, elle ne passe pas.', 'd', { 2: [[5, 60]] }, { sol: [[3.7, 6.2, 0, 50, V, 'Secours']], ms: { 2: 3800 } }], ['Je reste dans ma voie', 'Y rouler sans raison grave coûte 135 € et 3 points.', 'd', undefined, va('Je reste')]
      ]),
      corridor: film('Je croise une panne', { ...A, v: [['police', 'blanc', 0, 52, { cl: 'W' }], ['voiture', 'jaune', 0, 61, { cl: 'W' }]] }, [
        ['Des lumières sur la droite', 'Quelqu’un est arrêté, ou des agents travaillent.', 'p', 10], ['Je ralentis et je regarde à gauche', 'Clignotant, rétroviseur, angle mort.', 'd', 20, dit({ moi: 'Je ralentis' })], ['Je laisse une voie vide', 'C’est le **corridor de sécurité** : personne ne passe au ras de ceux qui sont à pied.', 'd', [[1, 24], [-1.75, 34], [-1.75, 47]], { trace: ['moi'], sol: [[.2, 3.3, 42, 70, V, 'Voie libre']] }], ['Si je ne peux pas changer de voie', 'Je ralentis fort et je m’écarte le plus possible dans ma voie.', 'd', [[-1.75, 84]]]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Gilet, droite, glissière, borne.'], sanction: 'Ne pas respecter le corridor de sécurité : 135 €.', source: ['Code de la route, articles R412-8, R412-11-1, R416-19 et R421-7', 'Sociétés d’autoroutes, que faire en cas de panne', 'https://www.autoroutes.fr/fr/que-faire-en-cas-de-panne.htm']
  },
  /* ---- Lieux à part ---- */
  niveau: {
    titre: 'Le passage à niveau', resume: 'Le feu rouge clignote : je m’arrête, tout de suite. Et je ne m’engage jamais si je risque de rester sur les rails.',
    films: {
      rouge: film('Le feu rouge clignote', rail({ f: 1, b: .35 }), [
        ['Une route coupée par des rails', 'Un train ne peut pas freiner pour moi : il lui faut souvent 800 mètres ou plus.', 'p', 6], ['Le feu rouge clignote', 'La sonnerie retentit, les barrières descendent. Le train peut être là en moins de 30 secondes.', 'p', 11], ['Je m’arrête avant la barrière', 'Même si elle est encore ouverte. Passer au rouge coûte 135 € et 4 points, et peut me tuer.', 'd', 15.5, stop('Je m’arrête')]
      ]),
      apres: film('Le train est passé', rail({ f: 1, b: .6 }), [
        ['Les barrières bougent', 'J’ai envie de démarrer.', 'p', 15.5], ['Un deuxième train peut arriver', 'Dans l’autre sens. Tant que le feu clignote, je reste.', 'd', undefined, stop('J’attends')], ['Deux conditions pour repartir', 'Barrières **entièrement** levées **et** feu éteint.', 'd', undefined, { img: C.pn }]
      ]),
      bouchon: film('Ça bouche de l’autre côté', { ...rail(), v: [['voiture', 'rouge', 1, 28.6, { stop: 1 }], ['voiture', 'gris', 1, 34.4, { stop: 1 }]] }, [
        ['Le feu est éteint', 'Je pourrais avancer. Mais la file est arrêtée juste après les rails.', 'p', 10], ['Je n’ai pas la place', 'Si j’avance, je m’arrête **sur les rails**.', 'd', 13, { sol: [[-3.4, 3.4, 21.8, 26.2, R, 'Danger']], ...stop('Je reste ici') }], ['J’attends que la file avance', 'Il me faut toute la longueur de ma voiture de l’autre côté.', 'd', { 0: [[1.75, 48]], 1: [[1.75, 56]] }], ['Je passe d’un seul coup', 'Sans m’arrêter et sans changer de vitesse sur les rails.', 'd', { moi: [[1.75, 34]] }, tr1]
      ]),
      bloque: film('Bloqué sur les rails', { ...camp, rail: { d: 14, b: 1, f: 1 } }, [
        ['Les barrières se ferment sur moi', 'Je suis coincé entre les deux.', haut, { moi: [[1.75, 14]] }, { ...stop('Bloqué'), ms: { moi: 2600 } }], ['Je force la barrière', 'Elle est **faite pour casser**. J’avance, je la pousse avec la voiture.', haut, { moi: [[1.75, 26]] }, va('Je sors')], ['Si la voiture ne démarre pas', 'Tout le monde sort et s’éloigne. J’appelle avec le téléphone placé au passage à niveau, ou le 112.', haut, undefined, { img: C.tel112 }]
      ]),
      train: images('Un train ne freine pas comme moi', [
        ['À 90, je m’arrête en 70 mètres', 'Mes pneus accrochent bien la route.', freinTrain], ['Lui, en 800 mètres', 'Acier sur acier, et des centaines de tonnes. Plus de **dix fois** plus long.', freinTrain], ['Quand il me voit, c’est trop tard', 'Le conducteur ne peut ni s’arrêter, ni tourner. C’est à moi seul de ne pas être sur les rails.', 'p:A7']
      ])
    },
    astuce: ['Pour m’en souvenir', 'Un train gagne toujours.'], sanction: 'Ne pas s’arrêter au feu clignotant ou à la barrière : 135 € et 4 points.', source: source('article R422-3', 'guide')
  },
  clignotant: {
    titre: 'Le feu rouge qui clignote', resume: 'Rouge qui clignote : arrêt absolu, comme au rouge fixe. Un train, un tramway, un pont mobile ou un avion va passer.',
    films: {
      train: film('Devant les rails', rail({ f: 1, b: .35 }), [
        ['Un seul feu, rouge, qui clignote', 'Il n’y a ni vert ni orange. Éteint, je peux passer avec prudence.', 'p', 8], ['Il s’allume : je m’arrête', 'Je n’essaie pas de passer avant la barrière.', 'd', 15.5, stop('Je m’arrête')], ['Il s’éteint : je repars', 'Après avoir vérifié que la voie est libre des deux côtés.', 'd', undefined, { img: C.pn }]
      ]),
      comparer: images('Ne pas confondre', [['Rouge qui clignote', 'Je m’arrête. Un train, un tramway ou un pont mobile.', C.feu(C.R, 1)], ['Orange qui clignote', 'Je passe, avec prudence, en respectant les priorités.', C.feu(C.O, 1)]])
    },
    astuce: ['Pour m’en souvenir', 'Rouge reste rouge, même quand il clignote.'], source: source('articles R412-30 et R422-3', 'guide')
  },
  tunnel: {
    titre: 'Rouler dans un tunnel', resume: 'Feux de croisement, lunettes de soleil enlevées, distance. En cas de feu : je coupe tout, je laisse la clé et je pars à pied.',
    films: {
      entrer: film('J’entre dans le tunnel', { ...camp, tun: 36, axe: 'c', sg: [['C111', 14]] }, [
        ['Un trou noir devant moi', 'Je passe d’un coup du soleil à l’ombre. Mes yeux mettent quelques secondes à s’habituer.', 'p', 8], ['Feux de croisement', 'Obligatoires, même si le tunnel est éclairé. J’enlève mes lunettes de soleil.', 'p', 24, { img: 'v:croisement' }], ['Pas de demi-tour, pas d’arrêt', 'Ni de marche arrière. Je garde ma distance et j’écoute la radio du tunnel.', 'p', 50]
      ]),
      feu: film('Un incendie dans le tunnel', { ...camp, tun: 6, axe: 'c', v: [['voiture', 'rouge', 1, 34, { stop: 1, cl: 'W' }]] }, [
        ['La file s’arrête, il y a de la fumée', 'Je m’arrête loin de la voiture de devant, à droite, feux de détresse allumés.', 'p', 16], ['Je coupe le moteur, je laisse la clé', 'Les pompiers pourront ainsi déplacer ma voiture.', 'p', undefined, { img: C.cle }], ['Je pars à pied, tout de suite', 'Je suis les panneaux verts jusqu’à l’issue de secours. **La fumée tue plus vite que le feu.** Je ne reviens rien chercher.', 'p', undefined, { img: issue }]
      ]),
      bouchon: film('Un bouchon dans le tunnel', { ...camp, tun: 6, axe: 'c', v: [['voiture', 'rouge', 1, 42, { stop: 1 }], ['voiture', 'gris', 1, 49, { stop: 1 }]] }, [
        ['La file est arrêtée', 'J’allume mes feux de détresse en arrivant : celui de derrière me voit de loin.', 'p', 18], ['Je garde de la place devant', 'Au moins 5 mètres, même à l’arrêt. Je pourrai m’écarter, et les secours passeront.', { p: [-1.2, 4.2, 7], v: [1.4, .6, -12], f: 50 }, 29, { sol: [[.3, 3.2, 32, 39, V, 'Libre']] }], ['Moteur coupé, radio allumée', 'Si ça dure, je coupe. J’écoute les consignes. Un feu se propage moins entre des voitures espacées.', 'p', undefined, { img: C.coches(['Distance gardée', 'Moteur coupé si ça dure', 'Radio du tunnel']) }]
      ]),
      panne: images('En panne dans un tunnel', [
        ['La voiture faiblit', 'Si elle roule encore, j’essaie de **sortir** du tunnel, feux de détresse allumés.', 'v:detresse'], ['Sinon, un garage de sécurité', 'Un renfoncement à droite, signalé. Je m’y range et je coupe le moteur.', 'p:C8'], ['J’appelle avec la borne', 'Elle dit toute seule où je suis. Le téléphone, lui, capte parfois mal sous la montagne.', { nom: 'Une borne d’appel dans le tunnel', svg: borneSOS.svg.replace(/<path d="M40 100h50.*$/, '') + '</svg>' }]
      ]),
      jour: images('Mes feux de jour ne suffisent pas', [
        ['Ils éclairent peu', 'Ils servent à être vu de face, en plein jour.', 'v:position'], ['Derrière, souvent rien', 'Dans un tunnel sombre, celui qui me suit ne voit pas ma voiture.', { nom: 'Des feux arrière éteints', svg: stopHS(1).svg.replace(/<g class="det-clig">.*?<\/g>/g, '').replaceAll(C.R, '#6f1c20') }], ['Je vérifie le voyant vert', 'Feux de croisement allumés. L’allumage automatique marche souvent, mais il peut réagir en retard.', 'v:croisement']
      ]),
      sortie: film('Sortir du tunnel par grand vent', { r: 'r', env: 'mont', face: 0, dev: 0, sg: [['C112', 14], ['A24', 26]] }, [
        ['Je quitte le tunnel', 'Dedans, tout était calme : pas de vent, pas de pluie, peu de lumière.', 'p', 3], ['Dehors, tout change d’un coup', 'La lumière m’éblouit, et le vent pousse la voiture de côté.', 'c', [[1.75, 14], [2.5, 22], [1.75, 30]], { ...tr1, ...stop('Coup de vent') }], ['Je m’y attends', 'Deux mains sur le volant, je ralentis avant la sortie. La route peut aussi être mouillée ou gelée.', 'p', 44]
      ])
    },
    astuce: ['Pour m’en souvenir', 'La voiture se remplace. Je la laisse.'], panneaux: [['C111', 'Le début du tunnel.'], ['C112', 'La fin du tunnel.']], source: source('articles R412-12, R416-6 et R421-7 ; instruction interministérielle, 5e partie')
  },
  animaux: {
    titre: 'Des animaux sur la route', resume: 'Je freine, je ne donne pas de coup de volant. S’il y en a un, il y en a d’autres.',
    films: {
      chevreuil: film('Un chevreuil traverse', { ...camp, bois: 1, sg: [['A15b', 12]], o: [['animal', '', 6.4, -44, 90, { t: 'chevreuil' }], ['animal', '', 9.5, -48, 100, { t: 'chevreuil' }]] }, [
        ['Le panneau m’avait prévenu', 'Surtout au lever et au coucher du soleil.', 'p', 8], ['Il surgit du bois', 'Je freine fort, le volant **droit**.', 'p', { moi: [[1.75, 24]], o0: [[.6, -44]] }], ['Je n’essaie pas de l’éviter', 'Un coup de volant peut m’envoyer contre un arbre ou sur quelqu’un en face. C’est bien plus grave.', 'd', { o0: [[-3.4, -44]] }, stop('Je freine droit')], ['Un deuxième arrive', 'Ils se déplacent en groupe. J’attends avant de repartir.', 'd', { o0: [[-9, -43]], o1: [[1.2, -47]] }]
      ]),
      vaches: film('Un troupeau sur la route', { ...camp, o: [['animal', '', .8, -34, 80, { t: 'vache' }], ['animal', '', -2.4, -36, 100, { t: 'vache' }], ['animal', '', 3.4, -37, 60, { t: 'vache' }], ['pieton', 'bleu', 3.6, -31, 90]] }, [
        ['La route est prise', 'Quelqu’un conduit les bêtes.', 'p', 8], ['Je m’arrête loin', 'Sans klaxonner : une vache qui a peur peut foncer sur ma voiture.', 'd', 18, stop('J’attends')], ['Je suis ses gestes', 'La personne me dit quand passer. Je repars au pas.', 'd', { o0: [[-6, -35], [-9, -35]], o1: [[-8, -38], [-11, -38]], o2: [[-5, -37], [-8, -40]] }]
      ]),
      cheval: film('Un cavalier', { ...camp, v: [['animal', '', 1, 34, { t: 'cheval', lat: 2.6 }]] }, [
        ['Un cheval au bord de la route', 'Il a peur du bruit et de ce qui arrive vite derrière lui.', 'p', { moi: [[1.75, 8]], 0: [[2.6, 36]] }], ['Je ralentis fort, sans klaxon', 'J’attends que la voie d’en face soit libre.', 'd', { moi: [[1.75, 22]], 0: [[2.6, 40]] }], ['Je passe large et lentement', 'Au moins 1,50 mètre, puis je repars en douceur, sans accélérer fort.', 'd', { moi: [[-.6, 30], [-1.6, 38], [-1.6, 52], [.8, 62], [1.75, 68]], 0: [[2.6, 47]] }, { ...tr1, ms: { moi: 5200, 0: 5200 } }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je freine fort, je tiens droit.'], source: source('articles R412-6 et R414-4', 'guide')
  },
  virage: {
    titre: 'Prendre un virage', resume: 'Je freine avant, en ligne droite. Dans le virage, je regarde la sortie et je garde une allure régulière.',
    films: {
      freiner: film('Freiner avant', { ...camp, vir: [55, 40], axe: 'c', sg: [['A1a', 10]] }, [
        ['Le panneau annonce un virage à droite', 'Je suis encore en ligne droite.', 'p', 8], ['Je freine maintenant', 'Mes roues sont droites : toute l’adhérence sert à freiner.', 'd', 34, dit({ moi: 'Je freine ici' })], ['Dans le virage, je ne freine plus', 'Les pneus servent à tourner. Si je leur demande les deux, la voiture glisse.', 'd', 62, dit({ moi: 'Allure stable' })], ['Je ressors en accélérant doucement', 'Quand je vois de nouveau loin.', 'd', 84]
      ]),
      regard: film('Où regarder', { ...camp, vir: [55, 30], axe: 'c', sg: [['A1a', 10]] }, [
        ['Je regarde juste devant le capot', 'Je découvre le virage trop tard et je corrige sans arrêt.', 'p', 22], ['Je cherche la sortie des yeux', 'La voiture va où je regarde. Mes mains suivent toutes seules.', ['pov', 24], 44], ['Le regard avance avec moi', 'Toujours le plus loin possible sur la route.', ['pov', 18], 66]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Freiner, tourner, accélérer. Jamais deux en même temps.'], source: source('article R413-17', 'guide')
  }
};
