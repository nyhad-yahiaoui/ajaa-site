# AJAA : direction artistique et UX (refonte 2027)

## Audit de la version précédente
**À garder** : le contenu et sa voix, les vraies photos, la maison pièce par pièce, le logo en trois calques, le mode calme, les trois langues.
**À corriger** : une seule page de 24 000 px ; un aplat pastel par section ; des rectangles arrondis partout ; des titres tous de même force ; des dessins vectoriels génériques devant des photos cachées ; quatre façons concurrentes de montrer la maison.

## Concept : « la ligne qui s'emboîte »
L'accueil s'ouvre sur le nom de l'association, puis explique le logo : une maison en trois pièces, une couleur par groupe. Le logo donne une règle plutôt qu'un décor : **un bord qui porte un tenon, un autre qui l'attend**. On la retrouve dans la barre de navigation, les boutons (deux pièces qui se joignent au survol) et le passage entre les trois groupes. Ailleurs, rien.

## Système
- **Couleurs** : encre `#16244F` (texte, actions), fond bleu pastel très clair `#EDF4FC`. Bleu, orange et vert officiels : **uniquement** pour les trois groupes et le logo. Champs : bleu doux, pêche, sauge, lilas, sable, un seul à la fois à l'écran.
- **Caractères** : Young Serif (titres), Atkinson Hyperlegible Next (texte, dessinée pour la lisibilité), El Messiri et IBM Plex Sans Arabic pour l'arabe. Échelle : 16, 18, 22, 28, 40, 60, 84 px. Lignes de 65 caractères au plus.
- **Grille** : 12 colonnes, 1320 px, gouttière de 16 à 32 px. Espaces : 8, 12, 20, 32, 52, 84, 136.
- **Rayons** : les photos rectangulaires ont des coins presque droits (3 px) ; seules les pièces, et ce qui se touche, sont rondes.
- **Dessin** : trait d'encre et aplats, sans dégradé ni ombre portée. L'axonométrie, la pièce à régler et le guide partagent cette langue.
- **Mouvement** : il répond à un geste ou raconte (ouverture, défilement de l'accueil). Une seule chose bouge à la fois. Le mode calme et le réglage du système arrêtent tout.
- **Guide** (petite maison au trait) : il accompagne dans la maison, remercie après un envoi, apparaît sur une page introuvable. Nulle part ailleurs.

## Parcours
| Visiteur | Chemin |
|---|---|
| Famille | Accueil, La maison, Contact (sujet « Accompagnement ») |
| Personne autiste | La maison (voir avant de venir), horaires, mode calme |
| Professionnel | Comprendre l'autisme, L'association |
| Bénévole, donateur, partenaire | Nous soutenir, Contact déjà rempli |
| Curieux | Accueil, qui raconte tout en cinq temps |

Sept pages : Accueil, L'association, La maison, La communauté, Comprendre l'autisme, Nous soutenir, Contact.

## La maison, les activités et la plante

- **La maison** s'ouvre sur le dessin où le guide se promène ; la maquette 3D (chargée seulement si on la demande) et le plan montrent les mêmes pièces, avec le guide au même endroit.
- **Les activités** sont dix tuiles illustrées. Chacune s'ouvre sur ses propres photos (`src/data/activities.ts`).
- **La plante** de « Aidez-nous à grandir » gagne une branche par calendrier choisi par le visiteur. Elle ne compte pas les ventes réelles.
- **Couleurs** : le bleu, l'orange et le vert sont un ton plus doux que ceux du logo d'origine (#204493, #F07F31, #38AC50), à la demande de l'association, et identiques dans le logo du site et sur les pages. Les imprimés gardent les couleurs d'origine.
- **Les scènes du guide** (`Skit.astro`, `src/scripts/skits.ts`) remplacent les photos à côté des textes. Elles ne jouent que lorsqu'elles sont visibles et s'arrêtent en mode calme. Les photos d'activités n'apparaissent que dans leur catégorie.
