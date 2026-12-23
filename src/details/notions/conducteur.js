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
const secondes = { nom: 'Cinq secondes sans regarder à 50 km/h : près de 70 mètres', svg: svg(340, 170, re(0, 104, 340, 12, '#5b616b') + voit(0, 62, .62) + tr('M84 90h236M304 78l16 12-16 12', C.R, 6, 'stroke-dasharray="12 10"') + t(200, 60, '5 secondes, les yeux baissés', { s: 15 }) + t(200, 146, 'près de 70 m sans rien voir', { s: 18, f: C.R })) };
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
        ['Les deux effets se multiplient', 'Le risque d’accident mortel est environ **29 fois** plus élevé.', effets(['Cannabis', 'Alcool', 'Ensemble : risque × 29'], 'Cannabis et alcool ensemble')], ['9 points d’un coup', 'Jusqu’à 5 ans de prison et 15 000 € d’amende. La voiture peut être confisquée.', C.points(12, 9, '9 points perdus')]
      ]),
      test: images('Le contrôle', [
        ['Un petit bâton sur la langue', 'Le test de salive se fait au bord de la route.', 'f:stup'], ['Quelques minutes', 'S’il est positif, un deuxième prélèvement part au laboratoire. Je peux demander une contre-expertise.', 'f:stup'], ['Refuser est puni pareil', '6 points et les mêmes peines.', C.points(12, 6, 'Refus : la même chose')]
      ]),
      effets: images('Ce que ça change', [
        ['Mon temps de réaction s’allonge', 'La voiture avance pendant que je réfléchis.', C.arret([['Normal, 50 km/h', 14, 14], ['Réaction ralentie', 22, 14]], 45)], ['Je juge mal les distances', 'Je crois avoir la place, et je ne l’ai pas.', effets(['Réflexes ralentis', 'Distances mal jugées', 'Gestes imprécis'], 'Les effets de la drogue')]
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
      ])
    },
    astuce: ['Pour m’en souvenir', '2 heures de route, 20 minutes de pause.'], source: source('sécurité routière, conseils contre la somnolence', 'guide')
  },
  telephone: {
    titre: 'Le téléphone au volant', resume: 'Pas de téléphone en main, rien dans les oreilles. 135 € et 3 points, même arrêté au feu rouge.',
    films: {
      main: film('Au feu rouge aussi', { r: 'x', fx: { S: 'rouge' }, lg: { S: 'feu' } }, [
        ['Le feu est rouge, je suis arrêté', 'J’en profite pour regarder un message ?', 'p', 'ligne'], ['Non : je suis toujours en circulation', 'Un piéton, un vélo, une ambulance peuvent arriver. Au feu ou dans un bouchon, c’est interdit.', 'c', undefined, { dit: { S: 'stop:135 € et 3 points' } }], ['Je peux aussi perdre mon permis', 'Le préfet peut le suspendre jusqu’à 6 mois.', 'c', undefined, { img: 'f:tel' }]
      ]),
      oreilles: images('Les oreilles libres', [
        ['Écouteurs, oreillette, casque', 'Tout est interdit, même d’un seul côté. Seuls les appareils pour mal entendre sont permis.', oreille], ['Le haut-parleur de la voiture', 'Autorisé. Mais mon attention quitte quand même la route.', bouche], ['Le risque est multiplié par 3', 'Ce n’est pas la main qui pose problème, c’est la tête.', effets(['J’entends moins', 'Je regarde moins autour', 'Je freine plus tard'], 'Téléphoner en conduisant')]
      ]),
      message: images('Écrire un message', [
        ['Mes yeux quittent la route', 'Cinq secondes en moyenne pour lire et répondre.', 'f:tel'], ['À 50 km/h, près de 70 mètres', 'Je les parcours les yeux fermés.', secondes], ['Le risque est multiplié par 23', 'J’active le mode conduite : mes amis reçoivent une réponse automatique.', 'f:tel']
      ]),
      gps: images('Régler le GPS', [
        ['Je le règle avant de partir', 'L’adresse, le son, la position de l’écran.', 'f:tel'], ['Je me suis trompé ?', 'Je le laisse recalculer, ou je me gare pour le changer. Un feu rouge ne suffit pas.', 'f:tel']
      ]),
      ecran: images('Une vidéo devant moi', [
        ['Un film pendant que je conduis', 'Interdit dans mon champ de vision, même si je dis que je ne regarde pas.', 'f:tel'], ['3 points et l’écran peut être saisi', 'L’amende va jusqu’à 1 500 €. Seuls le GPS et les aides à la conduite sont permis.', C.points(12, 3, '3 points perdus')]
      ]),
      manger: images('Manger, se maquiller, chercher un objet', [
        ['Aucun article ne parle de sandwich', 'Mais la loi dit que je dois pouvoir faire **toutes** mes manœuvres sans attendre.', effets(['Une main occupée', 'Les yeux ailleurs', 'Des miettes, un geste brusque'], 'Manger au volant')], ['Un agent peut me sanctionner', '35 €. Je mange pendant la pause.', C.coches(['Je m’arrête', 'Je mange', 'Je repars'])]
      ]),
      emotion: images('Une forte émotion', [
        ['Une dispute, une mauvaise nouvelle', 'Je conduis, mais ma tête est ailleurs.', effets(['Je regarde sans voir', 'Mes gestes sont brusques', 'Je m’énerve vite'], 'Conduire sous le coup d’une émotion')], ['Je laisse le volant', 'Ou j’attends que ça passe. Dix minutes de marche changent tout.', C.coches(['J’attends un peu', 'Ou quelqu’un d’autre conduit'])]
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
      ])
    },
    astuce: ['Pour m’en souvenir', 'Loin, côtés, miroirs, loin.'], source: source('articles R412-6 et R412-10 ; arrêté du 28 mars 2022', 'guide')
  }
};
