// Accident et premiers secours. R416-19, R231-1 ; code pénal, article 223-6 ; recommandations de la sécurité civile (PSC).
import { source } from '../sources.js';
import { film, images } from '../signes.js';
import { svg, t, tr, re, ro, pl, C } from '../dessins.js';
const accident = { r: 'r', env: 'camp', face: 0, dev: 0, v: [['voiture', 'rouge', 1, 44, { rot: 55, cl: 'W' }], ['moto', 'noir', -1, 39, { rot: 70, couche: 1 }]], o: [['pieton', 'orange', 4.6, -40, 180, { arret: 1 }]] };
const pres = { p: [-5, 7, -2], v: [1.2, .4, -20], f: 46 }, dit = (o, plus) => ({ dit: o, ...plus }), stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } }), n = (nom, s) => ({ nom, svg: s }), g = (x, y, k, c, cl = '') => `<g transform="translate(${x} ${y}) scale(${k})"${cl && ` class="${cl}"`}>${c}</g>`;
const PAS = k => C.frise([['Protéger'], ['Alerter'], ['Secourir']], k);
const sol = tr('M16 150h288', C.G, 4), corps = (x, y, c = C.B) => ro(x, y, 14, '#e9b48e') + pl(`M${x + 18} ${y - 12}h66l70 8v14l-70 4h-66z`, c);
const numeros = k => n('Les numéros d’urgence', svg(340, 176, [['112', 'Partout en Europe', C.R], ['15', 'SAMU : un malade, un blessé grave', C.B], ['17', 'Police ou gendarmerie', C.B], ['18', 'Pompiers', C.B], ['114', 'Par SMS, si je ne peux pas parler', C.V]].map(([a, b, c], i) => `<g opacity="${k == null || k === i ? 1 : .3}">${re(10, 6 + i * 34, 62, 28, c, 6)}${t(41, 27 + i * 34, a, { s: 18, f: '#fff' })}${t(84, 27 + i * 34, b, { s: 15, a: 'start' })}</g>`).join('')));
const appuyer = n('J’appuie fort sur la plaie', svg(346, 176, sol + pl('M20 128l150-30c14-3 24 0 40 2l80 8c14 2 14 26 0 28l-80 6-190 6z', '#e9b48e') + re(140, 96, 54, 14, '#fff', 4, `stroke="${C.N}" stroke-width="3"`) + ro(167, 122, 0) + `<g class="det-bat">${pl('M146 42h42l8 40c1 8-6 12-12 12h-34c-8 0-13-5-12-12z', '#d79a72')}${tr('M154 84v10M167 86v9M180 84v10', '#b87a52', 3)}</g>` + tr('M224 52v32M214 74l10 11 10-11', C.R, 5) + t(290, 52, 'Fort,', { s: 16 }) + t(290, 72, 'sans relâcher', { s: 14, w: 600 })));
const garrot = n('Le garrot se place entre la plaie et le cœur', svg(320, 176, pl('M10 60h70l200 24c14 2 14 26 0 28L80 124H10z', '#e9b48e') + ro(206, 98, 11, C.R) + re(116, 58, 20, 78, C.N, 4) + tr('M126 46v-22M104 24h44', C.N, 7) + t(214, 134, 'Plaie', { s: 15, f: C.R }) + t(48, 98, 'Cœur', { s: 15 }) + tr('M136 150h66M136 144v12M202 144v12', C.N, 3) + t(170, 172, '5 à 7 cm', { s: 15 })));
const heure = n('Je note l’heure et je ne desserre pas', svg(320, 170, C.coche(40, 40) + t(68, 46, 'Je note l’heure : 14 h 35', { s: 18, a: 'start' }) + C.coche(40, 88) + t(68, 94, 'Je le laisse visible', { s: 18, a: 'start' }) + C.croix(40, 136) + t(68, 142, 'Je ne le desserre pas', { s: 18, a: 'start' })));
const respire = n('Je regarde, j’écoute, je sens pendant 10 secondes', svg(320, 176, sol + corps(70, 132) + ro(92, 96, 14, '#e9b48e') + tr('M110 92c40-20 62-14 74 6l14 44', C.V, 22) + `<g class="det-souffle">${tr('M70 112c-6-8 6-12 0-20M58 114c-6-8 6-12 0-20', C.B, 3)}</g>` + t(250, 40, '10 secondes', { s: 19 }) + t(250, 62, 'au plus', { s: 15, w: 600 })));
const masser = (titre, bas, extra = '') => n(titre, svg(320, 176, sol + corps(66, 132) + `<g class="det-bat">${ro(158, 26, 14, '#e9b48e') + tr('M158 46l4 32', C.V, 26) + tr('M150 60L124 108M164 62L124 108', C.V, 10) + re(114, 104, 22, 10, '#e9b48e', 4)}</g>` + tr('M168 82l30 26-14 38', C.N, 20) + t(262, 62, bas[0], { s: 20 }) + t(262, 86, bas[1], { s: 14, w: 600 }) + extra));
const dae = n('Le défibrillateur parle et me guide', svg(320, 170, re(36, 26, 128, 110, C.V, 12) + pl('M100 116L66 82c-16-18 8-42 34-18 26-24 50 0 34 18z', '#fff') + pl('M104 62l-14 24h12l-5 18 18-24h-12l6-18z', C.V) + re(196, 36, 104, 70, '#eef1f4', 12) + t(248, 66, '« Collez les', { s: 14 }) + t(248, 86, 'électrodes »', { s: 14 }) + pl('M200 92l-22 14 26-2z', '#eef1f4') + t(230, 140, 'Il parle, je suis', { s: 15 })));
const casque = n('Le casque reste sur la tête', svg(320, 170, tr('M16 142h288', C.G, 4) + pl('M54 124c-16-34 10-66 46-62 28 2 42 26 38 54l-6 12H70z', C.R) + pl('M112 82h28c4 12 2 22-2 30h-26z', '#dce8f5', `stroke="${C.N}" stroke-width="4"`) + pl('M140 112h64l80 8v18h-144z', C.N) + C.coche(248, 52, 1.6) + t(206, 88, 'Je le laisse', { s: 17, a: 'start' })));
const couvrir = n('Je la couvre et je lui parle', svg(320, 170, sol + corps(66, 128) + pl('M88 104h118c20 0 36 14 36 34v8H84z', C.J, `stroke="${C.N}" stroke-width="3"`) + re(120, 24, 176, 40, '#eef1f4', 12) + pl('M130 60l-20 22 34-20z', '#eef1f4') + t(208, 50, '« Les secours arrivent »', { s: 14 })));
const fig = (nom, c, h = 176) => n(nom, svg(320, h, c)), camp = { r: 'r', env: 'camp', face: 0, dev: 0 };
const appel = k => fig(k ? 'Je raccroche quand on me le dit' : 'Je reste en ligne', `<g transform="translate(24 22)">${re(0, 0, 70, 128, C.N, 11) + re(7, 13, 56, 96, '#fff', 3) + t(35, 60, '112', { s: 24, f: C.R }) + ro(35, 88, 12, k ? C.R : C.V)}</g>` + re(120, 24, 184, 62, '#eef1f4', 14) + pl('M126 74l-24 18 40-8z', '#eef1f4') + t(212, 50, k ? '« C’est bon,' : '« Est-ce qu’elle', { s: 16 }) + t(212, 72, k ? 'raccrochez »' : 'respire ? »', { s: 16 }) + g(136, 124, .9, k ? C.coche(0, 0) : C.croix(0, 0)) + t(158, 130, k ? 'Là, je raccroche' : 'Pas encore', { s: 16, a: 'start' }));
const lieu = k => fig('Dire où je suis : route, village, direction', ['D 934', 'Près de Vaux', 'Vers Lille'].map((l, i) => `<g opacity="${k == null || k >= i ? 1 : .25}">` + re(18, 12 + i * 52, 284, 42, i === 0 ? '#ffe894' : '#eef1f4', 10) + ro(44, 33 + i * 52, 13, C.B) + t(44, 39 + i * 52, i + 1, { s: 15, f: '#fff' }) + t(72, 39 + i * 52, ['La route', 'Le village', 'Le sens'][i], { s: 14, a: 'start', w: 600 }) + t(290, 39 + i * 52, l, { s: 17, a: 'end' }) + '</g>').join(''));
const verre = k => fig(k ? 'Je le laisse et j’appelle' : 'Un éclat de verre planté', pl('M20 118l150-26c14-3 24 0 40 2l80 8c14 2 14 26 0 28l-80 6-190 6z', '#e9b48e') + pl('M150 104l12-52 22 14-10 40z', '#a9d4f7', `stroke="${C.N}" stroke-width="3" stroke-linejoin="round"`) + `<ellipse cx="162" cy="105" rx="20" ry="6" fill="${C.R}"/>` + (k ? re(104, 90, 36, 18, '#fff', 5, `stroke="${C.N}" stroke-width="3"`) + re(186, 90, 36, 18, '#fff', 5, `stroke="${C.N}" stroke-width="3"`) + t(250, 46, 'Je le cale,', { s: 15 }) + t(250, 66, 'sans appuyer dessus', { s: 12, w: 600 }) + C.coche(40, 40, 1.2) : tr('M168 40V16M158 26l10-11 10 11', C.R, 6) + C.croix(208, 34, 1.2)));
const eau = k => fig('Je fais couler de l’eau tempérée sur la brûlure', tr('M30 24h70c16 0 22 8 22 22', C.G, 13) + `<g class="det-souffle">${tr('M116 60v40M126 60v44', '#5a9fdc', 6)}</g>` + pl('M20 128l150-20c14-3 24 0 40 2l70 6c14 2 14 22 0 24l-70 4-190 6z', '#e9b48e') + `<ellipse cx="122" cy="118" rx="30" ry="8" fill="${C.R}" opacity=".8"/>` + t(238, 40, k ? 'Un bon quart' : 'Eau du robinet', { s: 16 }) + t(238, 62, k ? 'd’heure' : 'ni glacée, ni chaude', { s: k ? 16 : 13, w: k ? 700 : 600 }) + C.coche(238, 88));
const cou = k => fig(k ? 'Je lui parle, il ne bouge pas la tête' : 'Il ne faut pas bouger la tête', tr('M78 40l18 90h76', C.G, 18) + ro(124, 40, 17, '#e9b48e') + tr('M124 62l8 54', C.B, 26) + `<g class="det-clig">${tr('M106 60h34', C.R, 5)}</g>` + (k ? re(170, 20, 140, 54, '#eef1f4', 12) + pl('M178 62l-24 8 34-20z', '#eef1f4') + t(240, 42, '« Ne bougez pas', { s: 14 }) + t(240, 60, 'la tête »', { s: 14 }) + C.coche(240, 112, 1.2) : tr('M172 40h70M230 28l14 12-14 12', C.R, 6) + C.croix(276, 40, 1.2) + t(236, 84, 'Le sortir', { s: 16, f: C.R })), 156);
const sac = fig('Un sac en plastique protège ma main', pl('M34 60c0-14 12-20 26-20h40c14 0 26 8 26 22l6 70H26z', '#d9ebfb', `stroke="${C.N}" stroke-width="4"`) + pl('M56 58h48l8 40c1 8-6 12-12 12H64c-8 0-13-5-12-12z', '#d79a72') + tr('M66 98v10M80 100v9M94 98v10', '#b87a52', 3) + tr('M146 88h40M174 78l12 10-12 10', C.N, 5) + t(248, 64, 'Un sac,', { s: 17 }) + t(248, 86, 'un tissu,', { s: 17 }) + t(248, 108, 'un vêtement', { s: 17 }) + C.coche(248, 140));
export default {
  accident: {
    titre: 'Que faire devant un accident', resume: 'Toujours dans cet ordre : protéger, alerter, secourir. Protéger d’abord, pour qu’il n’y ait pas un deuxième accident.',
    films: {
      ordre: film('Les trois étapes', accident, [
        ['Je suis le premier arrivé', 'Mon premier réflexe est de courir vers le blessé. **Non.**', 'p', 8],
        ['1. Protéger', 'Je me gare hors de la route. Feux de détresse, gilet. Je coupe le contact des véhicules accidentés, et personne ne fume.', 'd', [[1.9, 18], [3.9, 24], [4.3, 26]], { img: PAS(0) }],
        ['2. Alerter', 'Le 112, le 15 ou le 18. Je dis où, combien de blessés, et s’il y a un danger.', 'd', undefined, { img: PAS(1) }],
        ['3. Secourir', 'Je fais seulement les gestes que je connais, et je reste près des victimes.', 'd', undefined, { img: PAS(2) }]
      ]),
      proteger: film('Protéger', accident, [
        ['Un autre conducteur arrive', 'S’il ne voit pas l’accident, il s’y ajoute.', 'd', 10], ['Détresse et gilet', 'J’allume les feux de détresse, je mets le gilet assis, puis je sors.', 'd', [[1.9, 18], [3.9, 24], [4.3, 26]], { img: 'f:gilet-plie' }], ['Le triangle, à 30 mètres au moins', 'Plus loin s’il y a un virage. Jamais sur autoroute.', 'd', undefined, { img: C.triangle }], ['Contact coupé, pas de cigarette', 'De l’essence peut couler. Tout le monde s’éloigne de la route.', 'd', undefined, { img: C.cle }]
      ]),
      triangle: images('Le triangle', [
        ['30 mètres derrière', 'Environ sept longueurs de voiture. On doit le voir de 100 mètres.', C.triangle], ['Un virage ou une côte ?', 'Je le pose **avant**, pour qu’on le voie à temps.', C.triangle], ['Si c’est dangereux, je ne le pose pas', 'Ma vie d’abord. Sur autoroute, je ne le pose jamais.', C.triangle]
      ]),
      passe: film('Les secours sont déjà là', { ...accident, v: [...accident.v, ['pompiers', 'rouge', 0, 33, { lat: 4.6 }]] }, [
        ['Des gyrophares, des gens', 'J’ai envie de regarder.', 'p', 8], ['Je ralentis et je passe', 'Sans m’arrêter et sans filmer. M’arrêter gêne les secours et peut causer un autre accident.', 'd', 20, va('Je passe au pas')], ['Je suis les signes des agents', 'S’ils me demandent de m’arrêter ou d’aider, je le fais.', 'd', undefined]
      ]),
      feu: film('Une voiture prend feu', accident, [
        ['De la fumée sort du capot', 'Je fais reculer tout le monde, et j’alerte.', 'd', 10, stop('On s’éloigne')], ['Je n’ouvre pas le capot', 'L’air ferait grandir les flammes d’un coup.', 'd', undefined, { img: C.croixTexte(['Ouvrir le capot', 'Jeter de l’eau']) }], ['Un extincteur, si le feu débute', 'Je vise la **base** des flammes, par la calandre ou sous le moteur. Si ça ne marche pas vite, je pars.', 'd', undefined, { img: C.coches(['Le feu commence à peine', 'Je vise le bas des flammes', 'Je peux partir à tout moment']) }]
      ]),
      glissiere: film('Où attendre sur l’autoroute', { r: 'r', env: 'auto', dev: 0, face: 0, sansmoi: 1, v: [['voiture', 'jaune', 0, 16, { cl: 'W' }], ['camion', 'gris', 1, -60]], o: [['pieton', 'orange', 5.9, -13, 90, { gilet: 0xd9f03a, n: 4 }], ['pieton', 'violet', 5.9, -15, 90, { gilet: 0xd9f03a, n: 1 }]] }, [
        ['Personne n’est blessé', 'On a envie de rester assis au chaud, ceinture attachée.', { p: [-7, 7, 4], v: [4, .4, -13], f: 46 }, undefined, dit({ 0: 'stop:Pas dedans' })], ['Une voiture arrêtée peut être percutée', 'À 130, un conducteur distrait dérive sur la bande en une seconde.', 'd', { 1: [[1.75, 10]] }, { ms: { 1: 2400 } }], ['Tout le monde derrière la glissière', 'On sort du côté droit, gilet sur le dos, et on remonte un peu avant la voiture.', { p: [-7, 7, 4], v: [5, .4, -11], f: 46 }, { o0: [[8.7, -8]], o1: [[8.9, -9.6]] }, { ms: { o0: 3000, o1: 3000 }, dit: { o0: 'va:À l’abri' } }]
      ])
    },
    astuce: ['Pour m’en souvenir', '**P**rotéger, **A**lerter, **S**ecourir : P, A, S.'], source: source('article R416-19', 'pompiers')
  },
  alerter: {
    titre: 'Appeler les secours', resume: 'Le 112 marche partout en Europe. Je dis où je suis, ce qui se passe, combien de blessés, et je ne raccroche pas le premier.',
    films: {
      numeros: images('Quel numéro', [
        ['Un seul à retenir : le 112', 'Il marche dans toute l’Europe, gratuitement, même sans forfait.', numeros(0)], ['15 : le SAMU', 'Pour quelqu’un en danger de mort ou gravement blessé.', numeros(1)], ['17 et 18', 'Police ou gendarmerie, et pompiers. Ils se transmettent les appels.', numeros(3)], ['114 : par écrit', 'Par SMS, tchat ou visio, pour les personnes sourdes ou si je ne peux pas parler.', numeros(4)]
      ]),
      dire: images('Ce que je dis', [
        ['Où', 'La route, le sens, la borne kilométrique, le village. C’est le plus important : si ça coupe, ils savent où aller.', C.frise([['Où'], ['Quoi'], ['Qui']], 0)], ['Quoi', 'Combien de véhicules, un camion, du feu, une odeur de gaz.', C.frise([['Où'], ['Quoi'], ['Qui']], 1)], ['Qui', 'Combien de blessés. Est-ce qu’ils parlent ? Est-ce qu’ils respirent ?', C.frise([['Où'], ['Quoi'], ['Qui']], 2)], ['J’attends pour raccrocher', 'On peut m’expliquer un geste au téléphone.', C.tel112]
      ]),
      devoir: images('Ne rien faire', [
        ['Je ne sais pas soigner', 'Ce n’est pas grave : **appeler, c’est déjà aider**.', C.tel112], ['Passer sans appeler est un délit', 'Jusqu’à 5 ans de prison et 75 000 € d’amende, si je pouvais aider sans risque pour moi.', C.tel112]
      ]),
      raccrocher: images('Quand raccrocher', [
        ['J’ai donné l’adresse', 'Je crois que c’est fini. Mais on a peut-être encore des questions.', appel(0)], ['On peut me guider', 'Pour un massage, un saignement, ou pour trouver l’entrée. Je mets le haut-parleur.', appel(0)], ['On me dit de raccrocher', 'Là seulement. Et je garde mon téléphone près de moi : ils peuvent rappeler.', appel(1)]
      ]),
      ou: images('Dire où je suis à la campagne', [
        ['Le numéro de la route', 'Il est sur les bornes et sur les panneaux : D 934, par exemple.', lieu(0)], ['Le village le plus proche', 'Celui que je viens de traverser, ou celui où je vais.', lieu(1)], ['Et la direction', '« Je vais vers Lille. » Les secours arrivent ainsi du bon côté.', lieu(2)], ['Mon téléphone aide', 'Il affiche ma position. Un croisement ou une ferme aident aussi.', C.tel112]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Où, quoi, qui.'], source: ['Code pénal, article 223-6', 'Pompiers de France, accident de la circulation', 'https://www.pompiers.fr/accident-de-la-circulation/']
  },
  saigner: {
    titre: 'Une personne saigne beaucoup', resume: 'J’appuie fort, tout de suite, sans relâcher. Le garrot seulement si ça ne suffit pas, sur un bras ou une jambe.',
    films: {
      appuyer: images('Appuyer', [
        ['Le sang coule beaucoup', 'Je l’allonge. Quelqu’un appelle le 15 ou le 112.', C.tel112], ['J’appuie directement sur la plaie', 'Avec un tissu propre. Je protège ma main avec un gant ou un sac plastique.', appuyer], ['Je ne relâche pas', 'Même pour regarder. Si le tissu est plein de sang, j’en ajoute un par-dessus.', appuyer]
      ]),
      garrot: images('Le garrot', [
        ['Seulement si appuyer ne suffit pas', 'Et seulement sur un **bras** ou une **jambe**.', appuyer], ['Entre la plaie et le cœur', 'À 5 ou 7 centimètres de la plaie, jamais sur le coude ni le genou. Je serre jusqu’à ce que ça s’arrête, même si ça fait mal.', garrot], ['Je note l’heure', 'Et je ne le desserre plus. Seul un médecin l’enlève.', heure]
      ]),
      objet: images('Un objet planté dans la plaie', [
        ['J’ai envie de l’enlever', 'C’est le réflexe de tout le monde.', verre(0)], ['Il bouche en partie la plaie', 'Si je le retire, le sang peut couler d’un coup, et je peux blesser encore plus.', verre(0)], ['Je le laisse, sans le toucher', 'Je demande à la personne de ne pas bouger, et j’appelle le 15 ou le 112.', verre(1)]
      ]),
      sansGants: images('Je n’ai pas de gants', [
        ['Je ne perds pas de temps à en chercher', 'Chaque seconde compte quand ça coule beaucoup.', C.croixTexte(['Attendre des gants', 'Appuyer à main nue'])], ['Un sac plastique suffit', 'Je glisse ma main dedans, ou je mets un tissu épais entre nous.', sac], ['J’appuie, fort, sans relâcher', 'Jusqu’à l’arrivée des secours. Ensuite, je me lave bien les mains.', appuyer]
      ])
    },
    astuce: ['Pour m’en souvenir', 'J’appuie. Encore. Et si ça coule toujours : garrot.'], pieges: [['Un objet dans la plaie', 'Je ne l’enlève pas : il bouche peut-être le trou.']], source: source('sécurité civile, premiers secours citoyen', 'psc')
  },
  inconscient: {
    titre: 'Une personne ne répond plus', resume: 'Je lui parle, puis je regarde si elle respire. Elle respire : sur le côté. Elle ne respire pas : massage cardiaque.',
    films: {
      verifier: images('Vérifier', [
        ['« Vous m’entendez ? Serrez-moi la main »', 'Je lui prends la main. Pas de réponse, pas de geste : elle est inconsciente.', n('Je lui parle et je prends sa main', svg(320, 170, sol + corps(66, 128) + re(130, 20, 170, 44, '#eef1f4', 12) + pl('M140 60l-26 26 42-24z', '#eef1f4') + t(215, 48, '« Serrez ma main »', { s: 15 })))], ['Je bascule doucement sa tête', 'Une main sur le front, deux doigts sous le menton : l’air peut passer.', respire], ['Je regarde, j’écoute, 10 secondes', 'Est-ce que son ventre se soulève ? Est-ce que je sens son souffle sur ma joue ?', respire]
      ]),
      cote: images('Elle respire : sur le côté', [
        ['Sur le dos, elle peut s’étouffer', 'Sa langue tombe en arrière, ou elle peut vomir.', n('Sur le dos, elle risque de s’étouffer', svg(320, 170, sol + corps(66, 132) + C.croix(250, 60, 1.5)))], ['Je la tourne sur le côté', 'Position latérale de sécurité : un genou plié devant, la tête sur sa main, la **bouche ouverte vers le sol**.', 'f:pls'], ['Je reste et je surveille', 'Je vérifie sans arrêt qu’elle respire. Si elle s’arrête, je la remets sur le dos et je masse.', 'f:pls']
      ]),
      masser: images('Elle ne respire pas : je masse', [
        ['Je fais appeler le 112', 'Et chercher un défibrillateur. Chaque minute perdue enlève environ 10 % de chances de survie.', C.tel112], ['J’appuie au milieu de la poitrine', 'Bras tendus, 5 à 6 centimètres de profondeur, puis je relâche complètement.', masser('J’appuie au milieu de la poitrine', ['5 à 6 cm', 'de profondeur'])], ['100 à 120 fois par minute', 'Presque deux fois par seconde.', masser('100 à 120 compressions par minute', ['100 à 120', 'par minute'])], ['30 appuis, puis 2 souffles', 'Si je ne sais pas ou n’ose pas souffler, je masse sans m’arrêter.', masser('30 compressions, 2 insufflations', ['30 puis 2', 'sans traîner'])]
      ]),
      choc: images('Le défibrillateur', [
        ['N’importe qui peut l’utiliser', 'Sans formation. Il y en a dans les gares, les mairies, les stades.', dae], ['Je l’allume, il me parle', 'Je colle les deux électrodes comme sur le dessin, sur la peau nue.', dae], ['Il décide seul', 'Il ne donne un choc que si c’est utile. Personne ne touche la victime à ce moment-là, puis je masse de nouveau.', dae]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Elle respire : côté. Elle ne respire pas : masser.'], source: source('sécurité civile, premiers secours citoyen', 'psc')
  },
  victime: {
    titre: 'S’occuper d’une victime', resume: 'Je la couvre, je lui parle, je ne la déplace pas. Ni à boire, ni à manger, et le casque reste en place.',
    films: {
      casque: images('Un motard casqué', [
        ['Je n’enlève pas le casque', 'Son cou est peut-être cassé. Un geste, et il peut rester paralysé.', casque], ['J’ouvre la visière', 'Je lui parle et je lui demande de ne pas bouger la tête.', casque], ['Une seule exception', 'S’il ne respire plus, sa vie passe avant. Les secours me guident au téléphone.', C.tel112]
      ]),
      boire: images('Elle a soif', [
        ['Je ne donne rien', 'Ni eau, ni nourriture, ni médicament.', C.croixTexte(['À boire', 'À manger', 'Des médicaments'])], ['On va peut-être l’opérer', 'Et si elle perd connaissance, elle peut s’étouffer. Je peux mouiller ses lèvres.', couvrir]
      ]),
      deplacer: film('Faut-il la déplacer ?', accident, [
        ['Non, presque jamais', 'Bouger un blessé peut aggraver une blessure du dos.', 'd', 12, dit({ o0: 'Il ne bouge pas' })], ['Sauf danger immédiat', 'Un feu, de l’eau qui monte, des voitures que je ne peux pas arrêter.', 'd', undefined, { img: C.coches(['Le feu', 'L’eau qui monte', 'La circulation']) }], ['Alors je la tire, le plus droit possible', 'Par les chevilles ou par les poignets, jusqu’à un endroit sûr. Pas plus loin.', 'd', undefined, dit({ o0: 'Tête, cou et dos alignés' })]
      ]),
      choc: images('Pâle, froide, choquée', [
        ['Je l’allonge si elle le peut', 'Si elle respire mal, je la laisse assise.', couvrir], ['Je la couvre', 'Une couverture ou un manteau, dessus et dessous.', couvrir], ['Je lui parle', 'Je lui dis mon prénom et que les secours arrivent. Si elle ne répond plus, je vérifie sa respiration.', couvrir]
      ]),
      brulure: images('Une brûlure', [
        ['De l’eau, tout de suite', 'Celle du robinet, qui coule doucement. Ni glacée, ni chaude.', eau(0)], ['Longtemps', 'Un bon quart d’heure si c’est possible. Ça refroidit et ça calme la douleur.', eau(1)], ['Rien d’autre dessus', 'Ni beurre, ni huile, ni dentifrice. Je ne perce pas les cloques. Si la brûlure est grande ou au visage, j’appelle le 15.', C.croixTexte(['Beurre ou huile', 'Glaçons', 'Percer les cloques'])]
      ]),
      cou: images('Il est assis, il a mal au cou', [
        ['Je ne le sors pas de la voiture', 'Son cou est peut-être touché. Bouger peut tout aggraver.', cou(0)], ['« Ne bougez pas la tête »', 'Je me place devant lui, pour qu’il n’ait pas à se tourner.', cou(1)], ['Je reste et je lui parle', 'Jusqu’aux secours. Je le sors seulement si un danger immédiat menace : feu, eau.', cou(1)]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Je couvre, je parle, je ne touche à rien d’autre.'], source: source('sécurité civile, premiers secours citoyen', 'psc')
  }
};
