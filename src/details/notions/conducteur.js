// Alcool, stupéfiants, médicaments, fatigue, téléphone, distances d'arrêt, vue. L234-1 à L235-5, R234-1, R412-6 à R412-6-2.
import { source } from '../sources.js';
import { film, images } from '../signes.js';
import { svg, t, tr, re, ro, pl, auto as voit, C } from '../dessins.js';
const ville = { r: 'r', env: 'ville', face: 0, dev: 0 }, A = { r: 'r', env: 'auto', dev: 0, face: 0 }, camp = { r: 'r', env: 'camp', face: 0, dev: 0 };
const R = 0xd5202a, V = 0x1c9a50, J = 0xffd21f, tr1 = { trace: ['moi'] }, dit = (o, plus) => ({ dit: o, ...plus }), stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } });
const large = { fixe: 1, p: [-2, 17, 13], v: [1.4, 0, -19], f: 46 };
const oreille = { nom: 'Écouteurs, oreillette et casque audio interdits', svg: svg(320, 170, ['Écouteurs', 'Oreillette', 'Casque audio'].map((l, i) => re(16, 12 + i * 50, 288, 40, '#eef1f4', 10) + t(36, 38 + i * 50, l, { s: 17, a: 'start' }) + `<g transform="translate(276 ${32 + i * 50})">${C.croix(0, 0)}</g>`).join('')) };
const bouche = { nom: 'Kit mains libres intégré autorisé', svg: svg(320, 170, C.croix(40, 36) + t(66, 42, 'Téléphone en main', { s: 17, a: 'start' }) + C.croix(40, 86) + t(66, 92, 'Tout ce qui se met à l’oreille', { s: 17, a: 'start' }) + C.coche(40, 136) + t(66, 142, 'Haut-parleur de la voiture', { s: 17, a: 'start' })) };
const effets = (L, titre) => ({ nom: titre, svg: svg(320, 170, L.map((l, i) => ro(30, 32 + i * 42, 11, C.R) + tr(`M25 ${32 + i * 42}h10`, '#fff', 4) + t(54, 38 + i * 42, l, { s: 17, a: 'start' })).join('')) });
const lettres = net => ({ nom: net ? 'Une vue nette' : 'Une vue floue', svg: svg(320, 170, `<defs><filter id="flou"><feGaussianBlur stdDeviation="3.2"/></filter></defs>` + re(70, 10, 180, 150, '#fff', 10, `stroke="${C.N}" stroke-width="4"`) + `<g${net ? '' : ' filter="url(#flou)"'}>` + t(160, 56, 'E', { s: 40 }) + t(160, 94, 'F  P', { s: 30 }) + t(160, 122, 'T O Z', { s: 22 }) + t(160, 146, 'L P E D', { s: 16 }) + '</g>') });
const regard2 = { nom: 'Deux secondes sans regarder à 50 km/h : 28 mètres', svg: svg(340, 170, re(0, 104, 340, 12, '#5b616b') + voit(0, 62, .62) + tr('M84 90h96M166 78l16 12-16 12', C.R, 6, 'stroke-dasharray="12 10"') + t(170, 40, '2 secondes sur la montre', { s: 16 }) + t(150, 146, '28 m sans regarder', { s: 18, f: C.R })) };
const secondes = { nom: 'Cinq secondes sans regarder à 50 km/h : près de 70 mètres', svg: svg(340, 170, re(0, 104, 340, 12, '#5b616b') + voit(0, 62, .62) + tr('M84 90h236M304 78l16 12-16 12', C.R, 6, 'stroke-dasharray="12 10"') + t(200, 60, '5 secondes, les yeux baissés', { s: 15 }) + t(200, 146, 'près de 70 m sans rien voir', { s: 18, f: C.R })) };
const g = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${c}</g>`, fig = (nom, c, h = 170) => ({ nom, svg: svg(320, h, c) });
const gens = fig('Le même verre, deux corps différents', g(82, 22, 1.55, C.debout(0, 0, 1, C.G)) + g(238, 46, 1.14, C.debout(0, 0, 1, C.B)) + re(20, 128, 124, 34, '#eef1f4', 8) + re(176, 128, 124, 34, '#fbe3e4', 8) + t(82, 151, '0,20', { s: 20 }) + t(238, 151, '0,35', { s: 20, f: C.R }) + tr('M160 16v146', '#c9ced6', 3));
const bouteille = plein => { const v = (x, h, c, l, q) => pl(`M${x} 46h52l-6 78h-40z`, '#fff', `stroke="${C.N}" stroke-width="4" stroke-linejoin="round"`) + pl(`M${x + 6 - h * .07 + 1} ${120 - h}h${38 + h * .14 + 1}l-${(h * .077).toFixed(1)} ${h - 2}h-39z`, c) + t(x + 26, 146, l, { s: 14 }) + t(x + 26, 34, q, { s: 15 }); return fig('Un verre mesuré au bar, un verre rempli à la maison', v(56, 30, C.J, 'Au bar', '10 cl') + v(206, plein ? 60 : 30, plein ? C.R : C.J, 'À la maison', plein ? '20 cl' : '? cl')); };
const montee = k => fig('Le taux monte encore après le dernier verre', tr('M36 16v118h272', C.N, 3) + tr('M40 130C70 126 84 40 128 38C190 40 240 78 300 100', C.R, 6) + (k ? ro(128, 38, 9, C.R, 'class="det-clig"') + t(142, 28, 'Le maximum', { s: 15, a: 'start', f: C.R }) : ro(66, 108, 9, C.B, 'class="det-clig"') + t(82, 116, 'Je souffle ici', { s: 15, a: 'start', f: C.B })) + t(172, 158, 'Temps depuis le dernier verre', { s: 14, w: 600 }));
const boitier = k => fig('Je souffle, la voiture décide', g(20, 66, 1.15, voit(0, 0, 1, k ? C.R : C.V)) + re(206, 34, 84, 100, C.N, 12) + re(216, 46, 64, 38, k ? C.R : C.V, 5) + t(248, 72, k ? '0,4' : '0,0', { s: 20, f: '#fff' }) + tr('M206 104h-20', C.G, 9) + t(248, 112, 'Souffler', { s: 13, f: '#fff', w: 600 }) + (k ? C.croix(84, 40, 1.2) : C.coche(84, 40, 1.2)) + t(96, 152, k ? 'Elle ne démarre pas' : 'Elle démarre', { s: 15 }));
const pictos = (n, c, l) => fig('Pictogramme niveau ' + n, re(20, 24, 112, 112, c, 10) + pl('M76 40l44 78H32z', '#fff', `stroke="${C.N}" stroke-width="5" stroke-linejoin="round"`) + g(46, 82, .46, voit(0, 0, 1, C.N)) + l.map((x, i) => t(150, 54 + i * 34, x, { s: 16, a: 'start', w: i ? 600 : 700 })).join(''));
const melo = k => fig('Un cachet et un verre : l’effet grandit', re(24, 58, 76, 34, C.J, 17) + tr('M62 58v34', C.N, 3) + t(62, 122, 'Cachet', { s: 14 }) + t(120, 86, '+', { s: 28 }) + g(140, 44, .8, pl('M0 0h44l-6 70H6z', '#fff', `stroke="${C.N}" stroke-width="4" stroke-linejoin="round"`) + pl('M4 24h36l-3 42H8z', C.J)) + t(158, 122, 'Verre', { s: 14 }) + t(200, 86, '=', { s: 28 }) + re(222, 30, 34, 78, '#fff', 4, `stroke="${C.N}" stroke-width="3"`) + `<g class="det-pousse">${re(225, k ? 34 : 78, 28, k ? 71 : 27, C.R, 2)}</g>` + t(270, 74, k ? 'Zzz' : '?', { s: 19, a: 'start', f: C.R }) + t(240, 128, 'Sommeil', { s: 14 }));
const ballon = fig('Le gaz des ballons donne des vertiges', ro(76, 58, 36, C.R) + pl('M70 92h12l5 10H65z', C.R) + tr('M76 102c-10 16 12 24 0 42', C.N, 3) + ['Vertiges', 'Gestes désordonnés', 'Malaise'].map((l, i) => g(148, 36 + i * 44, .8, C.croix(0, 0)) + t(168, 41 + i * 44, l, { s: 15, a: 'start' })).join(''));
const causes = k => fig('Trois choses qui endorment', ['Un gros repas', 'Trop chaud dans la voiture', 'Une route toute droite'].map((l, i) => `<g opacity="${k === i ? 1 : .35}">` + re(16, 10 + i * 52, 288, 42, k === i ? '#fdeecb' : '#eef1f4', 10) + t(34, 37 + i * 52, l, { s: 17, a: 'start' }) + t(284, 37 + i * 52, 'Zzz', { s: 16, a: 'end', f: C.O }) + '</g>').join(''));
const cafe = k => fig('Le café met vingt minutes à agir', tr('M30 96h260', '#c9ced6', 8) + `<g class="det-pousse">${tr(`M30 96h${k ? 130 : 6}`, C.O, 8)}</g>` + [[30, 'Je bois'], [160, '20 min'], [290, '']].map(([x, l]) => ro(x, 96, 9, C.N) + t(x < 60 ? 16 : x, 126, l, { s: 14, a: x < 60 ? 'start' : 'middle' })).join('') + pl('M20 34h44v22c0 12-8 18-22 18s-22-6-22-18z', C.N) + tr('M64 40c14-2 14 20 0 18', C.N, 5) + tr('M34 26c-4-8 4-10 0-18M48 26c-4-8 4-10 0-18', C.G, 3) + t(230, 64, k ? 'Il commence à agir' : 'Rien ne change', { s: 15, f: k ? C.V : C.R }) + t(160, 158, 'Il aide un peu, il ne remplace pas le sommeil', { s: 13, w: 600 }));
const trois = k => fig('Trois secondes à 130 km/h : environ 110 mètres', re(0, 96, 320, 14, '#5b616b') + g(4, 56, .56, voit(0, 0, 1)) + [0, 1, 2].map(i => i < k ? `<g class="det-pousse">${re(80 + i * 76, 90, 72, 8, C.R, 3)}</g>` + t(116 + i * 76, 80, '36 m', { s: 15 }) + t(116 + i * 76, 132, `${i + 1} s`, { s: 14, w: 600 }) : '').join('') + t(160, 34, k === 3 ? 'Près de 110 mètres les yeux fermés' : 'Mes yeux se ferment', { s: 16, f: k === 3 ? C.R : C.N }) + (k === 3 ? t(160, 162, 'Plus long qu’un terrain de football', { s: 14, w: 600 }) : ''));
const montre = fig('Un message sur la montre', re(66, 6, 40, 158, C.N, 8) + re(50, 44, 72, 78, C.N, 16) + re(58, 52, 56, 62, '#fff', 10) + `<g class="det-clig">${re(65, 66, 42, 22, C.B, 6)}</g>` + t(86, 106, '1 message', { s: 9 }) + C.croix(166, 50) + t(188, 56, 'Je la lis', { s: 17, a: 'start' }) + C.coche(166, 108) + t(188, 104, 'Je la lirai', { s: 17, a: 'start' }) + t(188, 124, 'une fois garé', { s: 17, a: 'start' }));
const soleil = k => fig(k ? 'Le soleil dans le dos gêne ceux d’en face' : 'Le soleil bas en face', re(0, 130, 320, 14, '#5b616b') + ro(k ? 28 : 292, 56, 22, C.J) + g(k ? 66 : 20, 90, .74, voit(0, 0, 1)) + (k ? `<g transform="translate(300 90) scale(-.74 .74)">${voit(0, 0, 1, C.R)}</g>` : '') + `<g class="det-clig">${tr(k ? 'M58 62L214 96' : 'M262 66L96 98', C.J, 5, 'stroke-dasharray="10 8"')}</g>` + t(160, 24, k ? 'Celui d’en face est ébloui' : 'C’est moi qui suis ébloui', { s: 16 }) + (k ? t(108, 162, 'Moi', { s: 14 }) + t(256, 162, 'Il me voit mal', { s: 14 }) : ''));
const lunettes = k => fig('Les catégories de lunettes de soleil', [0, 1, 2, 3, 4].map(i => { const x = 34 + i * 63, on = k == null || k === i || k === 'ok' && i < 4; return `<g opacity="${on ? 1 : .3}">` + ro(x - 13, 62, 13, `rgba(22,24,29,${[.06, .25, .5, .75, .97][i]})`, `stroke="${C.N}" stroke-width="3"`) + ro(x + 15, 62, 13, `rgba(22,24,29,${[.06, .25, .5, .75, .97][i]})`, `stroke="${C.N}" stroke-width="3"`) + t(x, 104, i, { s: 20 }) + (i === 4 ? g(x, 132, .9, C.croix(0, 0)) : g(x, 132, .9, C.coche(0, 0))) + '</g>'; }).join('') + t(160, 26, k === 4 ? 'Catégorie 4 : jamais au volant' : 'La catégorie est écrite sur la branche', { s: 15 }));
export default {
  /* ---- Alcool ---- */
  alcool: {
    titre: 'L’alcool au volant', resume: 'Interdit à partir de 0,5 g par litre de sang, et de 0,2 en permis probatoire. Un verre compte pour environ 0,25.',
    films: {
      verres: images('Compter les verres', [
        ['Un verre : environ 0,25', 'Une bière, un verre de vin ou une petite dose de whisky, servis au bar : c’est **la même quantité** d’alcool.', C.verres(1)], ['En jeune permis, c’est fini', 'Avec 0,2 comme limite, le premier verre suffit. En pratique : zéro.', C.verres(1)], ['Deux verres : la limite', 'On arrive à 0,5. Certaines personnes y sont dès le premier, selon leur poids.', C.verres(2)], ['À la maison, les verres sont plus grands', 'Trois verres servis chez des amis peuvent en valoir cinq au bar.', C.verres(3)]
      ]),
      seuils: images('Les deux limites', [
        ['Permis de plus de trois ans : 0,5', 'Par litre de sang. Dans l’éthylotest, cela donne 0,25 milligramme par litre d’air.', 'f:alcool'], ['Permis probatoire : 0,2', 'Pareil en conduite accompagnée.', 'f:alcoolP'], ['0,8 : un délit', 'Je passe devant un juge. Jusqu’à 3 ans de prison et 9 000 € d’amende.', 'f:alcoolP']
      ]),
      sanctions: images('Ce que je risque', [
        ['Entre 0,5 et 0,8', '135 € et **6 points**. En probatoire, 6 points, c’est tout mon permis.', C.points(12, 6, '6 points perdus')], ['À partir de 0,8', '6 points aussi, mais c’est un délit : jusqu’à 3 ans de prison, 9 000 € d’amende, permis suspendu ou annulé.', C.points(12, 6, '6 points, et le tribunal')], ['Refuser de souffler', 'C’est puni comme un taux élevé. Refuser ne m’aide jamais.', C.points(12, 6, 'Refus : la même chose')]
      ]),
      temps: images('Attendre que ça baisse', [
        ['Je monte vite', 'À jeun, le maximum arrive en une demi-heure. En mangeant, en une heure environ.', C.verres(3)], ['Je redescends lentement', 'Mon corps élimine **0,10 à 0,15 par heure**. C’est tout.', C.descente], ['Exemple : 0,9 à 2 h du matin', 'À 7 h, il peut rester 0,15 à 0,4. Un jeune conducteur est encore en infraction.', C.descente], ['Aucune astuce ne marche', 'Ni café, ni douche froide, ni repas, ni cachet. Seul le temps compte.', C.descente]
      ]),
      effets: images('Ce que ça change dans ma tête', [
        ['Je réagis plus tard', 'Je vois le danger, mais mon pied met plus longtemps à appuyer.', C.arret([['Sobre, 50 km/h', 14, 14], ['Après avoir bu', 21, 14]], 45)], ['Je vois moins sur les côtés', 'Comme si je regardais dans un tube. Je ne vois plus le piéton qui arrive.', C.champ(50, 55)], ['Je me crois meilleur', 'C’est le pire effet : je prends des risques sans m’en rendre compte, dès le premier verre.', effets(['Réflexes plus lents', 'Regard rétréci', 'Trop de confiance'], 'Les effets de l’alcool')]
      ]),
      ami: images('Un ami a bu', [
        ['Il dit que ça va', 'Quelqu’un qui a bu ne peut pas juger son état.', C.verres(3)], ['Je garde ses clés', 'Je propose une vraie solution, pas un reproche : je le ramène, j’appelle un taxi, ou il dort là.', C.cle], ['La prochaine fois, avant', 'On choisit qui conduit **avant** la soirée. Celui-là ne boit pas du tout.', C.coches(['Il est désigné avant', 'Il ne boit rien', 'Il ramène tout le monde'])]
      ]),
      accompagne: images('En conduite accompagnée', [
        ['L’élève : 0,2', 'La même limite qu’un jeune permis.', 'f:alcoolP'], ['L’adulte à côté compte aussi', 'Il peut devoir aider à tout moment. Il est contrôlé comme s’il conduisait.', C.coches(['Élève : contrôlé', 'Accompagnateur : contrôlé'])]
      ]),
      poids: images('Le même verre, un autre taux', [
        ['Deux amis boivent pareil', 'La même quantité, au même moment. Pourtant leurs taux ne seront pas les mêmes.', C.verres(1)], ['Plus léger, taux plus haut', 'L’alcool se répartit dans un corps plus petit. Les chiffres du dessin sont un exemple.', gens], ['L’estomac vide aussi', 'Sans repas, l’alcool passe d’un coup dans le sang.', montee(1)], ['L’habitude n’y change rien', 'Celui qui boit souvent se **sent** mieux. Son taux, lui, est le même.', 'f:alcool']
      ]),
      maison: images('Le verre servi à la maison', [
        ['Au bar, la dose est mesurée', '10 centilitres de vin : environ 0,25 gramme par litre de sang.', bouteille(0)], ['À la maison, on remplit', 'Personne ne mesure. Un seul verre peut en valoir deux.', bouteille(1)], ['Compter les verres ne suffit plus', 'Si je dois conduire, le plus simple est de ne pas boire.', C.coches(['Je conduis : je ne bois pas', 'Je bois : je dors sur place'])]
      ]),
      jeune: images('0,3 en permis probatoire', [
        ['Ma limite est de 0,2', 'Avec 0,3, je suis au-dessus. Un ancien conducteur, lui, serait encore sous ses 0,5.', 'f:alcoolP'], ['135 € et 6 points', 'Exactement comme un ancien conducteur à 0,5.', C.carte('Permis probatoire, 0,3 g/l', ['135 €', '6 points en moins'], C.R)], ['La première année, je n’en ai que 6', 'Il n’en reste aucun : mon permis est perdu, et je recommence tout.', C.points(6, 6, '6 points sur 6')]
      ]),
      ethylotest: images('Souffler trop tôt', [
        ['Je viens de finir mon verre', 'Le test affiche un bon chiffre. Je me crois en règle.', montee(0)], ['Le taux monte encore', 'Pendant une demi-heure à jeun, une heure après un repas.', montee(1)], ['J’attends avant de souffler', 'Au moins une heure après le dernier verre. Si c’est trop, je ne conduis pas, même « juste un peu ».', C.coches(['J’attends une heure', 'Je souffle', 'Au-dessus : je laisse la clé'])]
      ]),
      antidemarrage: images('L’éthylotest antidémarrage', [
        ['Un boîtier relié au moteur', 'Je souffle avant de mettre en route. Pas d’alcool : la voiture démarre.', boitier(0)], ['J’ai bu, elle refuse', 'Le moteur reste bloqué. Il n’appelle personne.', boitier(1)], ['Qui en a un ?', 'Un juge ou un préfet peut l’imposer après une infraction. La limite est alors de 0,2.', boitier(1)]
      ]),
      energie: images('Alcool et boisson énergisante', [
        ['Je me sens en pleine forme', 'La caféine cache la fatigue. Je ne sens plus que j’ai trop bu.', effets(['Fatigue cachée', 'Ivresse cachée', 'Taux identique'], 'Ce que cache la boisson énergisante')], ['Mon taux n’a pas bougé', 'Le même alcool est dans mon sang. Mes réflexes sont aussi lents.', C.arret([['Sobre, 50 km/h', 14, 14], ['Après avoir bu', 21, 14]], 45)], ['C’est un piège', 'Je me crois capable de conduire, et je bois plus.', C.croixTexte(['Je me fie à mes sensations'])]
      ])
    },
    astuce: ['Pour m’en souvenir', '0,2 jeune, 0,5 ancien, 0,8 tribunal.'], pieges: [['L’erreur classique', 'Croire qu’une nuit de sommeil efface tout. Après une grosse soirée, je peux encore être positif au petit-déjeuner.']], source: source('articles L234-1, L234-8 et R234-1', 'alcool')
  },
  drogue: {
    titre: 'La drogue au volant', resume: 'Aucune quantité n’est autorisée. C’est un délit : 6 points, et 9 avec de l’alcool.',
    films: {
      regle: images('Zéro, toujours', [
        ['Pas de limite « tolérée »', 'Pour l’alcool il y a un seuil. Pour la drogue, il n’y en a pas : **zéro**.', 'f:stup'], ['On la trouve longtemps après', 'Je peux me sentir normal et être positif des heures, parfois des jours plus tard.', 'f:stup'], ['Un délit, tout de suite', 'Jusqu’à 3 ans de prison, 9 000 € d’amende et 6 points.', C.points(12, 6, '6 points perdus')]
      ]),
      melange: images('Avec de l’alcool', [
        ['Les deux effets se multiplient', 'Le risque d’accident mortel est environ **29 fois** plus élevé que sans rien. C’est bien pire que l’alcool seul.', effets(['Cannabis', 'Alcool', 'Ensemble : risque × 29'], 'Cannabis et alcool ensemble')], ['9 points d’un coup', 'Jusqu’à 5 ans de prison et 15 000 € d’amende. La voiture peut être confisquée.', C.points(12, 9, '9 points perdus')]
      ]),
      test: images('Le contrôle', [
        ['Un petit bâton sur la langue', 'Le test de salive se fait au bord de la route.', 'f:controle'], ['Quelques minutes', 'S’il est positif, un deuxième prélèvement part au laboratoire. Je peux demander une contre-expertise.', 'f:controle'], ['Refuser est puni pareil', '6 points et les mêmes peines.', C.points(12, 6, 'Refus : la même chose')]
      ]),
      effets: images('Ce que ça change', [
        ['Mon temps de réaction s’allonge', 'La voiture avance pendant que je réfléchis.', C.arret([['Normal, 50 km/h', 14, 14], ['Réaction ralentie', 22, 14]], 45)], ['Je juge mal les distances', 'Je crois avoir la place, et je ne l’ai pas.', effets(['Réflexes ralentis', 'Distances mal jugées', 'Gestes imprécis'], 'Les effets de la drogue')]
      ]),
      gaz: images('Le gaz des ballons', [
        ['L’effet paraît court', 'Protoxyde d’azote, ou « gaz hilarant ». On se dit que ça passe en une minute.', ballon], ['Mais il coupe tout d’un coup', 'Vertiges, bras et jambes qui n’obéissent plus, perte de connaissance.', ballon], ['Au volant, une seconde suffit', 'À 50 km/h, je fais 14 mètres par seconde. Je ne prends jamais le volant après, et je ne monte pas avec quelqu’un qui en prend.', C.croixTexte(['Conduire après', 'Monter avec lui'])]
      ])
    },
    astuce: ['Pour m’en souvenir', '6 seule, 9 avec de l’alcool.'], source: source('articles L235-1 à L235-5', 'drogue')
  },
  medicament: {
    titre: 'Les médicaments et la conduite', resume: 'Un triangle sur la boîte me dit si je peux conduire. Jaune : attention. Orange : je demande. Rouge : je ne conduis pas.',
    films: {
      niveaux: images('Les trois triangles', [
        ['Jaune, niveau 1', 'Je peux conduire en général. Je lis la notice pour savoir ce qui peut m’arriver.', 'f:medoc1'], ['Orange, niveau 2', 'Je demande à mon médecin ou au pharmacien avant de prendre le volant.', 'f:medoc2'], ['Rouge, niveau 3', 'Je **ne conduis pas**. Le médecin me dira quand reprendre.', 'f:medoc3']
      ]),
      sirop: images('Même sans ordonnance', [
        ['Un sirop, un cachet contre les allergies', 'Je l’achète librement, donc je le crois sans danger.', 'f:medoc2'], ['Certains endorment', 'Je regarde le triangle sur la boîte avant de partir.', 'f:medoc2'], ['Je ne mélange pas avec l’alcool', 'Même un seul verre peut rendre l’effet beaucoup plus fort.', C.verres(1)]
      ]),
      orange: images('Le triangle orange', [
        ['Niveau 2 : je demande avant', 'Au médecin ou au pharmacien : « Est-ce que je peux conduire avec ça ? »', pictos(2, C.O, ['Niveau 2', 'Je demande', 'avant de conduire'])], ['Les premiers jours, je m’observe', 'Je ne connais pas encore l’effet sur moi. J’évite de conduire.', C.coches(['Je demande', 'J’attends de voir', 'Je conduis si on me dit oui'])], ['Je ne change jamais la dose', 'Prendre la moitié pour pouvoir conduire, c’est mal me soigner **et** risquer d’être endormi.', C.croixTexte(['Demi-dose', 'Sauter une prise'])]
      ]),
      rouge: images('Le triangle rouge', [
        ['Niveau 3 : je ne conduis pas', 'Même si je me sens bien.', pictos(3, C.R, ['Niveau 3', 'Je ne conduis', 'pas du tout'])], ['Mes sensations me trompent', 'Je peux être ralenti sans le remarquer, bien après la prise.', C.arret([['Normal, 50 km/h', 14, 14], ['Sous médicament', 24, 14]], 45)], ['Le médecin dit quand reprendre', 'C’est écrit nulle part sur la boîte : je pose la question.', C.coches(['Je demande la date', 'J’attends son accord'])]
      ]),
      alcool: images('Avec un verre d’alcool', [
        ['Un médicament léger', 'Triangle jaune, niveau 1. Seul, il me gêne peu.', pictos(1, C.J, ['Niveau 1', 'Je lis la notice'])], ['J’ajoute un verre', 'Les deux agissent sur le cerveau. L’envie de dormir devient bien plus forte.', melo(1)], ['Je choisis : l’un ou l’autre', 'Et si j’ai pris les deux, je ne conduis pas.', C.croixTexte(['Médicament + alcool', 'puis volant'])]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Comme un feu : jaune je fais attention, rouge je m’arrête.'], source: source('arrêté du 13 mars 2017 sur le pictogramme des médicaments', 'guide')
  },
  /* ---- Fatigue et attention ---- */
  fatigue: {
    titre: 'La fatigue au volant', resume: 'Pause toutes les deux heures. Si mes yeux se ferment, je m’arrête et je dors vingt minutes : rien d’autre ne marche.',
    films: {
      pause: film('Un long trajet', { ...A, sg: [['CE15e', 60, { lat: 9.4 }]], sortie: 64 }, [
        ['Deux heures que je roule', 'Je me sens bien. C’est justement le moment de s’arrêter.', 'p', 10], ['Je prends la prochaine aire', '10 à 20 minutes : je marche, je bois de l’eau, je mange un peu.', 'd', [[1.75, 50], [3.4, 66], [5.25, 82]], tr1], ['Toutes les deux heures', 'Même sans fatigue. Mon attention baisse avant que je le sente.', 'd', 96, dit({ moi: 'Pause' })]
      ]),
      signes: film('Je m’endors', { ...A, w: 'nuit', vie: 0 }, [
        ['Je bâille, mes yeux piquent', 'J’ai la nuque raide et je bouge sans arrêt. Ce sont les **premiers signes**.', 'p', 10], ['Ma voiture dérive', 'J’ai fermé les yeux quatre secondes. À 130, cela fait plus de 140 mètres.', 'd', [[1.9, 22], [2.8, 34], [3.4, 42]], { trace: ['moi'], ...stop('Je m’endors') }], ['Je m’arrête et je dors 20 minutes', 'Fenêtre ouverte, musique forte, café : ça ne suffit pas. Seul le sommeil marche.', 'd', [[2.4, 50], [1.75, 58], [1.75, 70]], va('Je cherche une aire')]
      ]),
      heures: images('Les heures dangereuses', [
        ['De 2 h à 5 h du matin', 'Mon corps est programmé pour dormir, même si j’ai bien dormi la veille.', C.horloge([[2, 5], [13, 15]])], ['De 13 h à 15 h', 'Le petit creux d’après le repas, surtout s’il était copieux.', C.horloge([[2, 5], [13, 15]])], ['Je choisis mon heure de départ', 'Je pars reposé, et pas après une journée de travail.', C.horloge([[2, 5], [13, 15]])]
      ]),
      alcool: images('Ne pas dormir, c’est comme boire', [
        ['17 heures sans dormir', 'Debout à 7 h, encore debout à minuit.', C.horloge([[2, 5], [13, 15]])], ['Mes réflexes d’une personne à 0,5 g', 'La limite de l’alcool, sans avoir bu une goutte.', C.verres(2)]
      ]),
      vigilance: film('Une route vide', { ...A, face: 0 }, [
        ['Rien ne se passe', 'Autoroute déserte, régulateur allumé. Mes pieds ne font plus rien.', 'p', 10], ['Mon cerveau s’endort', 'Moins j’ai à faire, moins je suis attentif.', 'p', 50], ['Je me donne du travail', 'Mains sur le volant, je regarde mes rétroviseurs, je coupe le régulateur de temps en temps, je fais des pauses.', 'p', 90]
      ]),
      causes: images('Ce qui m’endort au volant', [
        ['Un repas trop copieux', 'Mon corps digère, et j’ai envie de dormir, surtout entre 13 h et 15 h.', causes(0)], ['Une voiture trop chaude', 'Je baisse le chauffage. Un peu d’air frais aide.', causes(1)], ['Une route toute droite', 'Rien à faire, rien à voir : mon attention descend. Parler avec un passager aide à rester éveillé.', causes(2)]
      ]),
      cafe: images('Un café, et je repars ?', [
        ['Je bois mon café', 'Pendant une vingtaine de minutes, il ne se passe rien.', cafe(0)], ['Puis il aide un peu', 'Son effet est limité. Le besoin de dormir est toujours là.', cafe(1)], ['La bonne méthode', 'Je dors d’abord 15 à 20 minutes, garé sur une aire. C’est le sommeil qui répare.', C.coches(['Je m’arrête sur une aire', 'Je dors 20 minutes', 'Je repars quand ça va'])]
      ]),
      trois: images('Trois secondes de sommeil', [
        ['Mes yeux se ferment', 'Juste un instant. À 130 km/h, je fais **36 mètres** par seconde.', trois(1)], ['Un, deux, trois', '36, puis 72, puis 108 mètres. La voiture roule sans conducteur.', trois(3)], ['Je m’arrête au premier bâillement', 'Quand les yeux se ferment tout seuls, il est déjà trop tard.', C.coches(['Je bâille', 'Je prends la prochaine aire', 'Je dors un peu'])]
      ])
    },
    astuce: ['Pour m’en souvenir', '2 heures de route, 20 minutes de pause.'], source: source('sécurité routière, conseils contre la somnolence', 'guide')
  },
  telephone: {
    titre: 'Le téléphone au volant', resume: 'Pas de téléphone en main, rien dans les oreilles. 135 € et 3 points, même arrêté au feu rouge.',
    films: {
      main: film('Au feu rouge aussi', { r: 'x', fx: { S: 'rouge' }, lg: { S: 'feu' } }, [
        ['Le feu est rouge, je suis arrêté', 'J’en profite pour regarder un message ?', 'p', 'ligne'], ['Non : je suis toujours en circulation', 'Un piéton, un vélo, une ambulance peuvent arriver. Au feu ou dans un bouchon, c’est interdit.', 'c', undefined, { dit: { S: 'stop:135 € et 3 points' } }], ['Je peux aussi perdre mon permis', 'Le préfet peut le suspendre jusqu’à 6 mois.', 'c', undefined, { img: 'f:permis' }]
      ]),
      oreilles: images('Les oreilles libres', [
        ['Écouteurs, oreillette, casque', 'Tout est interdit, même d’un seul côté. Seuls les appareils pour mal entendre sont permis.', oreille], ['Le haut-parleur de la voiture', 'Autorisé. Mais mon attention quitte quand même la route.', bouche], ['Le risque est multiplié par 3', 'Ce n’est pas la main qui pose problème, c’est la tête.', effets(['J’entends moins', 'Je regarde moins autour', 'Je freine plus tard'], 'Téléphoner en conduisant')]
      ]),
      message: images('Écrire un message', [
        ['Mes yeux quittent la route', 'Cinq secondes en moyenne pour lire et répondre.', 'f:tel'], ['À 50 km/h, près de 70 mètres', 'Je les parcours les yeux fermés.', secondes], ['Le risque est multiplié par 23', 'J’active le mode conduite : mes amis reçoivent une réponse automatique.', 'f:tel']
      ]),
      gps: images('Régler le GPS', [
        ['Je le règle avant de partir', 'L’adresse, le son, la position de l’écran.', 'f:tel-gps'], ['Je me suis trompé ?', 'Je le laisse recalculer, ou je me gare pour le changer. Un feu rouge ne suffit pas.', 'f:tel-gps']
      ]),
      ecran: images('Une vidéo devant moi', [
        ['Un film pendant que je conduis', 'Interdit dans mon champ de vision, même si je dis que je ne regarde pas.', 'f:tel-video'], ['3 points et l’écran peut être saisi', 'L’amende va jusqu’à 1 500 €. Seuls le GPS et les aides à la conduite sont permis.', C.points(12, 3, '3 points perdus')]
      ]),
      manger: images('Manger, se maquiller, chercher un objet', [
        ['Aucun article ne parle de sandwich', 'Mais la loi dit que je dois pouvoir faire **toutes** mes manœuvres sans attendre.', effets(['Une main occupée', 'Les yeux ailleurs', 'Des miettes, un geste brusque'], 'Manger au volant')], ['Un agent peut me sanctionner', '35 €. Je mange pendant la pause.', C.coches(['Je m’arrête', 'Je mange', 'Je repars'])]
      ]),
      emotion: images('Une forte émotion', [
        ['Une dispute, une mauvaise nouvelle', 'Je conduis, mais ma tête est ailleurs.', effets(['Je regarde sans voir', 'Mes gestes sont brusques', 'Je m’énerve vite'], 'Conduire sous le coup d’une émotion')], ['Je laisse le volant', 'Ou j’attends que ça passe. Dix minutes de marche changent tout.', C.coches(['J’attends un peu', 'Ou quelqu’un d’autre conduit'])]
      ]),
      retenu: images('Téléphone et autre infraction', [
        ['Deux fautes en même temps', 'Téléphone en main **et** un feu grillé, un excès de vitesse ou un piéton oublié.', 'f:tel'], ['Mon permis est retenu sur place', 'Jusqu’à 72 heures. Je ne repars pas au volant.', C.carte('Permis retenu', ['72 heures', 'je ne conduis plus'], C.R)], ['Puis le préfet décide', 'Il peut le suspendre jusqu’à 6 mois. Et je perds les points des deux infractions.', C.points(12, 7, 'Feu rouge : 4. Téléphone : 3.')]
      ]),
      montre: images('Un message sur ma montre', [
        ['Elle vibre', 'Je ne tiens rien en main. Est-ce que ça change quelque chose ?', montre], ['Mes yeux quittent la route', 'Lire quelques mots, c’est 2 secondes. À 50 km/h, 28 mètres sans regarder.', regard2], ['Je lirai plus tard', 'Une fois garé. Et j’active le mode conduite, sur la montre aussi.', montre]
      ]),
      enfant: film('Un enfant pleure derrière', { ...camp, v: [['voiture', 'rouge', 1, 44]] }, [
        ['Il pleure, je veux me retourner', 'La route est droite. « Juste un instant. »', 'p', { moi: [[1.75, 6]], 0: [[1.75, 48]] }], ['2 secondes à 90 : 50 mètres', 'Pendant ce temps, celui de devant a pu freiner.', 'd', { moi: [[1.75, 14]], 0: [[1.75, 48]] }, { sol: [[.2, 3.3, 14, 44, R, '50 m sans voir']], ...stop('Je ne regarde plus') }], ['Un passager s’en occupe', 'Ou je m’arrête dès que je peux le faire en sécurité. Hors de la route, puis je me retourne.', 'd', { moi: [[2.6, 24], [4.9, 32], [5, 35]], 0: [[1.75, 80]] }, { trace: ['moi'], dit: { moi: 'va:Je m’arrête' } }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Parler : risque × 3. Écrire : risque × 23.'], source: source('articles R412-6, R412-6-1 et R412-6-2', 'tel')
  },
  /* ---- Distances d'arrêt, regard ---- */
  arret: {
    titre: 'La distance d’arrêt', resume: 'Avant de freiner, je roule encore une seconde. Distance d’arrêt = réaction + freinage.',
    films: {
      cinquante: film('Un enfant à 50 km/h', { ...ville, o: [['pieton', 'rouge', 6, -36.5, 90, { enfant: 1 }]], face: 0 }, [
        ['Il descend du trottoir', 'Je le vois. Mon pied est encore sur l’accélérateur.', large, { moi: [[1.75, 4]], o0: [[2, -36.5]] }, dit({ o0: 'Enfant' })],
        ['1 seconde pour réagir : 14 mètres', 'Mon cerveau comprend, mon pied bouge. La voiture, elle, **n’a pas encore ralenti**.', large, { moi: [[1.75, 18]] }, { sol: [[.2, 3.3, 6, 20, J, '']], dit: { moi: 'Réaction : 14 m' }, allure: { moi: 'cst' }, ms: { moi: 1000 } }],
        ['Puis je freine : 14 mètres', 'Sur route sèche, avec de bons pneus.', large, { moi: [[1.75, 32]] }, { sol: [[.2, 3.3, 6, 20, J, ''], [.2, 3.3, 20, 34, R, '']], dit: { moi: 'Freinage : 14 m' }, ms: { moi: 2000 }, allure: { moi: 'sort' } }],
        ['28 mètres en tout', 'La longueur de six voitures.', large, undefined, { sol: [[.2, 3.3, 6, 20, J, ''], [.2, 3.3, 20, 34, R, '']], dit: { moi: 'stop:28 m en tout' } }]
      ]),
      vitesses: images('Plus vite, beaucoup plus long', [
        ['À 50 km/h : 28 mètres', '14 de réaction, 14 de freinage.', C.arret([['50 km/h', 14, 14]])], ['À 80 km/h : 57 mètres', '22 de réaction, 35 de freinage. **Deux fois plus** qu’à 50.', C.arret([['50 km/h', 14, 14], ['80 km/h', 22, 35]])], ['À 130 km/h : 129 mètres', '36 de réaction, 93 de freinage. Plus long qu’un terrain de football.', C.arret([['50 km/h', 14, 14], ['80 km/h', 22, 35], ['130 km/h', 36, 93]], 132)]
      ]),
      double: images('Deux fois plus vite, quatre fois plus de freinage', [
        ['De 50 à 100 km/h', 'Je double ma vitesse.', C.arret([['50 km/h', 14, 14]], 90)], ['La réaction double : 14, puis 28', 'Je roule deux fois plus vite pendant la même seconde.', C.arret([['50 km/h', 14, 14], ['100 km/h', 28, 55]], 90)], ['Le freinage est multiplié par 4', 'De 14 à environ 55 mètres. C’est pour cela que quelques kilomètres-heure de moins changent tout.', C.arret([['50 km/h', 14, 14], ['100 km/h', 28, 55]], 90)]
      ]),
      quoi: images('Ce qui allonge quoi', [
        ['Moi : la réaction', 'Alcool, fatigue, téléphone. La voiture va bien, c’est moi qui suis lent.', C.arret([['En forme', 14, 14], ['Fatigué ou distrait', 28, 14]], 45)], ['La voiture et la route : le freinage', 'Pluie, pneus usés, freins usés, descente.', C.arret([['Route sèche', 14, 14], ['Route mouillée', 14, 28]], 45)], ['La vitesse : les deux', 'C’est la seule chose que je peux changer tout de suite.', C.arret([['30 km/h', 8, 5], ['50 km/h', 14, 14]], 45)]
      ]),
      fatigue: images('Fatigué, je réagis plus tard', [
        ['Reposé : 1 seconde', 'À 90 km/h, je fais 25 mètres pendant cette seconde.', C.arret([['Reposé, 90 km/h', 25, 45], ['Fatigué, 90 km/h', 50, 45]], 105)], ['Fatigué : 2 secondes', 'Donc 50 mètres avant même de toucher le frein.', C.arret([['Reposé, 90 km/h', 25, 45], ['Fatigué, 90 km/h', 50, 45]], 105)], ['25 mètres de plus', 'Le freinage, lui, n’a pas changé. C’est toute la place qui manquait pour éviter le choc.', C.arret([['Reposé, 90 km/h', 25, 45], ['Fatigué, 90 km/h', 50, 45]], 105)]
      ]),
      pluie: images('Freiner sur une route mouillée', [
        ['Je réagis aussi vite', 'La partie jaune est la même, sec ou mouillé.', C.arret([['Sec, 80 km/h', 22, 35], ['Mouillé, 80 km/h', 22, 70]], 110)], ['Mais je glisse plus longtemps', 'Le pneu accroche moins. La partie rouge peut **doubler**.', C.arret([['Sec, 80 km/h', 22, 35], ['Mouillé, 80 km/h', 22, 70]], 110)], ['L’ABS ne raccourcit pas tout', 'Il me laisse tourner le volant en freinant. Il ne rend pas la route moins glissante. Je ralentis avant.', 'v:abs']
      ])
    },
    astuce: ['Pour m’en souvenir', 'Le premier chiffre de la vitesse × 3 donne la réaction : à 50, 5 × 3 = 15 mètres environ.'], pieges: [['L’erreur classique', 'Oublier la réaction. À 50, la moitié de la distance passe avant que je touche le frein.']], source: source('sécurité routière, distances d’arrêt', 'guide')
  },
  regard: {
    titre: 'Où poser son regard', resume: 'Loin devant, puis les côtés, puis les rétroviseurs. Et je tourne la tête pour l’angle mort.',
    films: {
      loin: film('Regarder loin', { ...ville, pk: 1, v: [['voiture', 'gris', 0, 22], ['voiture', 'rouge', 1, 58, { stop: 1 }]], zb: 44 }, [
        ['Je fixe la voiture juste devant', 'Je découvre tout au dernier moment.', 'p', 4], ['Je lève les yeux', 'Tout au fond : des feux stop, un passage piéton. J’ai le temps de ralentir en douceur.', 'p', { moi: [[1.75, 14]] }, dit({ 1: 'Ça freine' })], ['Je balaie les côtés', 'Portières, piétons, sorties de garage.', ['pov', 14], { moi: [[1.75, 20]] }], ['Un coup d’œil derrière', 'Rétroviseur, toutes les quelques secondes, et toujours avant de freiner.', 'retro']
      ]),
      champ: images('La vitesse rétrécit la vue', [
        ['À 40 km/h : 100 degrés', 'Je vois les trottoirs et ce qui arrive des côtés.', C.champ(40, 100)], ['À 70 km/h : 75 degrés', 'Les bords commencent à disparaître.', C.champ(70, 75)], ['À 130 km/h : 30 degrés', 'Je ne vois plus qu’un tunnel devant moi. Les gens sur les côtés n’existent plus.', C.champ(130, 30)]
      ]),
      mort: film('L’angle mort', { ...ville, nl: 2, el: 1, v: [['voiture', 'rouge', 2, -16]] }, [
        ['Dans le rétroviseur, elle est là', 'Une voiture arrive à ma gauche.', 'retroG', { moi: [[1.75, 6]], 0: [[-1.75, -4]] }], ['Elle disparaît du miroir', 'Pourtant elle est à côté de moi. Cette zone que le miroir ne montre pas, c’est l’**angle mort**.', 'c', { moi: [[1.75, 16]], 0: [[-1.75, 14]] }, { sol: [[-3.4, -.2, 11, 17, R, 'Angle mort']] }], ['Je tourne la tête', 'Une demi-seconde, par-dessus l’épaule, avant de changer de voie ou de direction.', 'c', { moi: [[1.75, 24]], 0: [[-1.75, 42]] }]
      ]),
      vue: images('Bien voir', [
        ['5 sur 10 avec les deux yeux', 'C’est le minimum pour le permis B, avec ou sans lunettes.', lettres(1)], ['Ma vue baisse sans prévenir', 'Si les panneaux deviennent flous au loin, je consulte.', lettres(0)], ['Mon permis dit « lunettes »', 'Un code l’écrit au dos (01). Conduire sans : 135 € et 3 points.', C.points(12, 3, '3 points perdus')]
      ]),
      indices: film('Une voiture garée va partir', { ...ville, pk: 1, v: [['voiture', 'gris', 0, 20], ['voiture', 'rouge', 0, 27, { cl: '' }], ['voiture', 'noir', 0, 34]] }, [
        ['Je longe des voitures garées', 'Je ne regarde pas les carrosseries, je cherche des **indices**.', 'p', 4], ['Un moteur tourne, une roue est braquée', 'Une fumée, une tête au volant, des feux allumés : elle va partir, même sans clignotant.', 'c', 12, dit({ 1: 'Roue braquée' })], ['Elle sort devant moi', 'J’avais ralenti et je m’étais écarté. Une portière aurait pu s’ouvrir aussi.', 'c', { moi: [[1.2, 14]], 1: [[3.4, 31], [1.75, 38], [1.75, 46]] }, dit({ moi: 'stop:Je freine', 1: 'Elle part' })]
      ]),
      soleil: images('Le soleil bas en face', [
        ['Je ne vois presque plus rien', 'Le matin et le soir, le soleil est juste au-dessus de la route.', soleil(0)], ['Pare-soleil baissé, pied levé', 'Je ralentis et je laisse plus de place. Un piéton peut être caché dans la lumière.', soleil(0)], ['Un pare-brise propre', 'Chaque trace brille et multiplie l’éblouissement. Je le lave dehors **et** dedans.', C.essuie(1)]
      ]),
      soleilDos: images('Le soleil dans mon dos', [
        ['Moi, je vois très bien', 'Tout est éclairé devant moi. Je crois que les autres me voient aussi bien.', soleil(1)], ['Eux ont le soleil dans les yeux', 'Celui qui arrive en face, ou qui veut tourner, ne me distingue pas.', soleil(1)], ['J’allume mes feux', 'Croisement, même en plein jour. Et je me méfie : il peut tourner devant moi.', 'v:croisement']
      ]),
      lunettes: images('Quelles lunettes de soleil ?', [
        ['Un chiffre de 0 à 4', 'Il dit combien de lumière elles arrêtent. Il est écrit à l’intérieur de la branche.', lunettes()], ['3 au maximum', 'C’est le bon choix en plein soleil.', lunettes('ok')], ['4 : jamais pour conduire', 'Faites pour la haute montagne. Elles arrêtent plus de 9 dixièmes de la lumière : je ne verrais plus un feu ou un piéton à l’ombre.', lunettes(4)]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Loin, côtés, miroirs, loin.'], source: source('articles R412-6 et R412-10 ; arrêté du 28 mars 2022', 'guide')
  }
};
