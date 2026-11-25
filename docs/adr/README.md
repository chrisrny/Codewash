# Décisions d'architecture (ADR)

Un ADR explique une décision importante : le problème, ce qu'on a choisi, ce qu'on n'a pas choisi, et ce que ça change.

- Un fichier par décision, numéroté : `0001-titre-court.md`.
- On ne réécrit pas un vieil ADR. Si on change d'avis, on écrit un nouvel ADR, et le vieux passe en statut « remplacée par 00XX ».
- Chacun écrit les ADRs de ses choix, dans sa propre PR.

## La liste

| N° | Décision | Auteur | Date |
| --- | --- | --- | --- |
| [0001](0001-tests-de-caracterisation.md) | Écrire des tests de caractérisation avant de refacto | Arthur | 12/11 |
| [0002](0002-storage-localstorage.md) | Tout le localStorage passe par `storage.js` | Arthur | 18/11 |
| [0003](0003-hasard-et-heure-injectables.md) | Le hasard et l'heure sont remplaçables dans les tests | Arthur | 20/11 |
| [0004](0004-contrat-format-save.md) | Le format de la save est un contrat, protégé par un test | Arthur | 20/11 |
| [0005](0005-decoupage-app-par-petites-pr.md) | Découper `App.jsx` par petites PR mesurées | Arthur | 23/11 |
| [0006](0006-traduction-t-et-json.md) | Traduction maison : `t()` et un fichier JSON par langue | Arthur | 23/11 |
| [0007](0007-quality-gates-ci.md) | Qualité contrôlée dans la CI | Christ | 25/11 |
| [0008](0008-musique-par-theme.md) | Playlist de musique par thème | Christ | 25/11 |

Arthur a pris les numéros 0001 à 0006. Christ a ajouté 0007 et 0008, et ajoute ses prochaines décisions dans ce tableau.

## Modèle

```md
# ADR 00XX : titre court

- Date :
- Statut : proposée / acceptée / remplacée par 00XX
- Auteur :
- PR :

## Contexte

Le problème, et ce qu'on savait à ce moment-là.

## Décision

Ce qu'on a choisi, en quelques phrases.

## Autres choix possibles

Ce qu'on n'a pas pris, et pourquoi.

## Conséquences

Ce qui devient plus facile, ce qui devient plus dur, ce qui reste à faire.
```
