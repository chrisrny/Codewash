# ADR 0001 : Écrire des tests de caractérisation avant de refacto

- Date : 12/11/2026
- Statut : acceptée
- Auteur : Arthur
- PR : #21 (stratégie expliquée dans `docs/TESTS.md`, #33)

## Contexte

Le jeu a été codé par une IA, sans tests et sans doc (DEBT-05). `App.jsx` faisait presque tout dans un seul composant de 1500 lignes (DEBT-01). On devait le nettoyer sans savoir exactement ce que le code était censé faire.

La partie la plus risquée est la sauvegarde : c'est la progression de l'enfant. Si un refacto la casse, il perd tout.

## Décision

Avant de toucher à une partie du code, on écrit des tests de caractérisation : ils figent ce que le code fait aujourd'hui, même quand c'est un bug.

Pour la sauvegarde, on affiche le vrai `App` dans jsdom (`createRoot` + `act`), sans modifier `App.jsx`. On remplit le localStorage avant, puis on regarde ce que le jeu a écrit.

Règle : un refacto ne change aucun test. Si un test doit changer, c'est qu'on corrige un bug exprès, et la PR le dit (exemple : DEBT-03, figé en #21, corrigé en #28).

## Autres choix possibles

- **Des tests unitaires d'`App.jsx`** : impossible au départ, tout était dans un seul composant avec plus de 30 `useState` et aucune fonction exportée.
- **Des tests end-to-end dans un vrai navigateur (Playwright)** : plus lents, une lib en plus, et la CI devrait lancer un navigateur.
- **Refacto sans tests et vérifier à la main** : trop risqué pour la save.

## Conséquences

- On a pu refacto le localStorage (#28), le hasard (#29) et `App.jsx` (#36, #37) sans casser la save : les tests de `save.test.jsx` n'ont pas bougé, sauf DEBT-03 corrigé exprès.
- Les bugs trouvés sont listés dans `docs/TESTS.md` (section 6) au lieu d'être corrigés en douce pendant un refacto.
- Les tests figent aussi les bugs : corriger un bug oblige à changer un test, et à l'expliquer.
- jsdom n'a pas de CSS : ces tests vérifient ce que le jeu sauvegarde, pas ce qu'il affiche à l'écran.
