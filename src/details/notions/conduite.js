// Lignes au sol, vitesse, distances, dépasser, croiser, se garer. R412-12 à R412-22, R413-2 à R413-19, R414-1 à R414-16, R417-1 à R417-12.
import { source } from '../sources.js';
import { film, images } from '../signes.js';
const camp = { r: 'r', env: 'camp', face: 0, dev: 0 }, ville = { r: 'r', env: 'ville', face: 0, dev: 0 }, auto = { r: 'r', env: 'auto', dev: 0 };
const tr = { trace: ['moi'] }, R = 0xd5202a, O = 0xf08a00, V = 0x1c9a50, B = 0x3f7fe0, J = 0xffd21f;
const stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } }), dit = (o, plus) => ({ dit: o, ...plus });
const gare = [['voiture', 'gris', 0, 16], ['voiture', 'noir', 0, 37]], place = [[1.75, 17], [4.2, 25], [4.6, 28], [4.6, 29]], ZOOM = { p: [-3.5, 3.6, -9], v: [4.4, .7, .5], f: 40 };
// Un dépassement complet : je me décale, je longe, je me rabats. d : distance du véhicule dépassé au départ.
const double = (a, b, l = -1.75) => [[1.2, a + 4], [l, a + 12], [l, b - 12], [1.2, b - 4], [1.75, b], [1.75, b + 4]];

