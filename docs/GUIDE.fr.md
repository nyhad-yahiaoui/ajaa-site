# Guide de mise à jour du site

Site de l'**Association Jeunes et Adultes Autistes (AJAA)**, Béjaïa. Français (par défaut), arabe (RTL) et anglais.

## Démarrer

Node 22 ou plus récent.

- `npm install`
- `npm run dev` : site en local avec rechargement
- `npm run build` : version finale dans `dist/`
- `npm test` : tous les tests dans un vrai navigateur (la première fois : `npx playwright install chromium`)
- `npm run check` : vérification des types
- `npm run apercu` : tout le site dans un seul fichier, `apercu/AJAA-apercu.html`, à ouvrir d’un double-clic ou à envoyer

## Modifier le contenu

| Je veux changer… | Fichier |
|---|---|
| Téléphones, e-mail, Facebook, adresse du site | `src/data/site.ts` |
| Les textes | `src/i18n/fr.ts`, `ar.ts`, `en.ts` (mêmes clés dans les trois) |
| Les activités et leurs photos | `src/data/activities.ts` |
| Les pièces de la maison / leur couleur | `src/data/plan.ts` / `src/data/rooms.ts` |
| Les chiffres de l'association (personnes accompagnées, liste d'attente, équipe) | `src/data/today.ts` |
| Les chiffres du recensement | `src/data/census.ts` |
| Les couleurs et la typographie | début de `src/styles/global.css` |
| Les photos | `public/img/` (WebP), dimensions dans `src/data/images.json` |

Si une clé manque dans une langue, `npm run check` le signale.

### Encadrés « À compléter »

Les informations absentes des sources sont signalées par un trait sur le côté : membres du bureau, coordonnées de don, prix et points de vente du calendrier. Remplacez le texte dans les trois fichiers `src/i18n/`, ou masquez tous les encadrés avec `SHOW_PLACEHOLDERS = false` dans `src/data/site.ts`.

### Vente des calendriers : « Aidez-nous à grandir »

La section est ouverte. Les commandes arrivent par le formulaire de contact. Noms, prix (en dinars) et couvertures : `src/data/calendars.ts` ; tant qu'un prix vaut `null`, le site affiche « Prix sur demande ». Pour retirer la section, y passer `VENTE_OUVERTE` à `false`.

La commande arrive comme un message du formulaire de contact. L'association répond avec les coordonnées de paiement, puis envoie le PDF par e-mail. **Ne déposez jamais les PDF dans `public/`** : tout le monde pourrait les télécharger sans payer.

## Photos et vie privée

Le site montre surtout des mains, des gestes et des lieux, et ne nomme aucune personne accompagnée. Trois photos de groupe montrent des visages (`groupe-neige`, `groupe-gradins`, `groupe-plage`, utilisées par « Sortir » dans `src/data/activities.ts`) : elles demandent l'accord de chaque personne visible, et des parents pour les mineurs. Pour en retirer une, enlevez son nom de ce fichier. Avant d'ajouter une photo où quelqu'un est reconnaissable, obtenez l'accord écrit de la personne (et de son représentant légal si nécessaire) et gardez-en la trace : photo, personne, date, usages autorisés, date de retrait éventuelle. N'enregistrez pas ce registre dans le dépôt du site.

## Organisation

Sept pages, dans chaque langue : accueil, `association`, `maison`, `communaute`, `comprendre`, `soutenir`, `contact` (`src/pages/[...lang]/`). Les choix de design (typographie, couleurs, grille, mouvement) sont expliqués dans [`DESIGN.md`](../DESIGN.md).

## Couleurs

Bleu : les personnes autistes. Orange : les membres du bureau. Vert : les intervenants. La maison : l'AJAA. Ces trois couleurs ne servent à rien d'autre.

## Les pièces de puzzle

L'accueil raconte le logo pendant le défilement : `src/scripts/tale.ts`. Les tenons et les boutons reprennent les tracés du logo (`src/data/logo.ts`). Dans les chiffres, une pièce représente une personne ; les places en attente sont en pointillés.

## Le guide

Une petite maison en pièce de puzzle, dessinée dans `src/components/Mascot.astro`. Elle se promène dans la maison, joue les petites scènes à côté des textes (`src/components/Skit.astro`, `src/scripts/skits.ts`), remercie après l'envoi d'un message et apparaît sur la page introuvable. Trajets : `src/data/walk.ts` ; déplacement : `src/scripts/walker.ts`. En mode calme, elle ne bouge plus.

## Accessibilité

Le « Mode calme » coupe les animations et reste mémorisé ; le réglage « réduire les animations » du système est respecté. L'ouverture ne joue qu'une fois par visite et ne bloque jamais la page. Tout est utilisable au clavier.

## Mise en ligne (Netlify)

1. Netlify > *Add new site* > importer le dépôt. `netlify.toml` contient déjà les réglages.
2. *Forms* > activer la détection des formulaires, puis redéployer. Le formulaire s'appelle `contact`.
3. *Forms > Notifications* > ajouter l'adresse qui recevra les messages.
4. L'adresse du site (liens de partage, plan du site) suit automatiquement celle définie dans Netlify.

Sans Netlify Forms (en local ou chez un autre hébergeur), le formulaire propose d'envoyer le même message par e-mail. Aucune base de données n'est nécessaire.

## Sources

Dépliants de La Cellule et de La Maison, calendriers 2027, photos et plan de la maison, recensement de l'ANAA (bureau de Béjaïa, novembre 2025), présentation de Lila Ouali (ANAA, avril 2026).
