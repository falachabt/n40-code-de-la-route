// Panneaux d'interdiction, d'obligation et de fin. Arrêté du 24 novembre 1967, articles 4 à 4-3 ; R413-14, R414-4 à R414-16, R417-1 à R417-13, R412-26.
import { source } from '../sources.js';
import { famille, film, images } from '../signes.js';
const camp = { r: 'r', env: 'camp', face: 0, dev: 0 }, ville = { r: 'r', env: 'ville', face: 0, dev: 0 }, croix = { r: 'x', env: 'ville' }, rue = { ...ville, pk: 1 };
const stop = x => ({ dit: { moi: 'stop:' + x } }), va = x => ({ dit: { moi: 'va:' + x } });
// Un accès interdit à d'autres : ils tournent ou s'arrêtent, moi je passe.
const autre = (k, c, qui, o = {}) => [{ ...camp, v: [[k, c, 1, 20, o]], sg: undefined }, qui];
const passe = (t, x) => [[t, x, 'd', 22]];
const signes = {
  B0: [{ ...ville }, 'Le rond est vide, sans aucun dessin : personne ne passe, dans aucun sens.', [['La rue est fermée aux véhicules', 'Voitures, motos, vélos : tout le monde est concerné.', 'd', 10, stop('Je m’arrête')]], ['Je prends une autre rue', 'Je peux encore entrer à pied, ou en poussant mon vélo à la main.', 'p', 11]],
  B1: [{ ...ville, nu: 1, sg: [['B1', 15], ['B1', 15, { g: 1 }]], v: [['voiture', 'rouge', 1, 60, { rot: 180 }]] }, 'Une barre blanche sur un rond rouge. Elle me barre la route.', [['Ceux d’en face ne m’attendent pas', 'La rue est à sens unique, dans l’autre sens. Ils occupent toute la largeur.', 'd', { moi: [[1.75, 9]], 0: [[1.75, 26]] }, { trace: [0], dit: { moi: 'stop:J’attends' } }]], ['Je n’entre jamais', 'Même pour 20 mètres, même en marche arrière. Cela coûte 135 € et 4 points.', 'd', { 0: [[1.2, 20]] }, stop('Interdit')]],
  B2a: [{ ...croix, mvS: 'T' }, 'Une flèche qui part à gauche, barrée : je ne tourne pas à gauche.', [['À la prochaine intersection', 'La rue de gauche m’est fermée. Le demi-tour aussi, car il se fait par la gauche.', 'd', 'ligne', { trace: ['S'] }]], ['Je continue', 'Tout droit ou à droite. Je ferai le tour plus loin.', 'd', 'passe']],
  B2b: [{ ...croix, mvS: 'T' }, 'Une flèche qui part à droite, barrée : je ne tourne pas à droite.', [['À la prochaine intersection', 'La rue de droite m’est fermée, même si elle semble vide.', 'd', 'ligne', { trace: ['S'] }]], ['Je continue', 'Tout droit ou à gauche.', 'd', 'passe']],
  B2c: [{ ...croix, mvS: 'G' }, 'Une flèche qui revient sur elle-même, barrée : pas de demi-tour.', [['Jusqu’à la prochaine intersection comprise', 'Ni dans la rue, ni au croisement.', 'd', 'ligne']], ['Tourner à gauche reste permis', 'Le panneau interdit de revenir en arrière, pas de prendre la rue de gauche.', 'd', 'passe', { trace: ['S'] }]],
  B3: [{ ...camp, v: [['voiture', 'rouge', 1, 32]] }, 'Deux voitures côte à côte, celle de gauche en rouge : je ne dépasse pas.', [['Je reste derrière', 'Même si la route est droite et vide. Souvent, un danger n’est pas visible d’ici.', 'd', { moi: [[1.75, 20]], 0: [[1.75, 38]] }, stop('Je reste derrière')]], ['Une exception', 'Je peux dépasser un vélo, un cyclomoteur ou une moto sans side-car, si la ligne au sol le permet.', 'p', { moi: [[1.75, 28]], 0: [[1.75, 46]] }]],
  B3a: [{ ...camp, v: [['camion', 'gris', 1, 34]] }, 'Un camion rouge à gauche d’une voiture : ce sont les camions qui ne dépassent pas.', [['Seulement les poids lourds', 'Les véhicules de marchandises de plus de 3,5 tonnes restent derrière.', 'd', { moi: [[1.75, 18]], 0: [[1.75, 34]] }]], ['En voiture, je peux dépasser', 'Si la ligne au sol, la visibilité et la distance le permettent.', 'd', [[-.4, 24], [-1.75, 32], [-1.75, 44], [1.75, 56], [1.75, 60]], { trace: ['moi'] }]],
  B4: [{ ...camp, tr: [[31, 'stop']] }, 'Le mot « douane », dans plusieurs langues : je m’arrête au poste.', [['Je m’arrête à la ligne', 'Je coupe la musique et j’attends les consignes des douaniers.', 'd', 27, stop('Arrêté')]], ['Je repars quand on me le dit', 'Pas avant, même si personne ne semble regarder.', 'd', 44, va('Je repars')]],
  B5a: [{ ...camp, tr: [[31, 'stop']], v: [['police', 'blanc', 1, 38, { lat: 4.6 }]], o: [['agent', '', 3.6, -33, 180, { agent: 'A' }]] }, 'Le mot « gendarmerie » : un contrôle est en place.', [['Je m’arrête', 'À la ligne ou à la hauteur du gendarme.', 'd', 27, stop('Arrêté')]], ['J’attends les consignes', 'Moteur coupé si on me le demande, mains visibles, papiers prêts.', 'p', 28]],
  B5b: [{ ...ville, tr: [[31, 'stop']], v: [['police', 'blanc', 1, 38, { lat: 2.6 }]], o: [['agent', '', 3.0, -33, 180, { agent: 'A' }]] }, 'Le mot « police » : un contrôle est en place.', [['Je m’arrête', 'À la ligne ou à la hauteur du policier.', 'd', 27, stop('Arrêté')]], ['J’attends les consignes', 'Moteur coupé si on me le demande, mains visibles, papiers prêts.', 'p', 28]],
  B5c: [{ r: 'r', env: 'auto', dev: 0, tr: [[31, 'stop']] }, 'Le mot « péage » : je dois m’arrêter pour payer.', [['Je m’arrête à la barrière', 'Je prends un ticket ou je paie, selon le péage.', 'd', 27, stop('Arrêté')]], ['Je repars', 'Quand la barrière est levée. Seules les voies de télépéage permettent de passer sans s’arrêter complètement.', 'd', 46]],
  B7a: [{ ...camp }, 'Une voiture et une moto, barrées : les véhicules à moteur n’entrent pas.', [['Je n’entre pas en voiture', 'Les motos non plus. Les vélos et les cyclomoteurs de moins de 50 cm³ passent.', 'd', 10, stop('Je m’arrête')]], ['Je fais demi-tour plus tôt', 'Je cherche ma route avant d’arriver au panneau.', 'p', 11]],
  B7b: [{ ...camp }, 'Une voiture, une moto et un cyclomoteur, barrés : aucun véhicule à moteur n’entre.', [['Je n’entre pas en voiture', 'Les motos et les cyclomoteurs non plus. Il reste les vélos et les piétons.', 'd', 10, stop('Je m’arrête')]], ['Je prends une autre route', 'Une petite plaque peut donner une exception, par exemple « sauf riverains ».', 'p', 11]],
  B8: [{ ...ville, v: [['camion', 'jaune', 1, 30]], sg: [['B8', 17]] }, 'Un camion : les véhicules qui transportent des marchandises n’entrent pas.', passe('En voiture, je passe', 'Le panneau ne concerne pas les voitures particulières.'), 0],
  B9a: [{ ...camp }, 'Un piéton, dans un rond rouge : on ne marche pas ici.', passe('En voiture, je passe', 'La route est jugée trop dangereuse pour les gens à pied.'), ['Je reste attentif', 'Quelqu’un en panne peut quand même marcher au bord.', 'p', 32]],
  B9b: [{ ...camp }, 'Un vélo, dans un rond rouge : les cyclistes n’entrent pas.', passe('En voiture, je passe', 'Attention à la couleur : le même vélo dans un rond **bleu** dit l’inverse, la piste est obligatoire pour eux.'), ['À vélo', 'Je descends et je pousse, ou je prends un autre chemin.', 'p', 32]],
  B9c: [{ ...camp }, 'Une charrette tirée par un cheval : elle n’entre pas.', passe('En voiture, je passe', 'Seuls les véhicules tirés par un animal sont concernés.')],
  B9d: [{ ...camp, v: [['tracteur', 'vert', 1, 40, { lat: 6.2 }]] }, 'Un tracteur : les engins agricoles à moteur n’entrent pas.', passe('En voiture, je passe', 'Ces engins lents seraient dangereux ici.')],
  B9e: [{ ...ville }, 'Une personne qui pousse une charrette : elle ne passe pas.', passe('En voiture, je passe', 'Le panneau vise les voitures à bras, comme celles des marchés.')],
  B9f: [{ ...ville }, 'Un bus vu de côté : les bus et les cars n’entrent pas.', passe('En voiture, je passe', 'La rue est souvent trop étroite pour eux.')],
  B9g: [{ ...camp }, 'Un cyclomoteur : les deux-roues de moins de 50 cm³ n’entrent pas.', passe('En voiture, je passe', 'Les motos passent aussi : elles ont leur propre panneau.')],
  B9h: [{ ...camp }, 'Une moto : les motos n’entrent pas.', passe('En voiture, je passe', 'Les cyclomoteurs passent aussi : ils ont leur propre panneau.')],
  B9i: [{ ...camp, att: 'caravane' }, 'Une caravane : interdit si je tire une caravane ou une remorque de plus de 250 kg.', [['Avec ma caravane, je n’entre pas', 'La route est peut-être étroite, en pente ou sans demi-tour possible.', 'd', 9, stop('Je m’arrête')]], ['Sans remorque, je passe', 'Une petite remorque de 250 kg au plus passe aussi.', 'p', 11]],
  B10a: [{ ...camp, v: [['camion', 'gris', 1, 34]], sg: [['B10a', 17]] }, 'Un camion entre deux flèches couchées : c’est la longueur qui compte, chargement compris.', passe('Ma voiture passe', 'Elle mesure environ 4 mètres. Avec une caravane, je fais le total des deux.'), 0],
  B11: [{ ...camp }, 'Deux flèches qui se serrent sur les côtés : c’est la largeur qui compte.', passe('Je connais ma largeur', 'Une voiture fait environ 1,80 m, et plutôt 2 m avec les rétroviseurs.'), ['Si je doute, je n’entre pas', 'Je compte aussi ce qui dépasse, comme un vélo accroché derrière.', 'p', 26]],
  B12: [{ ...camp, moi: ['voiture', 'bleu', { coffre: 1 }] }, 'Deux flèches en haut et en bas : c’est la hauteur qui compte.', [['Un pont bas arrive', 'Une voiture passe presque partout, mais pas toujours avec quelque chose sur le toit.', 'd', 10]], ['Je pense à mon toit', 'Un coffre ou des vélos ajoutent 40 cm à plus d’un mètre. Je note la hauteur totale avant de partir.', 'd', 13]],
  B13: [{ ...camp, v: [['camion', 'vert', 1, 34]], sg: [['B13', 17]] }, 'Un nombre et un « t » : c’est le poids, en tonnes.', passe('Ma voiture passe', 'Le nombre se compare au poids maximal écrit sur la carte grise, pas au poids du jour.'), 0],
  B13a: [{ ...camp, v: [['camion', 'vert', 1, 34]], sg: [['B13a', 17]] }, 'Un nombre au-dessus d’un essieu : c’est le poids posé sur une seule paire de roues.', passe('Ma voiture passe', 'Il s’agit de protéger une route ou un pont fragile des camions lourds.'), 0],
  B14: [{ ...camp, sp: 80 }, 'Un nombre dans un rond rouge : c’est la vitesse **maximale**, en km/h.', [['Elle commence au panneau', 'Je dois déjà rouler à cette vitesse quand je passe devant.', 'd', 15]], ['Jusqu’à quand ?', 'Jusqu’à un panneau de fin, un autre nombre, ou la prochaine intersection.', 'd', 40]],
  B16: [{ ...ville }, 'Un klaxon barré : pas de bruit ici, souvent près d’un hôpital.', passe('Je ne klaxonne pas', 'Même pour dire bonjour ou pour presser quelqu’un.'), ['Sauf danger immédiat', 'Si un enfant court devant moi, je klaxonne : là, c’est permis.', 'p', 32]],
  B17: [{ ...camp, v: [['camion', 'gris', 1, 60]] }, 'Deux véhicules et un nombre entre eux : la distance minimale à garder.', [['Je laisse un grand vide', 'Au moins la distance écrite. C’est fréquent sur un pont ou dans un tunnel.', 'd', { moi: [[1.75, 16]], 0: [[1.75, 86]] }]], ['Je me repère', 'Sur autoroute, entre deux balises, 70 mètres font presque deux traits de la bande de droite.', 'p', 20]],
  B18a: [{ ...camp }, 'Un véhicule en feu : produits explosifs ou inflammables.', passe('En voiture, je passe', 'Le panneau vise les transports dangereux, pas le réservoir de ma voiture.')],
  B18b: [{ ...camp }, 'Une charge au-dessus de l’eau : produits qui peuvent polluer l’eau.', passe('En voiture, je passe', 'La route longe souvent une réserve d’eau potable. Un accident la salirait.')],
  B18c: [{ ...camp }, 'Un camion orange à l’arrière : transport de matières dangereuses.', passe('En voiture, je passe', 'Ces camions portent une plaque orange. Je leur laisse beaucoup de place.')],
  B14x: 0
};
delete signes.B14x;
const gare = [['voiture', 'gris', 0, 16], ['voiture', 'noir', 0, 37]];
const signesStat = {
  B6a1: [{ ...rue, nu: 1, v: [['voiture', 'gris', 0, 16], ['voiture', 'noir', 0, 37]], sg: [['B6a1', 21]] }, 'Une seule barre rouge sur fond bleu : le **stationnement** est interdit.', [['Je peux m’arrêter un instant', 'Pour déposer quelqu’un ou charger un sac. Je reste au volant ou juste à côté.', 'd', [[1.75, 17], [4.2, 25], [4.6, 28], [4.6, 29]], { trace: ['moi'], dit: { moi: 'Arrêt court' } }]], ['Je ne laisse pas ma voiture', 'Si je m’éloigne, même 5 minutes, c’est du stationnement.', 'd', [[4.2, 31], [1.9, 40], [1.75, 45], [1.75, 48]], { trace: ['moi'] }]],
  B6a2: [{ ...rue }, '« 1.15 » écrit en haut : interdit du **1er au 15** du mois, de ce côté.', [['Le côté change tous les 15 jours', 'Du 1er au 15, je me gare en face. Du 16 à la fin du mois, de ce côté.', 'd', 20]], ['Le jour du changement', 'Je déplace ma voiture le dernier soir, entre 20 h 30 et 21 h.', 'p', 28]],
  B6a3: [{ ...rue }, '« 16.31 » écrit en bas : interdit du **16 à la fin** du mois, de ce côté.', [['Le côté change tous les 15 jours', 'Du 1er au 15, je me gare de ce côté. Du 16 à la fin du mois, en face.', 'd', 20]], ['Le jour du changement', 'Je déplace ma voiture le dernier soir, entre 20 h 30 et 21 h.', 'p', 28]],
  B6d: [{ ...ville }, 'Deux barres en croix : même un **arrêt** court est interdit.', [['Je ne m’arrête pas', 'Pas même une seconde pour déposer un ami.', 'd', 24]], ['Pourquoi si strict ?', 'Une voiture arrêtée ici cacherait la vue ou bloquerait tout le monde. Je m’arrête plus loin.', 'd', 44]]
};
const signesObl = {
  'B21-1': [{ ...croix, mvS: 'D', no: 'N', r: 't' }, 'Une flèche blanche qui tourne à droite, sur fond bleu : c’est la seule direction permise.', [['Je tourne avant le panneau', 'Il est souvent posé juste en face, là où je ne dois pas aller.', 'd', 'ligne', { trace: ['S'] }]], ['Je mets mon clignotant', 'Même si je n’ai pas le choix, les autres doivent le savoir.', 'd', 'passe']],
  'B21-2': [{ ...croix, mvS: 'G', no: 'N', r: 't' }, 'Une flèche blanche qui tourne à gauche, sur fond bleu : c’est la seule direction permise.', [['Je tourne avant le panneau', 'Il est souvent posé juste en face, là où je ne dois pas aller.', 'd', 'ligne', { trace: ['S'] }]], ['Je laisse passer ceux d’en face', 'Tourner à gauche est obligatoire, mais ne me donne pas la priorité.', 'd', 'passe']],
  B21a1: [{ ...ville, sg: [['B21a1', 26, { lat: 0, h: 1.1 }]] }, 'Une flèche qui descend vers la droite : je passe par là.', [['L’obstacle est devant', 'Souvent un îlot au milieu de la rue.', 'd', 14]], ['Je passe à droite du panneau', 'Jamais de l’autre côté : c’est la voie de ceux d’en face.', 'd', [[2.1, 24], [2.1, 32], [1.75, 38], [1.75, 42]], { trace: ['moi'] }]],
  B21a2: [{ ...ville, sg: [['B21a2', 26, { lat: 3.1, h: 1.1 }]] }, 'Une flèche qui descend vers la gauche : je passe par là.', [['L’obstacle est devant', 'Souvent un chantier au bord de la rue.', 'd', 13]], ['Je passe à gauche du panneau', 'Je regarde d’abord si quelqu’un arrive en face ou me dépasse.', 'd', [[.3, 21], [0, 27], [1.75, 38], [1.75, 42]], { trace: ['moi'] }]],
  B21b: [{ ...croix, mvS: 'T' }, 'Une flèche tout droit, sur fond bleu : je ne tourne pas.', [['À la prochaine intersection', 'Ni à droite, ni à gauche, même si la rue est libre.', 'd', 'ligne', { trace: ['S'] }]], ['Je continue tout droit', 'Je pourrai tourner au croisement suivant.', 'd', 'passe']],
  B21c1: [{ ...croix, mvS: 'D' }, 'Une flèche qui part à droite, plus haut : je tourne à droite **après** le panneau.', [['À la prochaine intersection', 'Je mets mon clignotant et je serre à droite.', 'd', 'ligne', { trace: ['S'] }]], ['Je tourne à droite', 'Je laisse passer les piétons qui traversent la rue où j’entre.', 'd', 'passe']],
  B21c2: [{ ...croix, mvS: 'G' }, 'Une flèche qui part à gauche, plus haut : je tourne à gauche **après** le panneau.', [['À la prochaine intersection', 'Je mets mon clignotant et je me place au milieu de la rue.', 'd', 'ligne', { trace: ['S'] }]], ['Je tourne à gauche', 'Après avoir laissé passer ceux qui arrivent en face.', 'd', 'passe']],
  B21d1: [{ ...croix, mvS: 'D' }, 'Deux flèches : tout droit ou à droite.', [['La gauche est fermée', 'C’est une autre façon de dire « interdit de tourner à gauche ».', 'd', 'ligne']], ['Je choisis', 'Tout droit ou à droite, avec mon clignotant si je tourne.', 'd', 'passe', { trace: ['S'] }]],
  B21d2: [{ ...croix, mvS: 'G' }, 'Deux flèches : tout droit ou à gauche.', [['La droite est fermée', 'C’est une autre façon de dire « interdit de tourner à droite ».', 'd', 'ligne']], ['Je choisis', 'Tout droit ou à gauche, avec mon clignotant si je tourne.', 'd', 'passe', { trace: ['S'] }]],
  B21e: [{ ...croix, r: 't', no: 'N', mvS: 'D' }, 'Deux flèches opposées : à droite ou à gauche, jamais tout droit.', [['La route s’arrête en face', 'Ou la rue d’en face est à sens interdit.', 'd', 'ligne']], ['Je choisis', 'Je mets mon clignotant assez tôt, puis je tourne.', 'd', 'passe', { trace: ['S'] }]],
  B22a: [{ ...ville, bc: 'v', v: [['velo', 'vert', 'C', 24]] }, 'Un vélo blanc sur fond bleu : la piste est obligatoire pour les cyclistes.', [['Les vélos roulent là', 'Et seulement eux. Ni voiture, ni moto, ni cyclomoteur, sauf plaque contraire.', 'd', { moi: [[1.75, 15]], 0: [[4.4, 30]] }]], ['Je ne roule pas et je ne me gare pas dessus', 'Avant de tourner à droite, je regarde si un vélo y arrive : il va tout droit, il passe.', 'd', { moi: [[1.75, 24]], 0: [[4.4, 42]] }]],
  B22b: [{ ...ville }, 'Un adulte et un enfant, en blanc sur bleu : ce chemin est pour les piétons.', [['Ils doivent le prendre', 'Et personne d’autre n’a le droit d’y rouler.', 'd', 18]], ['Je n’y entre pas', 'Ni en voiture, ni à vélo.', 'p', 26]],
  B22c: [{ ...camp }, 'Un cavalier, en blanc sur bleu : ce chemin est pour les chevaux.', [['Les cavaliers doivent le prendre', 'Il longe souvent la route.', 'd', 18]], ['Je reste sur la route', 'Je ralentis : un cheval peut faire un écart.', 'p', 26]],
  B25: [{ r: 'r', env: 'auto', el: 2, dev: 0 }, 'Un nombre blanc sur fond bleu : une vitesse **minimale**.', [['Je roule au moins à cette vitesse', 'Un véhicule trop lent ici serait dangereux pour ceux qui arrivent derrière.', 'd', 22]], ['Si je ne peux pas', 'Je prends une autre voie ou une autre route. En cas de bouchon, bien sûr, je suis les autres.', 'p', 34]],
  B26: [{ r: 'r', env: 'mont', w: 'neige', face: 0, dev: 0 }, 'Une roue entourée d’une chaîne : je ne continue pas sans chaînes.', [['Je les monte avant', 'Sur un emplacement plat, à l’écart de la route. Sur au moins deux roues motrices.', 'd', 13, stop('Je m’arrête')]], ['Je roule doucement', 'À 50 km/h au plus. Une plaque peut accepter les pneus neige à la place.', 'p', 26]],
  B27a: [{ ...ville, nl: 2, vr: 'BUS', el: 2, v: [['bus', 'blanc', 1, 24]] }, 'Un bus blanc sur fond bleu : cette voie est pour les bus.', [['Les bus roulent à droite', 'La ligne au sol est plus épaisse, et le mot BUS est peint.', 'd', [[-1.75, 16]]]], ['Je n’y roule pas', 'Même s’il y a un bouchon. Les taxis et les vélos n’y vont que si une plaque le dit.', 'd', { moi: [[-1.75, 32]], 0: [[1.75, 46]] }]],
  B27b: [{ ...croix, tramv: 1, v: [['tram', 'vert', 'W', 'T', 24]] }, 'Un tramway blanc sur fond bleu : cette voie est pour les tramways.', [['Ils ont leur propre voie', 'Je la traverse seulement là où la route la coupe.', 'd', { S: 'ligne', W: 'passe' }, { dit: { S: 'stop:J’attends' } }]], ['Je ne roule jamais sur les rails réservés', 'Et je ne m’arrête pas dessus.', 'd', 'passe']]
};
const signesFin = {
  B31: [{ ...camp }, 'Un rond blanc barré de noir, sans rien dedans : **toutes** les interdictions d’avant s’arrêtent.', [['La vitesse et le dépassement', 'Ce sont celles qui visent les véhicules en mouvement. Le stationnement n’est pas concerné.', 'd', 24]], ['Je reviens à la règle de la route', 'Sur une route à double sens, hors agglomération, c’est 80 km/h en général.', 'p', 34]],
  B33: [{ ...camp }, 'Le nombre est barré : cette limite est finie.', [['Je peux accélérer, mais pas trop', 'La limite normale de la route revient, pas la liberté.', 'd', 24]], ['Quelle vitesse ?', '80 km/h sur une route ordinaire, 50 en ville, 130 sur autoroute s’il fait beau.', 'p', 36]],
  B34: [{ ...camp, v: [['voiture', 'rouge', 1, 30]] }, 'Les deux voitures sont barrées de noir : je peux de nouveau dépasser.', [['Je vérifie d’abord', 'La ligne au sol, la visibilité, ceux d’en face et ceux de derrière.', 'd', { moi: [[1.75, 18]], 0: [[1.75, 32]] }]], ['Si tout est bon, je dépasse', 'Le panneau me rend le droit de le faire, il ne dit pas que c’est sans danger.', 'd', { moi: [[-.4, 24], [-1.75, 32], [-1.75, 48], [1.75, 60], [1.75, 64]], 0: [[1.75, 42]] }, { trace: ['moi'] }]],
  B35: [{ ...ville }, 'Le klaxon est barré de noir : l’interdiction est finie.', [['La règle normale revient', 'En ville, le klaxon ne sert qu’en cas de danger immédiat.', 'd', 24]], ['Hors de la ville', 'Je peux klaxonner brièvement pour avertir de ma présence, par exemple avant un virage sans visibilité.', 'p', 34]],
  B40: [{ ...ville, bc: 'v', v: [['velo', 'vert', 'C', 22]] }, 'Le vélo est barré : la piste obligatoire s’arrête là.', [['Un cycliste peut revenir devant moi', 'Il rejoint la rue, donc ma voie.', 'd', { moi: [[1.75, 10]], 0: [[3.6, 27], [2.3, 33], [2.3, 36]] }, { trace: [0] }]], ['Je lui laisse la place', 'Je ralentis et je reste derrière, puis je dépasse avec un mètre au moins.', 'd', { moi: [[1.75, 20]], 0: [[2.3, 44]] }]],
  B41: [{ ...ville }, 'Les piétons sont barrés : leur chemin obligatoire s’arrête.', [['Ils peuvent marcher ailleurs', 'Et parfois au bord de la route.', 'd', 24]], ['Je ralentis', 'Je regarde le bas-côté.', 'p', 34]],
  B42: [{ ...camp }, 'Le cavalier est barré : le chemin des chevaux s’arrête.', [['Un cheval peut revenir sur la route', 'Il roule comme un véhicule lent : à droite.', 'd', 24]], ['Je ralentis', 'Je passe loin, sans klaxonner.', 'p', 34]],
  B43: [{ r: 'r', env: 'auto', el: 2, dev: 0 }, 'Le nombre blanc est barré de rouge : la vitesse minimale est finie.', [['Des véhicules lents peuvent être là', 'Je fais attention devant moi.', 'd', 24]], ['La vitesse maximale, elle, continue', 'Ce sont deux règles différentes.', 'p', 34]],
  B44: [{ r: 'r', env: 'mont', w: 'neige', face: 0, dev: 0 }, 'La chaîne est barrée : je n’en ai plus besoin.', [['Je m’arrête à l’écart', 'Je les enlève vite : elles s’abîment sur une route sans neige.', 'd', [[1.75, 16], [3.3, 24], [3.4, 27]]]], ['La route peut encore glisser', 'Je garde une allure douce.', 'p', 34]],
  B45: [{ ...ville, nl: 2, el: 2 }, 'Le bus est barré : la voie réservée s’arrête.', [['La voie s’ouvre à tous', 'Je peux y aller, avec mon clignotant.', 'd', [[-1.75, 18], [-.5, 24], [1.75, 34], [1.75, 38]], { trace: ['moi'] }]], ['Je vérifie à droite', 'Un bus ou un vélo peut encore y rouler.', 'retroD']],
  C108: [{ ...camp }, 'La voiture blanche est barrée : la route rapide s’arrête.', [['Les lents reviennent', 'Piétons, vélos et tracteurs peuvent de nouveau être là. Des croisements aussi.', 'd', 24]], ['Je ralentis', 'Je reprends mes habitudes de route ordinaire.', 'p', 34]],
  C112: [{ ...camp }, 'Le tunnel est barré : j’en sors.', [['La lumière change d’un coup', 'Et le vent de côté peut me surprendre.', 'd', 24]], ['Je vérifie mes feux', 'En plein jour, je les laisse si besoin. La nuit, je les garde.', 'p', 34]],
  C114: [{ ...ville, bc: 'v', v: [['velo', 'vert', 'C', 22]] }, 'Le vélo dans le carré est barré : la piste conseillée s’arrête.', [['Un cycliste peut revenir devant moi', 'Il rejoint la rue, donc ma voie.', 'd', { moi: [[1.75, 10]], 0: [[3.6, 27], [2.3, 33], [2.3, 36]] }, { trace: [0] }]], ['Je lui laisse la place', 'Je ralentis et je reste derrière, puis je dépasse avec un mètre au moins.', 'd', { moi: [[1.75, 20]], 0: [[2.3, 44]] }]],
  C208: [{ r: 'r', env: 'auto', dev: 0 }, 'L’autoroute est barrée : elle s’arrête ici.', [['La vitesse baisse', 'Un panneau donne souvent la nouvelle limite, étape par étape.', 'd', 24]], ['Je regarde mon compteur', 'Après une heure à 130, rouler à 80 semble très lent. Mon œil me trompe, pas le compteur.', 'p', 34]]
};
const arret = 'article R417-10';
export default {
  interdit: {
    titre: 'Les panneaux d’interdiction', resume: 'Rond à bord rouge : quelque chose est interdit. L’interdiction commence au panneau.',
    panneau: famille({ vu: ['Un rond à bord rouge', 'Rond et rouge : **interdit**. La règle commence à la hauteur du panneau.'], scene: camp, signes }),
    films: {
      duree: film('Jusqu’à quand ?', { r: 'x', env: 'camp', sg: [['B14', 'S', { d: 24 }]] }, [
        ['L’interdiction commence ici', 'À la hauteur du panneau, pas avant, pas après.', 'p', 30],
        ['Elle dure', 'Tant qu’aucun panneau ne dit le contraire.', 'd', 13],
        ['La prochaine intersection l’arrête', 'Celui qui arrive par la rue de droite n’a pas vu le panneau. La règle ne peut donc pas continuer pour lui.', 'd', 'ligne'],
        ['Après le croisement', 'Si l’interdiction continue, le panneau est répété.', 'd', 'passe']
      ], { libre: 1 }),
      formes: images('Comparer', [
        ['Rond, bord rouge', '**Interdit.** Le dessin montre ce qui est interdit, ou à qui.', 'p:B3 B14 B9b'],
        ['Rond, fond bleu', '**Obligatoire.** Je dois faire ce qui est dessiné.', 'p:B21b B22a B26'],
        ['Rond blanc barré', '**Fini.** Une interdiction s’arrête.', 'p:B31 B34'],
        ['Rond rouge plein', 'Le **sens interdit** : je n’entre pas.', 'p:B1']
      ])
    },
    astuce: ['Pour m’en souvenir', 'Rouge, je n’ai pas le droit. Bleu, je suis obligé.'],
    pieges: [['L’erreur classique', 'Confondre le vélo sur fond bleu et le vélo dans un rond rouge. Bleu : la piste est pour eux. Rouge : ils n’entrent pas.'], ['Avec une zone, c’est différent', 'Si le mot ZONE est écrit, la règle continue après les intersections, jusqu’au panneau de sortie.']],
    source: source('arrêté du 24 novembre 1967, article 4')
  },
  statPanneau: {
    titre: 'S’arrêter ou stationner', resume: 'Une barre : je ne laisse pas ma voiture. Deux barres : je ne m’arrête même pas.',
    panneau: famille({ vu: ['Un rond bleu à bord rouge', 'Bleu et rouge ensemble : ce panneau parle toujours de **se garer**.'], scene: rue, signes: signesStat }),
    films: {
      arret: film('L’arrêt', { ...rue, nu: 1, v: [['voiture', 'gris', 0, 16], ['voiture', 'noir', 0, 37]], sg: [['B6a1', 21]], o: [['pieton', 'orange', 6.4, -28.6, 60, { arret: 1 }]] }, [
        ['Je veux déposer quelqu’un', 'Je mets mon clignotant et je me range.', 'd', [[1.75, 17], [4.2, 25], [4.6, 28], [4.6, 29]], { trace: ['moi'] }],
        ['C’est un arrêt', 'Le temps de monter, descendre ou charger. Je reste au volant ou **tout près**, prêt à repartir.', { p: [-3.5, 3.6, -9], v: [4.4, .7, .5], f: 40 }],
        ['Je repars', 'Rétroviseur, angle mort, clignotant : je laisse passer ceux qui roulent.', 'd', [[4.2, 31], [1.9, 40], [1.75, 45], [1.75, 48]], { trace: ['moi'] }]
      ]),
      stat: film('Le stationnement', { ...rue, nu: 1, v: gare }, [
        ['Je laisse ma voiture', 'Je m’éloigne, même pour 5 minutes, même avec les feux de détresse.', 'd', [[1.75, 17], [4.2, 25], [4.6, 28], [4.6, 29]], { trace: ['moi'] }],
        ['C’est un stationnement', 'Le moteur éteint ou allumé ne change rien. Ce qui compte : je ne suis plus là pour la déplacer.', { p: [-3.5, 3.6, -9], v: [4.4, .7, .5], f: 40 }]
      ]),
      cote: film('De quel côté ?', { ...rue, sg: [['B6a1', 12]] }, [
        ['Le panneau est à droite', 'Il parle seulement de **son** côté de la rue.', 'p', 4],
        ['Il commence ici', 'Et il dure jusqu’à la prochaine intersection, sauf si une flèche dit autre chose.', 'd', 18],
        ['En face, je regarde ses propres panneaux', 'Le côté gauche a sa règle à lui.', ['pov', -28], 20]
      ])
    },
    astuce: ['Pour m’en souvenir', 'Une barre, un seul droit perdu. Deux barres, les deux.'],
    pieges: [['L’erreur classique', 'Croire que les feux de détresse donnent le droit de se garer. Ils n’en donnent aucun.'], ['Un arrêt aussi peut gêner', 'Sur un passage piéton, une piste cyclable ou devant un garage, c’est interdit même sans panneau.']],
    panneaux: [['B6a1', 'Stationnement interdit. L’arrêt court reste permis.'], ['B6d', 'Arrêt et stationnement interdits.']], source: source('articles R110-2 et R417-10')
  },
  obligation: {
    titre: 'Les panneaux d’obligation', resume: 'Rond à fond bleu : je suis obligé de faire ce qui est dessiné.',
    panneau: famille({ vu: ['Un rond à fond bleu', 'Rond et bleu : **obligatoire**. Je dois faire ce qui est dessiné.'], scene: ville, signes: signesObl }),
    films: {
      fleches: images('Bien lire les flèches', [
        ['La flèche part tout de suite', 'Elle est couchée : je tourne **avant** le panneau.', 'p:B21-1'],
        ['La flèche monte puis tourne', 'Je tourne **après** le panneau, à la prochaine intersection.', 'p:B21c1'],
        ['La flèche descend en biais', 'Je passe de ce côté de l’obstacle.', 'p:B21a1']
      ]),
      formes: images('Comparer', [
        ['Rond bleu', '**Obligatoire.**', 'p:B21b B25'],
        ['Carré bleu', 'Une **information**, sans obligation.', 'p:C12 C113'],
        ['Rond à bord rouge', '**Interdit.**', 'p:B2a B14']
      ])
    },
    astuce: ['Pour m’en souvenir', 'Bleu et rond : je dois. Bleu et carré : on m’informe.'],
    pieges: [['L’erreur classique', 'Confondre 30 sur fond bleu et 30 dans un rond rouge. Bleu : au moins 30. Rouge : 30 au plus.'], ['Obligatoire ne veut pas dire prioritaire', 'Si je dois tourner à gauche, je laisse quand même passer ceux d’en face.']],
    source: source('arrêté du 24 novembre 1967, article 4')
  },
  fin: {
    titre: 'Les panneaux de fin', resume: 'Une barre en travers : la règle s’arrête ici, et la règle normale revient.',
    panneau: famille({ vu: ['Un panneau barré', 'Une barre en travers : quelque chose **s’arrête** ici.'], scene: camp, signes: signesFin }),
    films: { vitesse: film('Fin de 70', { ...camp, sg: [['B33_70', 15]], sp: 70 }, [
      ['Je roulais à 70', 'Un panneau me l’avait demandé.', 'p', 5],
      ['Le 70 est barré', 'Cette limite ne compte plus.', 'n'],
      ['La règle normale revient', 'Ici : une route à double sens, hors agglomération. Donc 80 km/h, sauf si le département a choisi 90.', 'd', 24],
      ['J’accélère en douceur', 'Jusqu’à 80, si la route et le temps le permettent.', 'd', 44]
    ]) },
    astuce: ['Pour m’en souvenir', 'Barré ne veut pas dire libre. Je me demande : sur cette route, sans panneau, à combien je roule ?'],
    pieges: [['L’erreur classique', 'Lire « fin de 70 » et penser que je dois rouler à 70, ou que je peux rouler à la vitesse que je veux.'], ['Deux façons de finir', 'Le panneau avec un nombre barré arrête cette limite. Le rond blanc barré, sans dessin, arrête tout.']],
    panneaux: [['B31', 'Fin de toutes les interdictions, pour ceux qui roulent.'], ['B33_70', 'Fin de la limite à 70.'], ['B34', 'Fin de l’interdiction de dépasser.']], source: source('articles R413-2 et R413-3')
  }
};
