# ADR 0005 : Découper `App.jsx` par petites PR mesurées

- Date : 23/11/2026
- Statut : acceptée
- Auteur : Arthur
- PR : #36, #37 (DEBT-01)

## Contexte

Au 20/11, `App.jsx` faisait 1633 lignes, avec 5 fonctions au-dessus de 10 de complexité (la pire à 31). Toutes les features passent par ce fichier. Le barème demande un refacto incrémental, avec des mesures avant/après.

## Décision

On découpe `App.jsx` morceau par morceau, une PR par morceau. On commence par ce qui est le mieux protégé par les tests (la lecture de la save, grâce aux ADR 0001 et 0004), puis par ce qui ne dépend de rien (le style du carrousel).

Chaque PR :

- sort le morceau dans un fichier à part, avec ses tests (100 % de coverage) ;
- met les mesures avant/après dans `docs/DEBT.md` (lignes, complexité, tests, coverage, duplication) ;
- ne change aucun ancien test.

Le combat (`handleSuccessHit`) passe en dernier : il a encore peu de tests.

## Autres choix possibles

- **Tout réécrire d'un coup** : impossible à relire, et impossible de savoir ce qui a cassé.
- **Commencer par le combat, le plus complexe** : sans tests dessus, beaucoup trop risqué.

## Conséquences

| | Avant (20/11) | Après #36 | Après #37 |
| --- | --- | --- | --- |
| Lignes de `App.jsx` | 1633 | 1505 | 1474 |
| Fonctions > 10 de complexité dans `App.jsx` | 5 | 4 | 3 |
| Plus grosse complexité dans `App.jsx` | 31 | 24 | 24 |

- Chaque PR est petite et facile à relire. `profileLoader.js` et `carouselStyle.js` sont à 100 %.
- Pour le carrousel, l'ancien et le nouveau calcul ont été comparés sur 21 cas avant de brancher : aucune différence.
- La coverage d'`App.jsx` seul baisse à chaque morceau sorti, parce que ce qui part était bien testé.
- C'est lent : il reste les petits affichages (fonds noirs, loot box, « YOU DIED ») et le combat.

## Suite (27/11)

Le plan est fini. Après les petits affichages (#48) et le combat (PR 4, `src/utils/combat.js`), `App.jsx` fait 1132 lignes. Il ne reste qu'une fonction au-dessus de 10 : le composant `App` lui-même, à 16. Les mesures de chaque PR sont dans `docs/DEBT.md`.
