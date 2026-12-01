# Pousse

Application Android personnelle pour prendre soin de ses plantes d'intérieur : on dessine son appartement, on installe ses plantes dans des pièces illustrées, et Pousse dit quand arroser, nourrir et rempoter, et si chaque plante est bien placée.

## Prise en main en vidéo

[▶ Regarder la vidéo de prise en main](docs/pousse-prise-en-main.mp4) (1 min 37, avec musique). Elle est aussi jointe à chaque version dans **Releases**, à côté de l'APK.

## Installer l'application sur le téléphone

1. Sur ton téléphone, ouvre la page **Releases** de ce dépôt (colonne de droite sur GitHub, ou `…/pousse/releases`).
2. Dans la dernière version, touche le fichier `pousse-1.0.X.apk` pour le télécharger.
3. Ouvre le fichier téléchargé. Android demande d'autoriser l'installation depuis cette source : accepte, puis touche **Installer**.
4. Si Google Play Protect affiche un avertissement (« application inconnue »), choisis **Installer quand même**.

Les mises à jour s'installent par-dessus l'ancienne version sans perdre les données.

## Fonctionnalités

- **Mon appart** : pièces (salon, chambre, bureau, cuisine, salle de bain, entrée…), orientation et taille de la fenêtre, humidité de l'air. Pousse en déduit la lumière de chaque emplacement.
- **Plan de l'appart** en 3D isométrique, façon maison de poupée : sols, murs, fenêtres et soleil selon l'orientation, meubles et vraies plantes. On glisse une plante d'une pièce à l'autre, jour ou nuit, avec une loupe pour agrandir. Les pièces se placent et se redimensionnent sur une grille dans « Modifier l'appart ».
- **Appart de démo** : un T3 avec 16 plantes, à charger depuis l'écran d'accueil ou les réglages pour tout essayer.
- **Vue de chaque pièce** : décor illustré, de jour ou de nuit selon l'heure. Les plantes se posent sur le rebord de fenêtre, l'étagère, le sol près de la fenêtre ou le coin du fond, et se déplacent du doigt. Une pastille indique si l'emplacement leur convient.
- **Base de plantes** : environ 75 espèces courantes et 17 fiches générales (philodendron, fougère, succulente…) : arrosage été/hiver, lumière, humidité, température, engrais, rempotage, terreau, toxicité, conseil. Recherche par nom courant, nom latin ou surnom, avec tolérance aux fautes. Fiches créées à la main pour les plantes rares.
- **Identification par photo** (facultative) avec Pl@ntNet : il faut une clé gratuite sur my.plantnet.org, à coller dans les réglages.
- **Soins** : arrosage adaptatif (bouton « Terre encore humide » qui repousse de 2 jours et espace peu à peu le rythme), rythme d'hiver automatique, engrais de mars à septembre, rempotage proposé au printemps. Historique de tous les soins.
- **Rappels** : une notification par jour où il y a des soins, à l'heure choisie.
- **Widget** « Aujourd'hui » : les plantes à arroser, à cocher directement depuis l'écran d'accueil.
- **Fiche plante** : âge (date d'arrivée + âge estimé), verdict sur l'emplacement et pièce idéale, journal photo, historique, boutures (avec la plante mère).
- **Diagnostic** : symptômes → causes probables, mises en avant selon la place, la saison et l'historique de la plante.
- **Vacances** : qui tiendra seule, qui préparer, qui confier à quelqu'un.
- **Sauvegarde** : export et import des données sous forme de texte.

Les données restent sur le téléphone. Seule l'identification Pl@ntNet utilise internet.

## Structure

- `www/` : l'application (HTML, CSS, JavaScript).
  - `js/plantes.js` : la base de plantes et le diagnostic.
  - `js/logique.js` : calculs (lumière, emplacements, calendrier des soins, recherche), sans interface.
  - `js/base.js` : données, icônes, notifications, widget, photos.
  - `js/ecrans.js` : les écrans.
  - `js/plan.js` : le plan isométrique et l'éditeur de plan.
  - `js/demo.js` : l'appart de démo.
  - `img/pieces/` et `img/plantes/` : les illustrations.
- `tests/logique.test.js` : tests de la logique (`node tests/logique.test.js`), lancés à chaque compilation.
- `android/` : projet Android (Capacitor), avec le widget (`PousseWidget.java`).
- `.github/workflows/build-apk.yml` : compile l'APK et le publie dans les Releases à chaque modification sur `main`.

## Modifier l'appli

Tester dans un navigateur : servir le dossier `www/` (par exemple `python3 -m http.server` dans `www/`) et ouvrir la page en mode mobile.
