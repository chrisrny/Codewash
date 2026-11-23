# ADR 0003 : Le hasard et l'heure sont remplaçables dans les tests

- Date : 20/11/2026
- Statut : acceptée
- Auteur : Arthur
- PR : #29 (DEBT-04)

## Contexte

`Math.random()` et `Date.now()` étaient appelés directement dans `gameUtils.js`, `mobDisplayUtils.js`, `App.jsx` et `PhantomEvent.jsx`. Impossible de tester le mob tiré, un problème de maths ou le Phantom (5 minutes d'attente entre deux apparitions) : le résultat change à chaque lancement.

## Décision

Tout le hasard passe par `src/services/random.js` (`random`, `randomInt`, `pickRandom`), et l'heure par `src/services/clock.js` (`now`, `getToday`).

Dans le jeu, ils appellent `Math.random()` et `Date.now()`. Dans les tests, `setRandom(() => 0)` et `setNow(...)` choisissent les valeurs.

## Autres choix possibles

- **`vi.spyOn(Math, 'random')` dans chaque test** : ça marche, mais ça remplace `Math.random` pour tout le monde (React, les libs), et il faut penser à le remettre après chaque test.
- **Passer une fonction `random` en paramètre partout** : il faudrait changer la signature de dizaines de fonctions et de tous leurs appels.
- **Seulement `vi.useFakeTimers()`** : ça fige `Date.now()` et les `setTimeout`, mais pas `Math.random()`. On l'utilise quand même pour les `setTimeout` du Phantom.

## Conséquences

- Les tests sont toujours les mêmes d'un lancement à l'autre : `tests/random-clock.test.jsx` (le Phantom avec une fausse horloge), `tests/profileLoader.test.js` (avec `setRandom(() => 0)`).
- Christ a fait la même chose pour le son en #34 (`configureSoundManager`).
- Dans le nouveau code, il faut utiliser `random()` et pas `Math.random()`. `SkillCard.jsx` n'est pas encore passé (DEBT-04 en cours).
- `setRandom` est global : chaque test qui l'utilise le remet à `null` dans `afterEach`.
