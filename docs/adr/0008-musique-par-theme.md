# ADR 0008 : Playlist de musique par thème

- Date : 25/11/2026
- Statut : acceptée
- Auteur : Christ
- PR : à renseigner au merge

## Contexte

Les thèmes changeaient le visuel mais la musique restait toujours la même. Le gestionnaire de musique possédait déjà une playlist, une lecture aléatoire et la reprise après pause.

## Décision

Chaque thème déclare ses pistes dans `src/constants/gameData.jsx`. Quand le thème actif change, `App.jsx` transmet la nouvelle playlist au gestionnaire de musique. Celui-ci réutilise son lecteur audio, applique le volume courant et relance la musique si elle était en cours.

## Autres choix possibles

- Créer un gestionnaire audio par thème : plusieurs lecteurs peuvent jouer en même temps et compliquent le volume.
- Importer une bibliothèque audio : disproportionné pour une playlist locale.
- Garder une musique commune : le thème ne serait pas cohérent visuellement et sonorement.

## Conséquences

- Un nouveau thème doit déclarer une playlist existante.
- Le changement de thème ne crée pas de lecteur supplémentaire.
- `tests/utils/soundManager.test.js` vérifie le changement de playlist pendant la lecture.
