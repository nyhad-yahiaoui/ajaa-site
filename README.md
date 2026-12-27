# AJAA, la maison numérique

Site de l'**Association des Jeunes et Adultes Autistes (AJAA)**, Béjaïa. Français (par défaut), arabe (RTL) et anglais.

## Démarrer

Node 22 ou plus récent.

- `npm install`
- `npm run dev` : site en local avec rechargement
- `npm run build` : version finale dans `dist/`
- `npm test` : 23 tests dans un vrai navigateur (la première fois : `npx playwright install chromium`)
- `npm run check` : vérification des types
- `npm run apercu` : trois pages autonomes dans `apercu/`, à ouvrir d’un double-clic ou à envoyer

## Modifier le contenu

| Je veux changer… | Fichier |
|---|---|
| Téléphones, e-mail, Facebook, adresse du site | `src/data/site.ts` |
| Les textes | `src/i18n/fr.ts`, `ar.ts`, `en.ts` (mêmes clés dans les trois) |
| Les activités et leurs photos | `src/data/activities.ts` |
| Les pièces et couleurs du plan | `src/data/plan.ts` |
| Les chiffres de l'association (personnes accompagnées, liste d'attente, équipe) | `src/data/today.ts` |
| Les chiffres du recensement | `src/data/census.ts` |
| Les couleurs et la typographie | début de `src/styles/global.css` |
| Les photos | `public/img/` (WebP), dimensions dans `src/data/images.json` |

Si une clé manque dans une langue, `npm run check` le signale.

### Encadrés « À compléter »

Les informations absentes des sources sont affichées dans un cadre en pointillés : membres du bureau, coordonnées de don, prix et points de vente du calendrier. Remplacez le texte dans les trois fichiers `src/i18n/`, ou masquez tous les encadrés avec `SHOW_PLACEHOLDERS = false` dans `src/data/site.ts`.

### Vente des calendriers : « Aidez-nous à grandir »

La section est prête mais fermée. Pour la voir : `BOUTIQUE=1 npm run dev`. Pour l'ouvrir : passer `VENTE_OUVERTE` à `true` dans `src/data/calendars.ts`. Les commandes arrivent par le formulaire de contact. Noms, prix (en dinars) et couvertures sont dans le même fichier ; tant qu'un prix vaut `null`, le site affiche « Prix sur demande ».

La commande arrive comme un message du formulaire de contact. L'association répond avec les coordonnées de paiement, puis envoie le PDF par e-mail. **Ne déposez jamais les PDF dans `public/`** : tout le monde pourrait les télécharger sans payer.

## Photos et vie privée

Le site ne publie aucun visage ni nom de personne accompagnée : seulement des mains, des gestes, des lieux. Avant d'ajouter une photo où quelqu'un est reconnaissable, obtenez l'accord écrit de la personne (et de son représentant légal si nécessaire) et gardez-en la trace : photo, personne, date, usages autorisés, date de retrait éventuelle. N'enregistrez pas ce registre dans le dépôt du site.

## Couleurs

Bleu : les personnes autistes. Orange : les membres du bureau. Vert : les intervenants. La maison : l'AJAA. Ces trois couleurs ne servent à rien d'autre ; les graphiques, par exemple, sont violets.

## Les pièces de puzzle

Le logo s'ouvre et se referme dans `src/scripts/hero.ts`. Dans « Aujourd'hui », une pièce représente une personne ; les places en attente sont en pointillés (`src/components/Today.astro`).

## La mascotte

Une petite maison en pièce de puzzle, toute bleue et sans nom, dessinée dans `src/components/Mascot.astro` (attitudes : `data-pose`). Dans « Notre maison », elle marche d'une pièce à l'autre en passant par les portes, au même endroit dans la maquette, le dessin et le plan : trajets dans `src/data/walk.ts`, déplacement dans `src/scripts/walker.ts`. En mode calme, elle ne bouge plus.

## Accessibilité

Le « Mode calme » coupe les animations et reste mémorisé ; le réglage « réduire les animations » du système est respecté. L'ouverture ne joue qu'une fois par visite et peut être passée. Tout est utilisable au clavier.

## Mise en ligne (Netlify)

1. Netlify > *Add new site* > importer le dépôt. `netlify.toml` contient déjà les réglages.
2. *Forms* > activer la détection des formulaires, puis redéployer. Le formulaire s'appelle `contact`.
3. *Forms > Notifications* > ajouter l'adresse qui recevra les messages.
4. L'adresse du site (liens de partage, plan du site) suit automatiquement celle définie dans Netlify.

Sans Netlify Forms (en local ou chez un autre hébergeur), le formulaire propose d'envoyer le même message par e-mail. Aucune base de données n'est nécessaire.

## Sources

Dépliants de La Cellule et de La Maison, calendriers 2027, photos et plan de la maison, recensement de l'ANAA (bureau de Béjaïa, novembre 2025), présentation de Lila Ouali (ANAA, avril 2026).
