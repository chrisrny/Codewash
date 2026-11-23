# ADR 0006 : Traduction maison, `t()` et un fichier JSON par langue

- Date : 23/11/2026
- Statut : acceptée
- Auteur : Arthur
- PR : #38, #39, #40

## Contexte

Pour la feature Traduction, il faut :

- aucun texte en dur dans le code ;
- ajouter une langue sans toucher au code, avec un fichier par langue ;
- changer de langue depuis le menu.

Il y a environ 190 textes (menus, popups, succès, cosmétiques). Christ doit aussi pouvoir s'en servir pour ses features.

## Décision

Un petit module `src/i18n/index.js` (37 lignes) avec `t('clé', { params })`. Un fichier JSON par langue (`en.json`, `fr.json`), trouvé tout seul grâce à `import.meta.glob` de Vite.

- Les clés sont plates : `écran.texte` (`settings.title`).
- Si un texte manque dans une langue, on prend l'anglais, sinon on affiche la clé.
- Les données (succès, thèmes, effets) ne gardent que des ids, le texte est dans le JSON (`achievement.<id>.name`).
- La langue est un état de `App.jsx`, donc tout le jeu se ré-affiche quand elle change. Elle est gardée dans `heroLanguage_v1`.

Tout est expliqué dans `docs/TRADUCTION.md`.

## Autres choix possibles

- **i18next et react-i18next** : c'est la référence, mais c'est une lib en plus, avec plein d'options dont on n'a pas besoin (pluriels, chargement par le réseau...). Notre besoin tient en 37 lignes.
- **Un fichier JS par langue, importé à la main dans `index.js`** : ajouter une langue demanderait de changer le code.
- **Un React Context pour la langue** : c'est plus « React », mais il faut plus de code. Comme `App` ré-affiche déjà tout le jeu quand son état change, un simple état suffit.

## Conséquences

- Ajouter une langue = copier `en.json` et le traduire (`docs/TRADUCTION.md`).
- Des tests vérifient que chaque langue a toutes les clés avec les mêmes `{params}`, et que chaque succès, thème et badge a son texte. Les tests de Christ n'ont pas changé.
- `t()` lit une variable globale : un composant qui ne se ré-affiche pas quand `App` change garderait l'ancienne langue. Ce n'est le cas d'aucun composant aujourd'hui.
- Les clés construites avec un id (`effect.${id}.name`) ne sont pas vérifiées par un test.
- Il reste à traduire les mini-jeux, le micro (il écoute encore en `en-US`) et les listes de mots.
