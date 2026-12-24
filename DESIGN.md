# Règles de design de N40

Une page, à relire avant d'ajouter un écran. Inspiré des principes publics d'Apple (Color, Buttons, Layout) : moins de choses, chacune à sa place.

## La couleur a un sens, un seul
- **Bleu** : ce qui se touche ou ce qui est choisi. Jamais une décoration.
- **Rouge** : une erreur, une alerte, une suppression. **Vert** : réussi.
- **Jaune** : la route seulement (marquage, bornes, panneaux).
- **Tout le reste** : blanc, gris, noir. Fond de page toujours blanc.
- La couleur ne porte jamais seule une information : un mot, une coche ou une graisse l'accompagne.
- Exception voulue, c'est l'identité du site : le logo, les vrais panneaux, le grand panneau bleu, les bornes de la route, la police Overpass.

## Une seule chose en avant
- Un bouton plein par écran (`.pan`), deux au grand maximum. Les autres : gris (`.pan.blanc`) ou texte bleu (`.lien`).
- Une seule chose mise en avant : le grand panneau bleu (`.direction.vedette`, bouton blanc), comme sur l'accueil. Jamais de bordure de couleur ailleurs.
- L'onglet actif garde son bloc bleu plein, icône et texte blancs (choix de l'éditeur).
- On met en avant par le style, pas par la taille.
- Le double filet « panneau routier » est réservé au panneau bleu, aux vrais panneaux et au logo : pas aux boutons.

## Des listes groupées, pas des cartes empilées
- Les choix de même rang vont dans une `Liste` : un titre, des lignes sans cadre, un filet entre elles.
- Une `Rangee` = icône simple, titre, une ligne courte, valeur à droite, chevron. Toute la ligne se touche, 56 px au moins.
- À droite, seulement un chiffre ou un mot court. Un état en toutes lettres (« En attente de réponse ») passe sous le texte : le titre garde toute la largeur.
- On montre le plus utile, le reste passe derrière une ligne (historique, tous les amis, code reçu).

## Icônes, texte, espace
- Un seul jeu de traits (`Ico`), une seule couleur, sans pastille ni cadre. Le même dessin partout pour la même chose.
- Gras pour les titres et les valeurs. Texte secondaire en `--doux`, jamais plus clair (contraste 4,5 au moins).
- Arrondis : 14 px pour un panneau, 12 px pour un bouton ou un champ, rond pour un portrait. Rien d'autre.
- Espaces : 4, 8, 12, 16, 24, 40.
- Zone tactile : 44 px au moins. Animations courtes, coupées si la personne le demande.
- Titre d'écran sur une ligne, contenu visible tout de suite sur téléphone, explication après.
