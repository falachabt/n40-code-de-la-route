// Permis, points, assurance, papiers, contrôles, chargement. L211-1 à L234-1, R221-4 à R233-3, R312-21, R313-21, R322-1 à R323-22.
import { source } from '../sources.js';
import { film, images } from '../signes.js';
import { svg, t, tr, re, ro, pl, auto as voit, C } from '../dessins.js';
const camp = { r: 'r', env: 'camp', face: 0, dev: 0 }, ville = { r: 'r', env: 'ville', face: 0, dev: 0 }, dit = (o, plus) => ({ dit: o, ...plus }), stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } });
const cote = { p: [-7.5, 4.6, 4], v: [1.6, .6, 1.2], f: 44 }, frise = (L, k) => C.frise(L, k);
const PROB = k => frise([['Permis', '6 points'], ['1 an', '8 points'], ['2 ans', '10 points'], ['3 ans', '12 points']], k), AAC = k => frise([['Permis', '6 points'], ['1 an', '9 points'], ['2 ans', '12 points']], k);
const PARCOURS = k => frise([['15 ans', 'j’apprends'], ['1 an', '3 000 km'], ['17 ans', 'permis B']], k);
const charge = (av, ar, ok, l) => ({ nom: l, svg: svg(340, 176, re(0, 132, 340, 12, '#5b616b') + `<g transform="translate(112 84)">${voit(0, 0, .96)}</g>` + re(112 - ar * 26, 70, 124 + (ar + av) * 26, 9, C.O, 2) + (ar ? tr(`M${112 - ar * 26} 52h${ar * 26}M${112 - ar * 26} 44v16M112 44v16`, C.N, 3) + t(112 - ar * 13, 38, `${String(ar).replace('.', ',')} m`, { s: 16 }) : '') + (av ? re(212, 70, 24 + av * 26, 9, C.R, 2) : '') + (ok ? C.coche(300, 34, 1.3) : C.croix(300, 34, 1.3))) });
const poids = (a, b, tot, permis, ok) => ({ nom: `${a} kg et ${b} kg : ${permis}`, svg: svg(340, 170, `<g transform="translate(176 40)">${voit(0, 0, 1)}</g>` + re(56, 52, 100, 34, C.G, 4) + ro(106, 90, 10, C.N) + tr('M156 78h22', C.N, 4) + t(106, 40, `${b} kg`, { s: 15 }) + t(240, 34, `${a} kg`, { s: 15 }) + tr('M40 108h270', '#c9ced6', 3) + t(40, 138, `Ensemble : ${tot} kg`, { s: 17, a: 'start' }) + t(306, 138, permis, { s: 18, a: 'end', f: ok ? C.V : C.O })) });
const PIECES = L => C.coches(L), def = k => ({ nom: 'Trois niveaux de défauts', svg: svg(340, 170, [['Mineur', 'Rien à refaire', C.V], ['Majeur', 'Je répare sous 2 mois', C.O], ['Critique', 'Je roule seulement ce jour-là', C.R]].map(([a, b, c], i) => `<g opacity="${k == null || k === i ? 1 : .3}">${re(10, 10 + i * 52, 98, 40, c, 8)}${t(59, 36 + i * 52, a, { s: 16, f: '#fff' })}${t(120, 36 + i * 52, b, { s: 14, a: 'start' })}</g>`).join('')) });
const coffre = lourd => ({ nom: lourd ? 'Les objets lourds en bas, au fond' : 'Un objet sur la plage arrière', svg: svg(340, 170, `<g transform="translate(28 34) scale(2.1)">${voit(0, 0, 1, '#c5d3e6')}</g>` + (lourd ? re(44, 84, 40, 28, C.O, 3) + re(58, 70, 24, 14, C.J, 3) + C.coche(300, 30, 1.3) : re(66, 48, 26, 16, C.R, 3) + `<g class="det-souffle">${tr('M100 54h90M178 44l14 10-14 10', C.R, 5)}</g>` + C.croix(300, 30, 1.3))) });
const point = (titre, scene, E, perdus, texte) => film(titre, scene, [...E, [`Je perds ${perdus} point${perdus > 1 ? 's' : ''}`, texte, 'd', undefined, { img: C.points(12, perdus, `${perdus} point${perdus > 1 ? 's' : ''} perdu${perdus > 1 ? 's' : ''}`) }]]);
export default {
  /* ---- Permis ---- */
  permis: {
    titre: 'Passer son permis', resume: 'Permis B dès 17 ans. En conduite accompagnée, on commence à 15 ans. Le code reste valable 5 ans.',
    films: {
      age: images('Les âges', [
        ['17 ans : je conduis seul', 'Depuis le 1er janvier 2024. Avant, il fallait avoir 18 ans.', PARCOURS(2)], ['La conduite accompagnée à 15 ans', 'Le code, 20 heures de cours, puis je conduis avec un adulte.', PARCOURS(0)]
      ]),
      code: images('Le code, combien de temps', [
        ['Je réussis le code', 'Il me sert de clé pour passer la conduite.', frise([['Code réussi'], ['5 ans pour', 'la conduite']], 0)], ['J’ai 5 ans', 'Si je n’ai pas réussi la conduite d’ici là, je repasse le code.', frise([['Code réussi'], ['5 ans pour', 'la conduite']], 1)]
      ]),
      accompagnee: images('La conduite accompagnée', [
        ['Dès 15 ans', 'Avec l’accord de mes parents, du moniteur et de l’assureur.', PARCOURS(0)], ['Au moins un an et 3 000 kilomètres', 'Sur toutes sortes de routes, de jour, de nuit et sous la pluie.', PARCOURS(1)], ['Le permis à 17 ans', 'Avec plus d’expérience et une période probatoire plus courte.', PARCOURS(2)]
      ]),
      accompagnateur: images('L’adulte à côté de moi', [
        ['Permis B depuis 5 ans', 'Sans interruption, et sans l’avoir perdu.', PIECES(['Permis B depuis 5 ans', 'Accord de l’assurance'])], ['Il n’a pas bu', 'Les règles de l’alcool et de la drogue valent aussi pour lui.', PIECES(['Permis B depuis 5 ans', 'Accord de l’assurance', 'Sobre'])]
      ]),
      vehicules: images('Ce que je peux conduire', [
        ['9 places au plus', 'Avec celle du conducteur. Au-delà, c’est un bus.', PIECES(['9 places au plus', '3,5 tonnes au plus'])], ['3,5 tonnes au plus', 'C’est le poids maximal autorisé, chargé. Au-delà, c’est un poids lourd et un autre permis.', PIECES(['9 places au plus', '3,5 tonnes au plus'])]
      ])
    },
    astuce: ['Pour m’en souvenir', '15 j’apprends, 17 je conduis, 5 ans de validité.'], source: source('articles R221-4 et R221-5', 'aac')
  },
  probatoire: {
    titre: 'Le permis probatoire', resume: 'Je commence avec 6 points sur 12. Si je ne fais pas d’infraction, j’en gagne chaque année.',
    films: {
      six: images('6 points au départ', [
        ['Le jour du permis : 6 points', 'La moitié. Une seule grosse infraction peut tout prendre.', C.points(6, 0, '6 points le premier jour')], ['Exemple : un feu rouge grillé', '4 points partis. Il m’en reste 2.', C.points(6, 4, 'Un feu rouge : 4 points')]
      ]),
      trois: images('Trois ans', [
        ['Formation classique', '2 points de plus chaque année sans infraction : 6, 8, 10, 12.', PROB(1)], ['Au bout de 3 ans : 12 points', 'Je suis un conducteur comme les autres.', PROB(3)], ['On peut raccourcir à 2 ans', 'Avec une journée de formation, entre le 6e et le 12e mois.', PROB(2)]
      ]),
      deux: images('Deux ans après la conduite accompagnée', [
        ['J’ai déjà 3 000 kilomètres d’expérience', 'Alors ça va plus vite.', AAC(0)], ['3 points par an', '6, 9, 12.', AAC(1)], ['12 points au bout de 2 ans', 'Si je n’ai fait aucune infraction.', AAC(2)]
      ]),
      disque: film('Le disque « A »', { ...camp, moi: ['voiture', 'bleu', { A: 1 }] }, [
        ['Un disque blanc avec un A rouge', 'À l’arrière, en bas, du côté gauche. Il ne doit pas cacher la plaque.', { p: [-1.6, 2.6, 7], v: [1.7, .7, 0], f: 40 }, 0], ['Il prévient les autres', 'Ils me laissent plus de place. Sans lui : 35 €.', 'd', 24, dit({ moi: 'A' })]
      ]),
      stage: images('Trois points d’un coup', [
        ['Je perds 3 points ou plus', 'En une seule fois, pendant la période probatoire.', C.points(6, 3, '3 points perdus')], ['Une lettre recommandée arrive', 'On l’appelle 48N. J’ai 4 mois pour faire un stage de 2 jours.', C.carte('Lettre 48N', ['Stage obligatoire', 'dans les 4 mois'], C.O)], ['Le stage me rend jusqu’à 4 points', 'Et l’amende m’est remboursée si je la demande.', C.points(6, 0, 'Points récupérés')]
      ])
    },
    astuce: ['Pour m’en souvenir', '6 au départ, 2 par an. En accompagnée, 3 par an.'], source: source('articles L223-1, R223-1 et R413-5', 'probatoire')
  },
  points: {
    titre: 'Perdre et récupérer des points', resume: '12 points au plus. Ils reviennent avec le temps si je ne fais plus d’infraction, ou plus vite avec un stage.',
    films: {
      un: images('Un seul point perdu', [
        ['Un petit excès de vitesse', 'Je passe de 12 à 11.', C.points(12, 1, '1 point perdu')], ['6 mois sans infraction', 'Il revient tout seul.', C.points(12, 0, 'De retour à 12')], ['Si j’en ai perdu plus', 'Il faut 2 ans sans infraction, ou 3 ans pour les plus graves.', frise([['1 point', '6 mois'], ['Léger', '2 ans'], ['Grave', '3 ans']], 2)]
      ]),
      stage: images('Le stage', [
        ['Deux jours en groupe', 'On parle de ce qui cause les accidents. Il n’y a pas d’examen.', C.carte('Stage de 2 jours', ['+ 4 points au plus', 'une fois par an'], C.V)], ['4 points au maximum', 'Sans dépasser 12, ou mon plafond en probatoire. Une fois par an.', C.points(12, 0, '8 + 4 = 12')]
      ]),
      zero: images('Zéro point', [
        ['Mon permis n’existe plus', 'Je reçois une lettre, la 48SI. Conduire devient un délit.', C.points(0, 0, 'Permis invalidé')], ['6 mois sans conduire', 'Je rends mon permis. Je passe une visite médicale et un test.', frise([['Zéro', 'je rends'], ['6 mois', 'à pied'], ['Code', 'à repasser']], 1)], ['Puis je repasse l’examen', 'Le code. Et aussi la conduite si j’avais mon permis depuis moins de 3 ans.', frise([['Zéro', 'je rends'], ['6 mois', 'à pied'], ['Code', 'à repasser']], 2)]
      ]),
      probatoire: images('Zéro point en probatoire', [
        ['6 points partis', 'Un verre de trop, par exemple.', C.points(6, 6, '6 points perdus')], ['Je recommence tout', 'Le code **et** la conduite, après 6 mois d’attente.', frise([['Zéro'], ['6 mois'], ['Code'], ['Conduite']], 3)]
      ]),
      solde: images('Voir mes points', [
        ['Mes Points Permis', 'Le site officiel, gratuit. Je me connecte avec FranceConnect.', C.carte('Mes Points Permis', ['Service officiel', 'gratuit'], C.B)], ['Je me méfie des sites payants', 'Personne ne peut vendre des points.', C.croixTexte(['Site payant', 'Points à vendre'])]
      ]),
      six: images('Les infractions à 6 points', [
        ['Celles qui tuent', 'Alcool, drogue, piéton non respecté, délit de fuite, refus de s’arrêter à un contrôle, très grand excès de vitesse.', C.points(12, 6, '6 points perdus')], ['En permis probatoire', 'Une seule suffit pour tout perdre.', C.points(6, 6, 'Il ne reste rien')]
      ]),
      huit: images('Plusieurs infractions en même temps', [
        ['Je grille un feu, au téléphone', '4 et 3 points : ça s’additionne.', C.points(12, 7, '4 + 3 = 7')], ['8 points au plus', 'Même si le total fait 10. Sauf pour certains délits, comme alcool et drogue ensemble : 9 points.', C.points(12, 8, '8 points au maximum')]
      ])
    },
    astuce: ['Pour m’en souvenir', '1 point : 6 mois. Un stage : 4 points. Zéro : 6 mois à pied.'], source: source('articles L223-1 à L223-6', 'recup')
  },
  /* ---- Sanctions ---- */
  sanctions: {
    titre: 'Combien de points je perds', resume: 'Plus l’infraction met des gens en danger, plus elle coûte de points : 1, 3, 4 ou 6.',
    films: {
      stop: point('Un stop non marqué', { r: 'x', sg: [['AB4', 'S']], lg: { S: 'stop' }, v: [['voiture', 'rouge', 'W', 'T', 26]] }, [['Je ralentis sans m’arrêter', 'Mes roues tournent encore : pour la loi, je n’ai pas marqué l’arrêt.', 'd', 9], ['Une voiture arrivait', 'Il faut un arrêt complet, même si je ne vois personne.', 'd', { W: 8 }, { dit: { S: 'stop:Il fallait s’arrêter' } }]], 4, '135 € et 4 points, comme pour un feu rouge.'),
      ligne: point('Une ligne continue', { ...camp, axe: 'c', v: [['camion', 'gris', 1, 28]] }, [['Je la franchis pour doubler', 'Je passe entièrement de l’autre côté.', 'd', { moi: [[.6, 10], [-1.6, 20], [-1.6, 26]] }, { trace: ['moi'], ...stop('Interdit') }]], 3, '135 € et 3 points. Mordre la ligne avec deux roues : 1 point.'),
      distance: point('Trop près', { ...camp, v: [['voiture', 'rouge', 1, 13]] }, [['Je suis à 6 mètres, à 80', 'Il freine : je suis dans son coffre avant d’avoir réagi.', 'd', { moi: [[1.75, 14]], 0: [[1.75, 24.5]] }, stop('Trop près')]], 3, '135 € et 3 points.'),
      clignotant: point('Pas de clignotant', { r: 'x', mvS: 'D', o: [['pieton', 'orange', 6.6, 7.4, 90]] }, [['Je tourne sans prévenir', 'Le piéton croit que je vais tout droit.', 'c', 'ligne', { dit: { S: 'stop:Pas de clignotant' } }]], 3, '35 € et 3 points. Le clignotant prévient aussi les piétons et les vélos.'),
      vitesse: point('10 km/h de trop', { ...ville, sp: 60 }, [['60 au lieu de 50', 'Ça paraît peu. À 60, il me faut 37 mètres pour m’arrêter, au lieu de 28.', 'p', 20, { img: C.arret([['50 km/h', 14, 14], ['60 km/h', 17, 20]], 45) }]], 1, 'Moins de 20 km/h de trop : 1 point. 135 € en ville.'),
      petit: images('Moins de 5 km/h de trop', [['54 au lieu de 50', 'Après la marge du radar.', 'f:regul'], ['Une amende, mais plus de point', 'Depuis le 1er janvier 2024. L’amende reste due : 135 € en ville, 68 € ailleurs.', C.points(12, 0, '0 point perdu')]]),
      radar: images('Les détecteurs de radars', [
        ['Un appareil qui repère les radars', 'L’avoir dans ma voiture suffit, même éteint.', 'p:SR3a'], ['1 500 € et 6 points', 'L’appareil est saisi.', C.points(12, 6, '6 points perdus')], ['Et les applications ?', 'Elles signalent des **zones de danger**, sans la position exacte du radar : c’est permis.', 'f:tel']
      ])
    },
    astuce: ['Pour m’en souvenir', '3 pour la ligne et la distance, 4 pour le stop et le feu, 6 pour la vie des autres.'], source: source('articles R412-10, R412-12, R412-19, R413-14 et R415-6', 'points')
  },
  controle: {
    titre: 'Un contrôle au bord de la route', resume: 'Je m’arrête où on me le dit, je coupe le moteur, je reste calme. Ne pas s’arrêter est un délit.',
    films: {
      arreter: film('On me fait signe', { ...ville, v: [['police', 'blanc', 1, 40, { lat: 2.9 }]], o: [['agent', '', 2.6, -25, 180, { agent: 0, main: 1 }]] }, [
        ['Un agent lève la main', 'C’est pour moi. Clignotant à droite.', 'p', 6], ['Je m’arrête où il me montre', 'Je coupe le moteur. La nuit, j’allume la lumière à l’intérieur.', 'c', [[2, 12], [2.4, 17]], va('Moteur coupé')], ['Je reste assis, mains visibles', 'Je baisse la vitre et j’attends qu’il me parle. Je présente mes papiers quand il les demande.', 'c', undefined, dit({ o0: 'Bonjour' })]
      ]),
      fuir: film('Je ne m’arrête pas', { ...ville, v: [['police', 'blanc', 1, 40, { lat: 2.9 }]], o: [['agent', '', 3.4, -25, 180, { agent: 0, main: 1 }]] }, [
        ['J’ai peur, j’accélère', 'Je n’ai pas mon permis sur moi. Au pire, c’était une petite amende.', 'c', { moi: [[1.1, 20], [.2, 31]] }, stop('Délit')], ['C’est un délit', '6 points, de la prison possible, le permis suspendu ou annulé et la voiture saisie.', 'c', undefined, { img: C.points(12, 6, '6 points, et le tribunal') }]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Clignotant, moteur coupé, mains visibles.'], source: source('articles L233-1 et R233-1', 'points')
  },
  /* ---- Papiers ---- */
  papiers: {
    titre: 'Les papiers à présenter', resume: 'Mon permis et le certificat d’immatriculation, qu’on appelle carte grise. L’assurance se vérifie toute seule.',
    films: {
      deux: images('Deux papiers', [
        ['Mon permis', 'La carte, ou l’application France Identité sur mon téléphone. Les deux valent pareil en France.', PIECES(['Permis de conduire'])], ['Le certificat d’immatriculation', 'La carte d’identité de la voiture.', PIECES(['Permis de conduire', 'Certificat d’immatriculation'])], ['Plus de carte verte', 'Depuis avril 2024, il n’y a plus de vignette sur le pare-brise. Les agents consultent un fichier.', PIECES(['Permis de conduire', 'Certificat d’immatriculation'])]
      ]),
      oubli: images('Je les ai oubliés', [
        ['Une petite amende', '11 €, et je dois les montrer plus tard.', C.carte('Papiers oubliés', ['11 €', '5 jours pour les montrer'], C.O)], ['J’ai 5 jours', 'Dans un commissariat ou une gendarmerie. Après, c’est 135 €.', frise([['Contrôle', '11 €'], ['5 jours', 'je montre'], ['Sinon', '135 €']], 1)]
      ]),
      achat: images('J’achète une voiture d’occasion', [
        ['Elle est encore au nom du vendeur', 'Les amendes aussi.', frise([['Achat'], ['1 mois', 'pour changer']], 0)], ['1 mois pour la mettre à mon nom', 'En ligne, sur le site de France Titres. Après, je risque 135 €.', frise([['Achat'], ['1 mois', 'pour changer']], 1)]
      ]),
      adresse: images('Je déménage', [
        ['Ma carte grise a mon ancienne adresse', 'Mes amendes partent là-bas, et elles augmentent sans que je le sache.', frise([['Déménagement'], ['1 mois', 'pour déclarer']], 0)], ['1 mois pour la changer', 'En ligne, gratuit les trois premières fois. Je reçois une étiquette à coller.', frise([['Déménagement'], ['1 mois', 'pour déclarer']], 1)]
      ])
    },
    astuce: ['Pour m’en souvenir', '5 jours pour montrer, 1 mois pour changer.'], source: source('articles R233-1, R322-5 et R322-7', 'adresse')
  },
  assurance: {
    titre: 'L’assurance', resume: 'Obligatoire, même pour une voiture qui ne roule pas. Au minimum, elle paie ce que je fais aux autres.',
    films: {
      tiers: images('L’assurance au tiers', [
        ['Je renverse un cycliste', 'Ses soins et son vélo peuvent coûter des centaines de milliers d’euros.', PIECES(['Les blessures des autres', 'Les dégâts des autres'])], ['Le tiers, c’est l’autre', 'Cette assurance paie pour **lui**. C’est le minimum obligatoire.', PIECES(['Les blessures des autres', 'Les dégâts des autres'])], ['Pas ma voiture, pas mes blessures', 'Pour ça, il faut des garanties en plus.', C.croixTexte(['Ma voiture', 'Mes propres blessures'])]
      ]),
      sans: images('Rouler sans assurance', [
        ['C’est un délit', 'Jusqu’à 3 750 € d’amende. La voiture peut être confisquée.', C.carte('Sans assurance', ['Délit', 'jusqu’à 3 750 €'], C.R)], ['Et je rembourse la victime', 'Un fonds l’indemnise, puis se retourne contre moi. Parfois toute ma vie.', C.carte('Sans assurance', ['Je rembourse', 'tout, des années'], C.R)]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Tiers = l’autre.'], source: ['Code des assurances, article L211-1 ; code de la route, article L324-2', 'Service-public, assurance obligatoire', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2628']
  },
  constat: {
    titre: 'Remplir un constat', resume: 'Sur place, à deux, sans se presser. Une fois signé, on ne change plus rien.',
    films: {
      remplir: images('Remplir', [
        ['On se met à l’abri', 'Personne n’est blessé ? Je prends des photos avant de déplacer les voitures.', 'f:gilet'], ['Une seule feuille pour deux', 'Chacun remplit sa colonne : A ou B. On coche les cases et on dessine les deux voitures.', 'f:constat'], ['Je relis, puis on signe tous les deux', 'Après, plus personne ne modifie le recto. Pas d’accord ? Je l’écris dans « Observations ».', 'f:constat'], ['Ça se fait aussi sur téléphone', 'L’application officielle e-constat, s’il n’y a pas de blessé.', 'f:constat']
      ]),
      envoyer: images('L’envoyer', [
        ['5 jours ouvrés', 'Du lundi au vendredi, sans les jours fériés.', frise([['Accident', '5 jours'], ['Vol', '2 jours']], 0)], ['2 jours ouvrés pour un vol', 'Après avoir porté plainte.', frise([['Accident', '5 jours'], ['Vol', '2 jours']], 1)]
      ]),
      refus: images('L’autre refuse de signer', [
        ['Je ne m’énerve pas', 'Je note sa **plaque**. C’est le plus important.', 'f:constat'], ['J’écris qu’il refuse', 'Dans « Observations ». Je prends des photos et le nom des témoins.', 'f:constat'], ['J’envoie quand même', 'Mon assureur s’occupe du reste.', C.coches(['Sa plaque', 'Des photos', 'Des témoins'])]
      ]),
      garee: film('J’ai rayé une voiture garée', { ...ville, pk: 1, v: [['voiture', 'rouge', 0, 22]] }, [
        ['Crac', 'Son conducteur n’est pas là. Personne ne m’a vu.', 'c', [[2.3, 12], [2.5, 18]], stop('Aïe')], ['Je laisse un mot', 'Nom, téléphone, plaque, sous son essuie-glace.', 'c', undefined, { img: C.carte('Bonjour', ['J’ai rayé votre voiture', 'Voici mon numéro'], C.V) }], ['Partir, c’est un délit de fuite', 'Jusqu’à 3 ans de prison, 75 000 € d’amende et 6 points. Pour une rayure que mon assurance aurait payée.', 'c', undefined, { img: C.points(12, 6, '6 points, et le tribunal') }]
      ])
    },
    astuce: ['Pour m’en souvenir', '5 jours pour un choc, 2 jours pour un vol.'], source: ['Code des assurances, article L113-2 ; code de la route, article L231-1', 'Service-public, constat amiable', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2149']
  },
  technique: {
    titre: 'Le contrôle technique', resume: 'Le premier avant les 4 ans de la voiture, puis tous les 2 ans.',
    films: {
      quand: images('Quand', [
        ['Dans les 6 mois avant ses 4 ans', 'Exemple : elle a roulé la première fois le 1er octobre 2022. Je la présente entre avril et septembre 2026.', frise([['Neuve'], ['4 ans', '1er contrôle'], ['6 ans', 'suivant'], ['8 ans', 'suivant']], 1)], ['Puis tous les 2 ans', 'Personne ne me prévient : je regarde la date sur ma carte grise.', frise([['Neuve'], ['4 ans', '1er contrôle'], ['6 ans', 'suivant'], ['8 ans', 'suivant']], 2)], ['Oublié : 135 €', 'Et ma voiture peut être immobilisée.', 'f:ct']
      ]),
      defauts: images('Les défauts', [
        ['Mineur', 'Une petite chose à surveiller. Pas besoin de revenir.', def(0)], ['Majeur', 'Je peux rouler, mais je répare et je repasse dans les **2 mois**.', def(1)], ['Critique', 'Danger immédiat. Je peux rouler **jusqu’à minuit ce jour-là**, puis seulement pour aller la faire réparer.', def(2)]
      ])
    },
    astuce: ['Pour m’en souvenir', '4 ans, puis 2, puis 2. Et 2 mois pour réparer.'], source: source('articles R323-1 à R323-22', 'ct')
  },
  /* ---- Chargement ---- */
  charger: {
    titre: 'Charger sa voiture', resume: 'Rien à l’avant, 3 mètres au plus à l’arrière. Le lourd en bas, au fond du coffre, et tout attaché.',
    films: {
      depasse: images('Ce qui dépasse', [
        ['À l’avant : rien', 'Pas un centimètre.', charge(1.5, 0, 0, 'Un chargement qui dépasse à l’avant est interdit')], ['À l’arrière : 3 mètres au plus', 'Une échelle ou des planches, bien attachées.', charge(0, 3, 1, '3 mètres au plus à l’arrière')], ['Plus d’un mètre : je le signale', 'Un carré à bandes rouges et blanches qui brille. La nuit, un feu rouge en plus.', charge(0, 1.5, 1, 'Au-delà d’un mètre, je le signale')]
      ]),
      signaler: film('Je le signale', { ...camp, moi: ['voiture', 'bleu', { planche: 1 }] }, [
        ['Des planches qui dépassent', 'Celui qui me suit les voit de face : une toute petite tranche de bois.', cote, 0], ['Au-delà d’un mètre', 'Un dispositif rouge et blanc réfléchissant, bien visible. La nuit, un feu rouge.', 'd', 20, dit({ moi: 'À signaler' })]
      ]),
      coffre: images('Remplir le coffre', [
        ['Sur la plage arrière : non', 'Au premier freinage, l’objet part vers nos têtes. À 50, un sac de 5 kilos frappe comme un poids de 100 kilos ou plus.', coffre(0)], ['Le lourd en bas, contre les sièges', 'La voiture reste stable, et rien ne s’envole.', coffre(1)]
      ]),
      toit: film('Un coffre de toit', { r: 'r', env: 'camp', face: 0, dev: 0, vir: [55, 34], moi: ['voiture', 'bleu', { coffre: 1 }] }, [
        ['La voiture est plus haute et plus lourde du haut', 'Elle penche plus dans les virages.', { p: [-4.5, 2.7, 4], v: [1.7, .7, 0], f: 40 }, 0], ['Le vent la pousse', 'Je ralentis avant les virages et sur les ponts.', 'd', 40, dit({ moi: 'Moins vite' })], ['Elle consomme plus', '10 à 20 % en plus. Et je pense à la hauteur des parkings.', 'd', undefined]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Avant 0, arrière 3, un panneau dès 1.'], source: source('articles R312-19 à R312-21 et R313-21')
  },
  remorque: {
    titre: 'Tirer une remorque', resume: 'Jusqu’à 750 kg : toujours possible avec le permis B. Au-delà, c’est le poids de l’ensemble qui compte.',
    films: {
      permis: images('Quel permis', [
        ['Une petite remorque, 750 kg ou moins', 'Le permis B suffit, quelle que soit la voiture.', poids('1 800', '750', '2 550', 'Permis B', 1)], ['Plus lourde : j’additionne', 'Voiture plus remorque, **3 500 kg au plus** : permis B.', poids('1 900', '1 500', '3 400', 'Permis B', 1)], ['Entre 3 500 et 4 250 kg', 'Une journée de formation de 7 heures : le B96.', poids('2 100', '1 900', '4 000', 'B96', 0)], ['Au-delà de 4 250 kg', 'Le permis BE, avec un examen.', poids('2 500', '2 200', '4 700', 'Permis BE', 0)]
      ]),
      ptac: images('Le PTAC', [
        ['Poids total autorisé en charge', 'Le véhicule, les passagers et les bagages, tout compris. C’est un maximum, pas le poids du jour.', PIECES(['Le véhicule vide', 'Les passagers', 'Le chargement'])], ['Il est écrit sur la carte grise', 'À la ligne **F.2**.', C.carte('Carte grise', ['F.2 : 1 800 kg', 'poids maximal, chargé'], C.B)]
      ]),
      plaque: film('Sa plaque', { ...camp, att: 'utilitaire' }, [
        ['Jusqu’à 500 kg', 'Elle porte la même plaque que ma voiture.', cote, 0], ['Plus de 500 kg', 'Elle a sa propre carte grise, sa propre plaque et sa propre assurance.', 'd', 24, dit({ moi: 'Plus longue, plus lourde' })]
      ])
    },
    astuce: ['Pour m’en souvenir', '500 : sa carte grise. 750 : je commence à additionner. 3 500 : la limite du B.'], source: source('articles R221-4, R311-1 et R322-1', 'permisb')
  }
};
