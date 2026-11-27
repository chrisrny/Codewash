# Ajouter un mini-jeu

Un mini-jeu est une compétence affichée dans le carrousel. Les six jeux actuels servent de modèles : `math`, `reading`, `writing`, `cleaning`, `memory` et `patterns`.

## 1. Définir la compétence

Dans `src/constants/gameData.jsx`, ajoute une entrée dans `SKILL_DATA` avec un `id` unique, son nom, son icône, sa couleur et son décalage de mob. Ajoute aussi ses règles pour les difficultés 1 à 7 dans `DIFFICULTY_CONTENT`.

Le même `id` doit être ajouté dans les données de chaque thème, dans `THEMES_CONFIG`. Sinon le thème actif utilisera les valeurs par défaut.

## 2. Créer le jeu

Crée `src/components/games/NouveauJeu.jsx`. Le composant reçoit au minimum :

```jsx
const NouveauJeu = ({ difficulty, challenge, themeData, onSuccess, onFailure }) => {
    // Appelle onSuccess(answer) pour une réussite et onFailure() pour une erreur pénalisante.
};
```

Ces cinq props sont le contrat avec le combat. `onSuccess` transmet la bonne réponse à `App.jsx`; `onFailure` envoie `WRONG`. Ne modifie pas directement les XP, le mob ou le localStorage dans le mini-jeu. Un jeu dont l'erreur n'est pas pénalisante, comme Simon, reçoit quand même `onFailure` mais ne l'appelle pas.

Importe ensuite le composant dans `src/components/skills/SkillCard.jsx`, puis affiche-le quand `config.id` correspond au nouvel id. Si son écran a une mise en page spéciale comme `memory`, adapte seulement les conditions nécessaires (mob, barre HP ou réglage de difficulté).

## 3. Ajouter les contenus et assets

- Place les images dans `public/assets/` et référence-les avec un chemin commençant par `assets/`.
- Ajoute les textes affichés dans `src/i18n/en.json` et `src/i18n/fr.json`.
- Vérifie que le niveau de difficulté change réellement le contenu ou la règle du jeu.
- Si le jeu utilise un son existant, passe par `src/utils/soundManager.js` ; ne crée pas de `new Audio` dans le composant.

## 4. Tester avant de brancher

Ajoute les cas dans `tests/games/SkillCard.test.jsx` : affichage, réussite, erreur, une interaction bloquée pendant une animation et au moins deux difficultés. Si la logique peut vivre hors du composant, teste-la dans `tests/utils/`.

Lance ensuite :

```bash
npm test
npm run coverage
npm run lint
npm run build
```

Une nouvelle ligne de code doit être couverte par les tests : la CI bloque une PR si les lignes ajoutées ne sont pas couvertes à 100 %.

## 5. Checklist de PR

- [ ] compétence, difficultés et thème ajoutés
- [ ] composant branché à `SkillCard`
- [ ] textes et assets présents dans les deux langues
- [ ] réussite et erreur testées
- [ ] tests, coverage, lint et build passent
- [ ] `docs/TESTS.md` est mis à jour si le flux couvert change