export default {
  /* ---- Lignes ---- */
  ligne: {
    titre: 'Les lignes au milieu de la route', resume: 'Ligne continue : je ne la touche pas. Ligne en pointillés : je peux la franchir si c’est sans danger.',
    films: {
      continue: film('Ligne continue', { ...camp, axe: 'c', v: [['camion', 'gris', 1, 24], ['voiture', 'rouge', -1, 82]] }, [
        ['La ligne est pleine', 'Elle fait comme un mur entre les deux sens.', 'p', 3],
        ['Le camion est lent, je reste derrière', 'Même si je ne vois personne en face : la ligne est là parce qu’on voit mal plus loin.', 'd', { moi: [[1.75, 12]], 0: [[1.75, 32]] }, stop('Je reste')],
        ['Quelqu’un arrivait', 'Si j’avais dépassé, nous serions face à face.', 'd', { 0: [[1.75, 38]], 1: [[-1.75, 26]] }, stop('Je reste')]
      ]),
      velo: film('L’exception : un vélo', { ...camp, axe: 'c', v: [['velo', 'vert', 1, 20, { lat: 2.7 }]] }, [
        ['Un cycliste devant moi', 'La ligne est continue. Normalement, je ne la touche pas.', 'p', 4],
        ['Je regarde loin', 'La loi me laisse **chevaucher** la ligne pour lui, si je vois assez loin devant et que personne n’arrive.', 'd', { moi: [[1.75, 10]], 0: [[2.7, 24]] }],
        ['Je laisse 1,50 mètre', 'Je me décale franchement. S’il vacille ou évite un trou, je ne le touche pas.', 'd', { moi: [[-.4, 18], [-1.1, 26], [-1.1, 36], [1.2, 46], [1.75, 50], [1.75, 54]], 0: [[2.7, 34]] }, tr]
      ]),
      mienne: film('Pointillés de mon côté', { ...camp, axe: 'md', v: [['camion', 'gris', 1, 24]] }, [
        ['Deux lignes côte à côte', 'Une pleine, une en pointillés. Je regarde seulement **la plus proche de moi**.', 'p', 3],
        ['La mienne est en pointillés', 'Je peux dépasser. Ceux d’en face, eux, ont la ligne pleine.', 'd', { moi: [[1.75, 8]], 0: [[1.75, 26]] }, va('Je peux')],
        ['Je dépasse et je reviens', 'Je dois être rentré avant que ma ligne devienne pleine.', 'd', { moi: double(8, 62), 0: [[1.75, 40]] }, tr]
      ]),
      autre: film('Pleine de mon côté', { ...camp, axe: 'mc', v: [['camion', 'gris', 1, 24], ['voiture', 'rouge', -1, 70]] }, [
        ['Deux lignes côte à côte', 'Je regarde la plus proche de moi.', 'p', 3],
        ['La mienne est pleine', 'Je ne dépasse pas. C’est au tour de ceux d’en face de pouvoir le faire.', 'd', { moi: [[1.75, 12]], 0: [[1.75, 34]], 1: [[-1.75, 44]] }, stop('Je reste')]
      ]),
      fleches: film('Les flèches au sol', { ...camp, axe: 'a', v: [['camion', 'gris', 1, 30]] }, [
        ['Des flèches courbées vers la droite', 'Peintes au milieu de la route, elles me disent : rabats-toi.', 'p', 3],
        ['Une ligne pleine arrive', 'Après les flèches, je n’aurai plus le droit de franchir.', 'd', { moi: [[1.75, 14]], 0: [[1.75, 38]] }],
        ['Je ne commence pas à dépasser', 'Et si j’étais en train de le faire, je rentre tout de suite.', 'd', { moi: [[1.75, 30]], 0: [[1.75, 54]] }, stop('Je reste')]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Deux lignes ? Je lis celle qui est de mon côté, comme si l’autre n’existait pas.'],
    pieges: [['Franchir ou chevaucher', 'Franchir, c’est passer entièrement de l’autre côté : 3 points. Chevaucher, c’est mordre avec deux roues : 1 point.'], ['Tourner à gauche aussi', 'Je ne coupe pas une ligne pleine pour entrer dans un garage ou un parking.']],
    sanction: 'Franchir une ligne continue coûte 135 € et 3 points.', source: source('articles R412-19, R412-20 et R414-4', 'points')
  },
  jaune: {
    titre: 'Les lignes jaunes du trottoir', resume: 'Jaune pleine : je ne m’arrête pas du tout. Jaune en pointillés : je peux m’arrêter un instant, pas laisser ma voiture.',
    films: {
      pleine: film('Jaune pleine', { ...ville, bj: 'c', nu: 1 }, [['Le bord du trottoir est jaune', 'La ligne est pleine, sans trous.', 'p', 4], ['Ni arrêt, ni stationnement', 'C’est comme le panneau bleu avec la croix rouge. Je continue.', 'd', 24, stop('Je continue')]]),
      trous: film('Jaune en pointillés', { ...ville, bj: 'd', nu: 1 }, [['Des traits jaunes, avec des trous', 'La règle est plus souple.', 'p', 4], ['Je peux déposer quelqu’un', 'Un arrêt court, en restant au volant ou tout près.', 'd', [[1.75, 16], [2.4, 23], [2.5, 27]], { trace: ['moi'], dit: { moi: 'Arrêt court' } }], ['Je ne laisse pas ma voiture', 'C’est comme le panneau bleu avec une seule barre.', 'd', [[1.8, 38], [1.75, 44]], tr]])
    },
    astuce: ['Pour m’en souvenir', 'Pleine comme un mur : rien. Avec des trous : il reste un petit droit, celui de s’arrêter.'],
    panneaux: [['B6d', 'La même règle que la ligne pleine.'], ['B6a1', 'La même règle que les pointillés.']], source: source('instruction interministérielle sur la signalisation routière, 7e partie')
  },
  traits: {
    titre: 'Les longs traits de l’autoroute', resume: 'À droite, de longs traits blancs séparent ma voie de la bande d’arrêt d’urgence. Ils servent aussi à mesurer ma distance.',
    films: {
      bau: film('La bande d’arrêt d’urgence', { ...auto, v: [['voiture', 'jaune', 0, 44, { cl: 'W' }]] }, [
        ['De longs traits à droite', 'Chacun mesure 39 mètres. Derrière, c’est la bande d’arrêt d’urgence.', 'p', 3],
        ['Elle sert aux pannes et aux secours', 'Je n’y roule jamais, même dans un bouchon.', 'd', 26, { sol: [[3.7, 6.3, 6, 40, R, 'Interdit d’y rouler']] }]
      ]),
      deux: film('Deux traits d’écart', { ...auto, bauD: -52, v: [['voiture', 'rouge', 1, 92]] }, [
        ['Je suis une voiture', 'À 130 km/h, il me faut beaucoup de place.', { p: [13, 27, 28], v: [2.5, 0, -40], f: 46 }, 0],
        ['Un seul trait : danger', 'Un trait et un vide font 52 mètres. C’est trop court à cette vitesse.', { p: [13, 27, 28], v: [2.5, 0, -40], f: 46 }, { 0: [[1.75, 46]] }, { sol: [[.2, 3.3, 3, 41, R, 'Trop près']] }],
        ['Deux traits : sécurité', 'Deux traits et le vide entre eux : environ 90 mètres. J’ai au moins 2 secondes.', { p: [13, 27, 28], v: [2.5, 0, -40], f: 46 }, { 0: [[1.75, 94]] }, { sol: [[.2, 3.3, 3, 89, V, '2 traits']] }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Un trait, danger. Deux traits, sécurité.'], source: source('articles R412-8, R412-12 et R412-22', 'guide')
  },
  directions: {
    titre: 'Les couleurs des directions', resume: 'La couleur du panneau dit quel genre de route il annonce. La petite étiquette dit son numéro.',
    films: {
      fonds: images('La couleur du fond', [['Bleu : autoroute', 'Je vais entrer sur une autoroute.', 'p:D_AUTO'], ['Vert : grandes villes', 'Les grands trajets, par des routes importantes.', 'p:D_VERT'], ['Blanc : tout près', 'Les villages et les quartiers proches.', 'p:D_BLANC'], ['Jaune : temporaire', 'Une déviation, le temps de travaux.', 'p:KD42']]),
      numeros: images('Le numéro de la route', [['Rouge : A ou N', 'A pour autoroute, N pour nationale.', 'p:E42'], ['Jaune : D', 'Une route départementale.', 'p:E43'], ['Vert : E', 'Un itinéraire européen, qui traverse plusieurs pays.', 'p:E45']])
    },
    astuce: ['Pour m’en souvenir', 'Bleu comme le grand axe rapide, vert comme le grand voyage, blanc comme la maison d’à côté.'], source: source('instruction interministérielle sur la signalisation routière, 5e partie')
  },
  /* ---- Vitesse ---- */
  limites: {
    titre: 'Les vitesses maximales', resume: 'Sans panneau, la vitesse dépend de la route : 50 en ville, 80 sur route, 110 avec un terre-plein, 130 sur autoroute.',
    films: {
      ville: film('En ville : 50', ville, [['Des maisons, des trottoirs', 'J’ai passé le panneau avec le nom de la ville.', 'p', 4], ['50 km/h au plus', 'La mairie peut choisir 30, ou 70 sur de grandes avenues. Un panneau me le dit.', 'd', 24, dit({ moi: '50' })]]),
      route: film('Sur route : 80', camp, [['Une voie dans chaque sens', 'Seule une ligne me sépare de ceux d’en face.', 'p', 4], ['80 km/h au plus', 'Certaines routes sont à 90 : dans ce cas, un panneau l’écrit.', 'd', 30, dit({ moi: '80' })]]),
      separee: film('Avec un terre-plein : 110', { r: 'r', env: 'camp', nl: 2, opp: 2, sep: 1, dev: 0 }, [['Un muret ou de l’herbe au milieu', 'Personne ne peut arriver en face sur ma chaussée.', 'p', 4], ['110 km/h au plus', 'Ce n’est pas le nombre de voies qui compte, c’est la **séparation** au milieu.', 'd', 34, dit({ moi: '110' })]]),
      autoroute: film('Sur autoroute : 130', auto, [['Le panneau bleu avec le pont', 'Pas de croisement, pas de piétons, pas de vélos.', 'p', 4], ['130 km/h au plus', 'Par beau temps, avec plus de trois ans de permis.', 'd', 40, dit({ moi: '130' })]]),
      pluie: film('Quand il pleut', { ...auto, w: 'pluie' }, [['Mes essuie-glaces tournent', 'La route est mouillée : je freine moins bien et je vois moins loin.', 'p', 4], ['110 au lieu de 130', 'Et 100 au lieu de 110 sur les routes avec un terre-plein.', 'd', 40, dit({ moi: '110' })], ['80 reste 80, 50 reste 50', 'Là, la limite ne baisse pas. Mais je ralentis quand même si l’eau s’accumule.', 'p', 52]]),
      brouillard: film('Moins de 50 mètres', { ...auto, w: 'brouillard', vis: 48 }, [['Je ne vois plus loin', 'Si je vois à peine un trait et demi de la bande de droite, c’est moins de 50 mètres.', 'p', 4], ['50 km/h partout', 'En ville, sur route, et même sur autoroute.', 'd', 22, dit({ moi: '50' })], ['J’allume le brouillard arrière', 'Avec les feux de croisement. Ce feu rouge très fort me rend visible de loin. Je l’éteins dès que je revois bien.', 'd', undefined, { img: 'v:brouAR' }]]),
      probatoire: film('Jeune permis', { ...auto, moi: ['voiture', 'bleu', { A: 1 }] }, [['Le A à l’arrière de ma voiture', 'Je suis en période probatoire : trois ans, ou deux après la conduite accompagnée.', { p: [-1.6, 2.6, 7], v: [1.7, .7, 0], f: 40 }, 2], ['110 au lieu de 130', '100 au lieu de 110, et 80 là où les autres roulent à 90.', 'd', 40, dit({ moi: '110' })]]),
      lent: film('Trop lent, c’est interdit', { ...auto, el: 3, v: [['voiture', 'rouge', 3, -30]] }, [['Je roule à 60 sur la voie de gauche', 'Ceux qui arrivent derrière sont deux fois plus rapides.', 'd', { moi: [[-5.25, 14]], 0: [[-5.25, -3]] }, stop('Trop lent')], ['80 km/h au moins à gauche', 'Quand ça roule bien et qu’il fait beau. Sinon, je reviens à droite.', 'd', { moi: [[-4, 22], [-1.75, 34], [-1.75, 40]], 0: [[-5.25, 60]] }, tr]])
    },
    astuce: ['Pour m’en souvenir', '50, 80, 110, 130. Sous la pluie, seules les deux plus grandes baissent : 100 et 110.'],
    pieges: [['L’erreur classique', 'Voir deux voies dans mon sens et rouler à 110. Sans séparation au milieu, c’est 80 ou 90.'], ['Un maximum, pas un objectif', 'Je roule moins vite dès que la route, le temps ou les gens autour le demandent.']], source: source('articles R413-2 à R413-5', 'vitesse')
  },
  exces: {
    titre: 'Dépasser la limite : ce que ça coûte', resume: 'Plus je dépasse, plus je perds de points. À partir de 50 km/h de trop, ce n’est plus une amende : c’est un délit.',
    films: { bareme: images('Le barème', [
      ['Moins de 20 km/h de trop', '1 point, et 0 si je dépasse de moins de 5 km/h. 135 € là où la limite est de 50 ou moins, 68 € ailleurs.', ECHELLE(0)], ['De 20 à 29', '2 points et 135 €.', ECHELLE(1)], ['De 30 à 39', '3 points et 135 €. Le permis peut être suspendu.', ECHELLE(2)], ['De 40 à 49', '4 points et 135 €. La suspension est fréquente.', ECHELLE(3)], ['50 ou plus', '**Un délit** : 6 points, jusqu’à 3 mois de prison et 3 750 € d’amende. La voiture peut être saisie.', ECHELLE(4)]
    ]) },
    astuce: ['Pour m’en souvenir', 'De 20 en 50, chaque dizaine ajoute un point : 2, 3, 4. Puis tout bascule : 6.'],
    pieges: [['Ce qui a changé', 'Depuis le 29 décembre 2025, dépasser de 50 km/h ou plus est un délit dès la première fois.']], source: source('articles L413-1 et R413-14', 'vitesse')
  },
  adapter: {
    titre: 'Adapter ma vitesse', resume: 'Le panneau donne un maximum. La bonne vitesse, c’est celle qui me laisse le temps de m’arrêter.',
    films: { ecole: film('Une rue, trois vitesses', { ...ville, pk: 1, pi: 'g', v: [['voiture', 'gris', 0, 22], ['voiture', 'noir', 0, 27.6], ['voiture', 'blanc', 0, 33.2]], o: [['pieton', 'rouge', 6, -30.3, 270, { enfant: 1 }]] }, [
      ['La limite est à 50', 'Mais des voitures garées me cachent le trottoir.', 'p', 4],
      ['Quelqu’un peut sortir de là', 'À 50 km/h, il me faut environ 28 mètres pour m’arrêter.', 'd', 8, { sol: [[.2, 3.3, 10.5, 38, R, '28 m à 50']] }],
      ['À 30, je peux m’arrêter', 'Il me faut environ 13 mètres. Je ralentis et je m’écarte des voitures garées.', 'd', { moi: [[1.3, 16]], o0: [[2.2, -30.3]] }, { sol: [[-.2, 2.9, 18.5, 29, V, '13 m à 30']], dit: { o0: 'Enfant' } }]
    ]) },
    astuce: ['Pour m’en souvenir', 'Je me demande : si quelque chose surgit là, est-ce que je m’arrête avant ?'],
    pieges: [['Quand ralentir', 'Pluie, nuit, brouillard, virage, enfants, travaux, bouchon, voitures garées : dans tous ces cas, je roule sous la limite.']], source: source('article R413-17', 'vitesse')
  },
  distance: {
    titre: 'La distance de sécurité', resume: 'Entre la voiture de devant et moi, je laisse au moins 2 secondes. Pas une distance fixe : du temps.',
    films: {
      secondes: film('Compter 2 secondes', { ...camp, sg: [['B14_80', 40]], v: [['voiture', 'rouge', 1, 26]] }, [
        ['Je choisis un repère', 'Un panneau, un arbre ou un pont.', 'd', { moi: [[1.75, -4]], 0: [[1.75, 22]] }, dit({ 0: 'Elle' }, { de: { moi: [1.75, -12], 0: [1.75, 14] } })],
        ['Elle passe devant le repère', 'Je commence à compter : « un, deux ».', 'd', { moi: [[1.75, 14]], 0: [[1.75, 40]] }, { dit: { 0: '0 seconde' }, allure: { moi: 'cst', 0: 'cst' } }],
        ['J’y arrive après « deux »', 'C’est bon. Si j’arrive avant, je suis trop près : je lève le pied.', 'd', { moi: [[1.75, 40]], 0: [[1.75, 66]] }, { dit: { moi: 'va:2 secondes' }, allure: { moi: 'cst', 0: 'cst' }, ms: { moi: 2000, 0: 2000 } }]
      ]),
      cinquante: film('À 50 : 28 mètres', { ...ville, v: [['voiture', 'rouge', 1, 32]] }, [['Je roule à 50 km/h', 'J’avance de 14 mètres chaque seconde.', 'd', 0, { sol: [[.2, 3.3, 2.5, 16, O, '1 s : 14 m']] }], ['Deux secondes : 28 mètres', 'Soit environ six voitures garées à la file.', 'd', 0, { sol: [[.2, 3.3, 2.5, 16, O, '1 s : 14 m'], [.2, 3.3, 16, 29.8, V, '2 s : 28 m']] }]]),
      centtrente: film('À 130 : 72 mètres', { ...auto, v: [['voiture', 'rouge', 1, 76.5]] }, [['Je roule à 130 km/h', 'J’avance de 36 mètres chaque seconde.', { p: [11, 22, 20], v: [2.2, 0, -34], f: 46 }, 0, { sol: [[.2, 3.3, 2.5, 38.5, O, '1 s : 36 m']] }], ['Deux secondes : 72 mètres', 'Plus de la moitié d’un terrain de football.', { p: [11, 22, 20], v: [2.2, 0, -34], f: 46 }, 0, { sol: [[.2, 3.3, 2.5, 38.5, O, '1 s : 36 m'], [.2, 3.3, 38.5, 74.3, V, '2 s : 72 m']] }]]),
      freine: film('Pourquoi 2 secondes ?', { ...camp, v: [['voiture', 'rouge', 1, 34]] }, [
        ['La voiture de devant freine', 'Il me faut environ 1 seconde pour réagir. Pendant ce temps, je continue à la même vitesse.', 'd', { moi: [[1.75, 20]], 0: [[1.75, 46]] }, { dit: { 0: 'stop:Elle freine', moi: 'Je réagis' }, allure: { moi: 'cst', 0: 'sort' } }],
        ['Puis je freine à mon tour', 'J’ai encore de la place. Avec une seule seconde d’écart, je lui rentrais dedans.', 'd', { moi: [[1.75, 38]] }, { dit: { moi: 'va:Arrêté à temps', 0: 'Arrêtée' }, allure: { moi: 'sort' } }]
      ]),
      pluie: film('Sous la pluie', { ...camp, w: 'pluie', v: [['voiture', 'rouge', 1, 46]] }, [['La route est mouillée', 'Je mets beaucoup plus de mètres pour m’arrêter.', 'p', 2], ['Je compte 3 secondes ou plus', 'Je laisse aussi moins d’éclaboussures sur mon pare-brise.', 'd', { moi: [[1.75, 6]], 0: [[1.75, 60]] }, { sol: [[.2, 3.3, 8.5, 50, V, '3 secondes']] }]]),
      caravane: film('Avec une caravane', { ...camp, att: 'caravane', v: [['voiture', 'rouge', 1, 46]] }, [['Je suis plus lourd', 'La caravane me pousse quand je freine.', { p: [-8, 6, 9], v: [1.7, .6, 3], f: 44 }, 0], ['J’augmente la distance', 'Hors agglomération, un ensemble de plus de 7 mètres laisse au moins 50 mètres.', 'd', { moi: [[1.75, 4]], 0: [[1.75, 60]] }, { sol: [[.2, 3.3, 6.5, 56, V, '50 m au moins']] }]])
    },
    astuce: ['Pour m’en souvenir', 'Je prends la vitesse, j’enlève le dernier chiffre, je multiplie par 6. À 50 : 5 x 6 = 30 mètres. À 130 : 13 x 6 = 78 mètres.'],
    pieges: [['L’erreur classique', 'Garder toujours le même écart. À 130, il me faut presque trois fois plus de mètres qu’à 50.'], ['Quelqu’un se glisse devant moi', 'Je lève le pied et je refais l’écart. Je perds deux secondes, pas plus.']],
    sanction: 'Ne pas respecter la distance coûte 135 € et 3 points.', source: source('article R412-12', 'points')
  },
  /* ---- Dépasser et croiser ---- */
  depasser: {
    titre: 'Dépasser sans danger', resume: 'Je dépasse seulement si j’en ai le droit, si je vois loin, et si je peux revenir sans gêner personne.',
    films: {
      etapes: film('Étape par étape', { ...camp, v: [['camion', 'gris', 1, 26]] }, [
        ['Ai-je le droit ?', 'Pas de ligne pleine de mon côté, pas de panneau d’interdiction.', 'p', { moi: [[1.75, 6]], 0: [[1.75, 30]] }],
        ['Est-ce libre devant ?', 'La voie d’en face doit être vide très loin.', 'd', { moi: [[1.75, 12]], 0: [[1.75, 34]] }, { sol: [[-3.3, -.2, 14, 70, B, 'Libre ?']] }],
        ['Est-ce libre derrière ?', 'Rétroviseurs, puis je tourne la tête : quelqu’un me dépasse peut-être déjà.', 'retroG'],
        ['Je clignote et je me décale', 'Je ne colle pas le camion : je pars de loin.', 'd', { moi: [[.8, 20], [-1.75, 28], [-1.75, 34]], 0: [[1.75, 44]] }, tr],
        ['Je me rabats', 'Quand je vois le camion en entier dans mon rétroviseur du milieu.', 'd', { moi: [[-1.75, 58], [1, 68], [1.75, 74], [1.75, 78]], 0: [[1.75, 54]] }, tr]
      ]),
      face: film('Quelqu’un arrive en face', { ...camp, v: [['camion', 'gris', 1, 26], ['voiture', 'rouge', -1, 96]] }, [
        ['Un point rouge, au loin', 'Il paraît petit et lent. Mais nos deux vitesses s’ajoutent.', 'p', { moi: [[1.75, 6]], 0: [[1.75, 30]] }],
        ['À 80 chacun, ça va très vite', 'Nous nous rapprochons de plus de 40 mètres chaque seconde.', 'd', { moi: [[1.75, 14]], 0: [[1.75, 38]], 1: [[-1.75, 46]] }, dit({ moi: 'stop:Je reste', 1: 'Elle arrive' })],
        ['J’attends qu’elle passe', 'Un dépassement dure souvent 10 secondes. Je n’avais pas le temps.', 'd', { moi: [[1.75, 24]], 0: [[1.75, 48]], 1: [[-1.75, 2]] }, stop('Je reste')]
      ]),
      velo: film('Un vélo sur route', { ...camp, v: [['velo', 'vert', 1, 22, { lat: 2.7 }]] }, [
        ['Il est fragile', 'Le souffle de ma voiture suffit à le faire bouger.', 'p', { moi: [[1.75, 8]], 0: [[2.7, 24]] }],
        ['1,50 mètre au moins', 'Hors agglomération. Je mesure entre mon rétroviseur et son coude.', 'd', { moi: [[-.4, 18], [-1, 26], [-1, 31]], 0: [[2.7, 31]] }, { sol: [[.1, 2.2, 30, 33, V, '1,50 m']] }],
        ['Je reviens une fois loin', 'Si je n’ai pas la place, je reste derrière.', 'd', { moi: [[-1, 42], [1.2, 52], [1.75, 58], [1.75, 62]], 0: [[2.7, 38]] }, tr]
      ]),
      veloVille: film('Un vélo en ville', { ...ville, v: [['velo', 'vert', 1, 22, { lat: 2.6 }]] }, [
        ['Il roule devant moi', 'Une portière peut s’ouvrir, il peut éviter un trou.', 'p', { moi: [[1.75, 8]], 0: [[2.6, 24]] }],
        ['1 mètre au moins', 'En agglomération. Je me décale, même s’il roule bien à droite.', 'd', { moi: [[.2, 18], [-.2, 26], [-.2, 31]], 0: [[2.6, 31]] }, { sol: [[.85, 2.15, 30, 33, V, '1 m']] }],
        ['Pas la place ? J’attends', 'Derrière lui, sans le coller ni klaxonner.', 'd', { moi: [[-.2, 42], [1.4, 52], [1.75, 56]], 0: [[2.6, 38]] }, tr]
      ]),
      cote: film('Une côte', { ...camp, cote: 1, axe: 'c', v: [['tracteur', 'vert', 1, 16]] }, [
        ['Je ne vois pas après le sommet', 'La route disparaît.', 'p', 0],
        ['Quelqu’un arrive peut-être', 'Je ne dépasse pas. Même règle dans un virage sans visibilité et à un passage à niveau sans barrières.', 'd', { moi: [[1.75, 4]], 0: [[1.75, 22]] }, stop('Je reste')]
      ]),
      droite: film('Il tourne à gauche', { r: 'r', env: 'camp', face: 0, dev: 0, v: [['voiture', 'rouge', 1, 24, { lat: .6, cl: 'G' }]] }, [
        ['Son clignotant gauche est allumé', 'Elle s’est placée au milieu pour tourner.', 'p', 4],
        ['Là, je passe par la droite', 'C’est une exception. Seulement s’il y a la place, et doucement.', 'd', [[2.4, 14], [2.75, 22], [2.75, 30], [1.9, 40], [1.75, 44]], tr]
      ]),
      retour: film('Se rabattre', { ...auto, el: 2, v: [['camion', 'gris', 1, 10]] }, [
        ['Je dépasse un camion', 'Je suis à côté de lui.', 'd', { moi: [[-1.75, 14]], 0: [[1.75, 12]] }],
        ['Trop tôt : je lui coupe la route', 'Il devrait freiner, et il est très lourd.', 'd', { moi: [[-1.75, 24]], 0: [[1.75, 18]] }, { sol: [[.2, 3.3, 22, 34, R, 'Pas encore']] }],
        ['Je le vois en entier', 'Dans mon rétroviseur du milieu : la distance est bonne.', 'retro', { moi: [[-1.75, 44]], 0: [[1.75, 22]] }],
        ['Je reviens à droite', 'Clignotant, coup d’œil sur le côté, et je me rabats.', 'd', { moi: [[0, 52], [1.75, 62], [1.75, 66]], 0: [[1.75, 34]] }, tr]
      ]),
      autoroute: film('À droite dès que possible', { ...auto, el: 2 }, [
        ['La voie de droite est libre', 'C’est la voie normale. Les autres servent à dépasser.', 'd', [[-1.75, 8]], { sol: [[.2, 3.3, 8, 70, B, 'Libre']] }],
        ['Je reviens', 'Rester au milieu oblige les autres à changer deux fois de voie. C’est interdit.', 'd', [[0, 18], [1.75, 30], [1.75, 36]], tr]
      ]),
      trois: film('Trois voies, deux sens', { r: 'r', env: 'camp', face: 0, dev: 0, nl: 2, opp: 1, axe: 'mc', el: 1, v: [['camion', 'gris', 1, 26], ['voiture', 'rouge', -1, 90]] }, [
        ['Deux voies pour moi, une en face', 'La voie du milieu me sert à dépasser.', 'd', { moi: [[1.75, 8]], 0: [[1.75, 30]] }, { sol: [[-3.3, -.2, 10, 60, V, 'Je peux']] }],
        ['La plus à gauche, jamais', 'Elle est à ceux d’en face. Même vide, même pour un instant.', 'd', { moi: [[0, 18], [-1.75, 26], [-1.75, 34]], 0: [[1.75, 42]], 1: [[-5.25, 50]] }, { sol: [[-6.8, -3.7, 30, 80, R, 'Interdit']], trace: ['moi'] }]
      ]),
      pieton: film('Un passage piéton caché', { ...ville, zb: 26, nl: 2, el: 2, pi: 'g', v: [['camion', 'orange', 1, 21, { stop: 1 }]], o: [['pieton', 'violet', 3.4, -27.5, 270, { n: 1 }]] }, [
        ['Le camion s’est arrêté', 'Il me cache le bord du trottoir.', 'p', [[-1.75, 6]]],
        ['Pourquoi s’est-il arrêté ?', 'Souvent, pour un piéton que je ne vois pas encore.', 'd', { moi: [[-1.75, 14]], o0: [[1, -27.5]] }, dit({ o0: 'Caché' })],
        ['Je m’arrête aussi', 'Je ne dépasse jamais à l’approche d’un passage sans être sûr qu’il est vide.', 'd', { moi: [[-1.75, 20]], o0: [[-7.5, -27.5]] }, stop('Je m’arrête')]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Droit, devant, derrière, clignotant. Si un seul manque, je reste où je suis.'],
    pieges: [['L’erreur classique', 'Croire qu’on gagne du temps. Sur 10 km, passer de 70 à 80 fait gagner à peine plus d’une minute.'], ['Le camion me cache la route', 'Je recule un peu au lieu de me coller : je vois mieux derrière lui.']],
    sanction: 'Un dépassement dangereux coûte 135 € et 3 points.', source: source('articles R414-4 à R414-16', 'points')
  },
  onMeDepasse: {
    titre: 'Quand on me dépasse', resume: 'Je serre à droite et je n’accélère surtout pas.',
    films: { suivi: film('Une voiture me double', { ...camp, v: [['voiture', 'rouge', 1, -22]] }, [
      ['Je la vois dans mon rétroviseur', 'Elle met son clignotant et se décale.', 'retro', { 0: [[1.75, -12]] }],
      ['Je serre à droite', 'Je garde ma vitesse, ou je ralentis un peu.', 'd', { moi: [[2.1, 8], [2.2, 16]], 0: [[-.5, 0], [-1.75, 8], [-1.75, 22]] }, { trace: [0] }],
      ['Elle se rabat', 'Si j’avais accéléré, elle serait restée plus longtemps en face.', 'd', { moi: [[2.1, 30], [1.75, 36]], 0: [[-1.75, 40], [.8, 52], [1.75, 58], [1.75, 62]] }]
    ]) },
    astuce: ['Pour m’en souvenir', 'Son dépassement est aussi mon problème : plus il est court, plus je suis en sécurité.'],
    sanction: 'Accélérer quand on me dépasse coûte 135 € et 2 points.', source: source('article R414-16', 'points')
  },
  croiser: {
    titre: 'Croiser sur une route étroite', resume: 'Je ralentis et je serre à droite. Si un obstacle est de mon côté, c’est moi qui attends.',
    films: {
      serrer: film('Un camion en face', { ...camp, v: [['camion', 'bleu', -1, 60]] }, [
        ['Il est large', 'Ses rétroviseurs dépassent, et il prend presque toute sa voie.', 'p', 4],
        ['Je ralentis et je serre à droite', 'Sans mordre dans l’herbe : je pourrais perdre le contrôle.', 'd', { moi: [[2.2, 16]], 0: [[-1.75, 26]] }],
        ['Nous passons', 'Une fois croisés, je reprends ma place.', 'd', { moi: [[2.2, 30], [1.75, 38]], 0: [[-1.75, 2]] }]
      ]),
      obstacle: film('Un obstacle de mon côté', { ...ville, v: [['camion', 'jaune', 1, 28, { cl: 'W', lat: 2.4 }], ['voiture', 'rouge', -1, 72]] }, [
        ['Un camion de livraison bloque ma voie', 'Pour passer, je dois prendre la voie d’en face.', 'p', 6],
        ['Quelqu’un arrive', 'Elle est dans sa voie, sans obstacle. Elle passe d’abord.', 'd', { moi: [[1.75, 16]], 1: [[-1.75, 40]] }, dit({ moi: 'stop:J’attends', 1: 'va:1' }, { trace: [1] })],
        ['Je la laisse passer', 'Je reste **derrière** l’obstacle, assez loin pour voir.', 'd', { 1: [[-1.75, 4]] }, stop('J’attends')],
        ['Je passe', 'Clignotant, coup d’œil derrière, et j’y vais.', 'd', [[.6, 21], [-1.3, 27], [-1.3, 34], [.8, 42], [1.75, 47], [1.75, 50]], { trace: ['moi'], dit: { moi: 'va:2' } }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'L’obstacle est chez moi ? Le problème est pour moi.'],
    pieges: [['L’obstacle est chez l’autre', 'C’est à lui d’attendre. Mais s’il s’est déjà engagé, je le laisse finir.'], ['La nuit', 'Je passe en feux de croisement avant de croiser, pour ne pas l’éblouir.']], source: source('articles R414-1 et R414-7')
  },
  /* ---- Se garer ---- */
  gener: {
    titre: 'Là où je ne me gare jamais', resume: 'Même sans panneau, certains endroits sont interdits : parce que je cache la vue, ou parce que je prends la place de quelqu’un de fragile.',
    films: {
      trottoir: film('Sur le trottoir', { ...ville, nu: 1, pi: 'g', sansmoi: 1, v: [['voiture', 'rouge', 0, 14, { lat: 5.2, y: .13 }]], o: [['pieton', 'orange', 5.6, -5, 0, { poussette: 1, n: 1 }]] }, [
        ['Une voiture sur le trottoir', 'Il reste à peine la place de passer.', { p: [-5, 5, 4], v: [4.6, .5, -9], f: 44 }],
        ['Une poussette doit descendre', 'Ou un fauteuil roulant. Ils se retrouvent sur la route, au milieu des voitures.', { p: [-5, 5, 4], v: [4.6, .5, -9], f: 44 }, { o0: [[3.6, -8], [2.7, -10.5], [2.7, -14], [2.9, -19]] }, dit({ o0: 'stop:Sur la route' })]
      ]),
      passage: film('Juste avant un passage piéton', { ...ville, zb: 26, nu: 1, pi: 'g', v: [['voiture', 'rouge', 0, 22.5, { lat: 2.6 }]], o: [['pieton', 'orange', 5, -27.5, 270, { enfant: 1 }]] }, [
        ['Une voiture arrêtée tout près', 'Moins de 5 mètres avant le passage.', 'd', 6, { sol: [[1.4, 3.4, 20.6, 25.8, R, '5 m interdits']] }],
        ['Un enfant va traverser', 'Vu de ma place, la voiture le cache entièrement.', 'p', 13],
        ['Il apparaît d’un coup', 'Voilà pourquoi ces 5 mètres restent vides, sauf si une place est dessinée.', 'd', { o0: [[1.2, -27.5]] }, dit({ o0: 'Caché', moi: 'stop:Je freine' })]
      ]),
      piste: film('Sur une piste cyclable', { ...ville, bc: 'v', sansmoi: 1, v: [['utilitaire', 'orange', 'C', 24, { cl: 'W' }], ['velo', 'vert', 'C', 6], ['voiture', 'rouge', 1, -14]] }, [
        ['Un livreur bloque la bande', '« J’en ai pour deux minutes. »', { p: [-5, 11, 6], v: [2.6, 0, -16], f: 46 }],
        ['Le cycliste doit sortir', 'Il se retrouve devant les voitures qui arrivent derrière lui.', { p: [-5, 11, 6], v: [2.6, 0, -16], f: 46 }, { 1: [[4, 14], [1.6, 19], [1.6, 28]], 2: [[1.75, 8]] }, { trace: [1], dit: { 1: 'stop:En danger' } }]
      ]),
      double: film('En double file', { ...ville, pk: 1, nu: 1, v: [['voiture', 'gris', 0, 22], ['voiture', 'rouge', 1, 23, { cl: 'W', lat: 1.9 }], ['voiture', 'noir', 0, 28]] }, [
        ['Ses feux de détresse clignotent', 'Ils ne donnent aucun droit.', 'p', 7],
        ['Elle bloque la rue', 'Je dois passer en face pour la contourner, et la voiture garée ne peut plus sortir.', 'd', [[.4, 14], [-1.5, 21], [-1.5, 28], [1, 38], [1.75, 42]], tr]
      ]),
      cote: film('Près d’un sommet', { ...camp, cote: 1, axe: 'c', v: [['voiture', 'rouge', 1, 30, { lat: 2.5 }]] }, [
        ['On ne voit pas après la côte', 'Même chose près d’un virage, d’un croisement ou d’un passage à niveau.', 'p', 0],
        ['Une voiture garée là', 'Je la découvre au dernier moment. C’est du stationnement **dangereux** : 3 points.', 'p', 14, dit({ 0: 'stop:Dangereux' })]
      ]),
      bus: film('M’arrêter sur la voie des bus', { ...ville, nl: 2, vr: 'BUS', el: 2, v: [['bus', 'blanc', 1, -30]] }, [
        ['La voie de droite est vide', 'BUS est peint au sol. J’ai juste quelqu’un à déposer.', 'p', [[-1.75, 8]]], ['Je n’y roule pas, même vide', 'Elle est réservée aux bus, et à ceux qu’une plaque autorise : taxis, vélos.', 'd', { moi: [[-1.75, 16]], 0: [[1.75, -12]] }, stop('Je reste à gauche')], ['Et je ne m’y arrête pas', 'Un bus arrive : cinquante personnes attendraient derrière moi. C’est très gênant : **135 €**.', 'd', { 0: [[1.75, 12]] }, dit({ 0: 'va:Il passe' })], ['Je dépose plus loin', 'Dans une rue à côté ou sur une vraie place d’arrêt.', 'd', { moi: [[-1.75, 40]], 0: [[1.75, 40]] }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Avant de fermer ma porte, je me demande : qui va devoir descendre sur la route à cause de moi ?'],
    pieges: [['Gênant ou très gênant', 'Gênant (double file, devant un garage) : 35 €. Très gênant (trottoir, passage, piste, place handicapée) : 135 €.'], ['La fourrière', 'Dans tous ces cas, ma voiture peut être enlevée.']],
    sanction: 'Dangereux : 135 € et 3 points. Très gênant : 135 €. Gênant ou abusif : 35 €.', source: source('articles R417-9 à R417-12', 'stationner')
  },
  garer: {
    titre: 'Bien me garer', resume: 'Dans le bon sens, dans une place dessinée, et pas trop longtemps.',
    films: {
      sens: film('De quel côté ?', { ...ville, pk: 1, nu: 1, v: gare }, [
        ['Une rue à double sens', 'Je me gare **à droite**, dans le sens où je roule.', 'd', place, tr],
        ['Jamais à contresens', 'Pour repartir, je devrais traverser la voie d’en face sans rien voir.', ZOOM],
        ['Dans une rue à sens unique', 'Je peux choisir la droite ou la gauche.', 'd']
      ]),
      route: film('Hors de la ville', { ...camp, v: [['voiture', 'rouge', -1, 60]] }, [
        ['Je dois m’arrêter', 'Ici, tout le monde arrive vite et personne ne s’attend à me voir.', 'p', 4],
        ['Je sors de la route', 'Je me range **hors de la chaussée**, sur le bas-côté, autant que possible.', 'd', { moi: [[2.6, 18], [5, 28], [5.1, 32]], 0: [[-1.75, 20]] }, tr]
      ]),
      pente: film('Dans une pente', { ...ville, cote: 1, pk: 1, nu: 1, v: [['voiture', 'gris', 0, 6], ['voiture', 'noir', 0, 28]] }, [
        ['Ma voiture peut partir toute seule', 'Le frein à main ne suffit pas toujours.', 'd', [[1.75, 8], [4.2, 15], [4.6, 18], [4.6, 19]], tr],
        ['Trois gestes', '1. Je serre le frein à main. 2. J’enclenche une vitesse, ou P. 3. Je tourne mes roues.', ZOOM],
        ['Les roues vers le trottoir', 'Si elle bouge, elle vient buter contre lui au lieu de traverser la rue.', ZOOM]
      ]),
      duree: images('Combien de temps ?', [['Le disque', 'Je le règle sur mon heure d’**arrivée**. Le changer sans bouger la voiture est interdit.', 'p:B6b3'], ['Plus de 7 jours', 'Au même endroit sur la voie publique, c’est du stationnement **abusif** : 35 € et la fourrière. Une mairie peut fixer moins.', 'p:M6a']]),
      recharge: film('Une borne de recharge', { ...ville, pk: 1, sansmoi: 1, nu: 1, v: [['voiture', 'vert', 0, 9, { cable: 1 }]], o: [['eq', '', 6.6, -7.9, -90, { t: 'borne', cable: [.3, .8, .55] }]] }, [
        ['Une voiture branchée', 'La place est réservée à celles qui se rechargent.', { p: [-3, 4, 0], v: [4.6, .6, -8], f: 44 }],
        ['Sans recharge, je n’y vais pas', 'Même en électrique : une fois la batterie pleine, je laisse la place.', { p: [-3, 4, 0], v: [4.6, .6, -8], f: 44 }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Frein, vitesse, roues : trois gestes avant de couper le moteur en pente.'],
    panneaux: [['C1a', 'Je peux me garer ici.'], ['B6b3', 'Durée limitée : je mets mon disque.']], source: source('articles R417-1 à R417-12', 'stationner')
  }
};
// Barème des excès : une barre qui monte, case par case.
function ECHELLE(n) {
  const C = ['#1c9a50', '#f7c600', '#f08a00', '#e2502a', '#b3131c'], T = ['< 20', '20 à 29', '30 à 39', '40 à 49', '50 et +'], P = ['1 pt', '2 pts', '3 pts', '4 pts', '6 pts'];
  return { nom: 'Barème des excès de vitesse', svg: `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" font-family="Overpass, Arial, sans-serif" font-weight="700" text-anchor="middle">${T.map((t, i) => { const h = [22, 44, 66, 88, 132][i], x = 14 + i * 60, on = i === n; return `<rect x="${x}" y="${168 - h}" width="52" height="${h}" rx="6" fill="${on ? C[i] : '#e3e7ec'}">${on ? `<animate attributeName="height" from="0" to="${h}" dur=".5s"/><animate attributeName="y" from="168" to="${168 - h}" dur=".5s"/>` : ''}</rect><text x="${x + 26}" y="${160 - h}" font-size="${on ? 17 : 13}" fill="${on ? '#16181d' : '#8d939c'}">${P[i]}</text><text x="${x + 26}" y="187" font-size="12" fill="${on ? '#16181d' : '#8d939c'}">${t}</text>`; }).join('')}<path d="M8 168h304" stroke="#16181d" stroke-width="2"/></svg>` };
}
