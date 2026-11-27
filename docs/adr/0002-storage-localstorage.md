# ADR 0002 : Tout le localStorage passe par `storage.js`

- Date : 18/11/2026
- Statut : acceptée
- Auteur : Arthur
- PR : #28 (DEBT-02, DEBT-03)

## Contexte

`App.jsx` faisait 28 appels directs à `localStorage`, et `PhantomEvent.jsx` 2. Les noms des clés étaient écrits à plusieurs endroits, donc personne ne pouvait dire la liste exacte de ce que le jeu sauvegarde (DEBT-02).

Un `JSON.parse` sans `try/catch` faisait planter le jeu au démarrage si une save était cassée (DEBT-03).

## Décision

Toutes les lectures et écritures du localStorage passent par `src/services/storage.js`, avec une fonction par donnée : `loadProfileNames()`, `saveProfileSave()`, etc. Les noms des clés ne sont écrits que dans ce fichier.

Si une save est cassée, `storage.js` renvoie la valeur par défaut au lieu de planter.

## Autres choix possibles

- **Garder le localStorage partout et ajouter des `try/catch`** : ça corrige le crash, mais les clés restent éparpillées.
- **Une lib (localForage, redux-persist...)** : beaucoup trop pour quelques clés, et une lib en plus.
- **Un hook React `useLocalStorage`** : la save est aussi lue en dehors des composants (`profileLoader.js`), et un hook est plus dur à tester seul.

## Conséquences

- `App.jsx` a perdu 50 lignes (#28).
- `storage.js` est testé à 100 % (`tests/storage.test.js`).
- Le format de la save peut être décrit et protégé à un seul endroit (ADR 0004).
- Ajouter une donnée sauvegardée = ajouter une fonction dans `storage.js`. Exemple : la langue (`heroLanguage_v1`) en #40.
