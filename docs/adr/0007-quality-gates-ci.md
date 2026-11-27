# ADR 0007 : Qualité contrôlée dans la CI

- Date : 25/11/2026
- Statut : acceptée
- Auteur : Christ
- PR : à renseigner au merge

## Contexte

Les tests existaient, mais une pull request pouvait encore ajouter du code non testé ou introduire une régression de format, de duplication ou de complexité sans contrôle commun.

## Décision

La CI lance le lint, la duplication, le format, les tests, la coverage et le build sur chaque pull request et chaque push sur `dev`. CodeQL ajoute une analyse statique. Les seuils de couverture globaux restent dans `vitest.config.js`.

Sur une pull request, `scripts/check-diff-coverage.js` compare le diff avec le rapport LCOV : les lignes ajoutées doivent être couvertes à 100 % et les lignes remplacées à 80 % minimum.

## Autres choix possibles

- Ajouter un service externe de coverage : inutile pour un calcul court et rendrait la CI dépendante d'un compte tiers.
- Garder uniquement les seuils globaux : ils peuvent rester verts même si le nouveau code n'est pas testé.
- Vérifier la qualité à la main avant un merge : pas reproductible et facile à oublier.

## Conséquences

- Les nouvelles fonctionnalités doivent arriver avec leurs tests.
- Le script ne compte que les lignes exécutables présentes dans LCOV ; commentaires et lignes vides sont exclus.
- Le checkout de la CI récupère l'historique complet afin de comparer la branche de la PR à sa base.
