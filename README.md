# AJAA, la maison numérique

Site de l'**Association des Jeunes et Adultes Autistes (AJAA)**, Béjaïa. Français (par défaut), arabe (RTL) et anglais.

## Démarrer

Node 22 ou plus récent.

- `npm install`
- `npm run dev` : site en local avec rechargement
- `npm run build` : version finale dans `dist/`
- `npm test` : 18 tests dans un vrai navigateur (la première fois : `npx playwright install chromium`)
- `npm run check` : vérification des types
- `npm run apercu` : trois pages autonomes dans `apercu/`, à ouvrir d’un double-clic ou à envoyer

## Modifier le contenu

| Je veux changer… | Fichier |
|---|---|
| Téléphones, e-mail, Facebook, adresse du site | `src/data/site.ts` |
| Les textes | `src/i18n/fr.ts`, `ar.ts`, `en.ts` (mêmes clés dans les trois) |
| Les activités et leurs photos | `src/data/activities.ts` |
| Les pièces, surfaces, couleurs du plan | `src/data/plan.ts` |
| Les chiffres du recensement | `src/data/census.ts` |
| Les couleurs et la typographie | début de `src/styles/global.css` |
| Les photos | `public/img/` (WebP), dimensions dans `src/data/images.json` |

Si une clé manque dans une langue, `npm run check` le signale.

### Encadrés « À compléter »

Les informations absentes des sources sont affichées dans un cadre en pointillés : membres du bureau, coordonnées de don, prix et points de vente du calendrier. Remplacez le texte dans les trois fichiers `src/i18n/`, ou masquez tous les encadrés avec `SHOW_PLACEHOLDERS = false` dans `src/data/site.ts`.

### Vente des calendriers : « Aidez-nous à grandir »

La section est prête mais fermée. Pour la voir : `BOUTIQUE=1 npm run dev`. Pour l'ouvrir : compléter noms, prix et couvertures dans `src/data/calendars.ts`, puis y passer `VENTE_OUVERTE` à `true`.

La commande arrive comme un message du formulaire de contact. L'association répond avec les coordonnées de paiement, puis envoie le PDF par e-mail. **Ne déposez jamais les PDF dans `public/`** : tout le monde pourrait les télécharger sans payer.

## Photos et vie privée

Le site ne publie aucun visage ni nom de personne accompagnée : seulement des mains, des gestes, des lieux. Avant d'ajouter une photo où quelqu'un est reconnaissable, obtenez l'accord écrit de la personne (et de son représentant légal si nécessaire) et gardez-en la trace : photo, personne, date, usages autorisés, date de retrait éventuelle. N'enregistrez pas ce registre dans le dépôt du site.

## Couleurs

Bleu : les personnes autistes. Orange : les membres du bureau. Vert : les intervenants. La maison : l'AJAA. Ces trois couleurs ne servent à rien d'autre ; les graphiques, par exemple, sont violets.

## Dari, la mascotte

`داري`, « ma maison ». Dari est en 3D : un corps humain et une tête en pièce de puzzle. Le modèle, les couleurs et les poses sont dans `src/scripts/mascot.ts`, l'animation dans `mascot-live.ts`, le comportement dans `dari.ts`.

L'humeur se change avec l'attribut `data-mood` : `calm`, `happy`, `joy`, `oh`, `curious`, `quiet`, `phones`, `stress`.

En mode calme, sans WebGL ou en économie de données, une image fixe remplace la 3D. Après toute modification du modèle, régénérer ces images : `npm run mascotte`.

## Accessibilité

Le « Mode calme » coupe les animations et reste mémorisé ; le réglage « réduire les animations » du système est respecté. L'ouverture ne joue qu'une fois par visite et peut être passée. Tout est utilisable au clavier.

## Mise en ligne (Netlify)

1. Netlify > *Add new site* > importer le dépôt. `netlify.toml` contient déjà les réglages.
2. *Forms* > activer la détection des formulaires, puis redéployer. Le formulaire s'appelle `contact`.
3. *Forms > Notifications* > ajouter l'adresse qui recevra les messages.
4. L'adresse du site (liens de partage, plan du site) suit automatiquement celle définie dans Netlify.

Sans Netlify Forms (en local ou chez un autre hébergeur), le formulaire propose d'envoyer le même message par e-mail. Aucune base de données n'est nécessaire.

## Sources

Mémoire d'architecture sur la salle sensorielle de l'AJAA (plans, axonométries, photos), dépliants de La Cellule et de La Maison, calendrier 2027, recensement de l'ANAA (bureau de Béjaïa, novembre 2025), présentation de Lila Ouali (ANAA, avril 2026).
