# Registre de dette technique

## 1. Carte du code

### Les fichiers principaux (au départ, le 16/11)

| Fichier | Lignes | Rôle |
|---|---|---|
| `src/main.jsx` | 9 | Point d'entrée, lance `App` |
| `src/App.jsx` | 1492 | Presque tout : état du jeu, sauvegarde, combats, micro, menus |
| `src/components/skills/SkillCard.jsx` | 778 | Les 6 mini-jeux |
| `src/components/ui/GlobalStyles.jsx` | 1302 | Tout le CSS dans un seul composant |
| `src/components/PhantomEvent.jsx` | 150 | Événement aléatoire (Phantom) |
| `src/components/drawers/` | | Menus : principal, cosmétiques, paramètres |
| `src/components/modals/` | | Popups : reset, bug report (vide au départ, complet depuis #44) |
| `src/constants/gameData.jsx` | 416 | Données : thèmes, compétences, mobs, mots |
| `src/constants/achievements.js` | 318 | Liste des succès |
| `src/utils/gameUtils.js` | 363 | Calculs : dégâts, XP, mobs aléatoires, problèmes de maths |
| `src/utils/achievementUtils.js` | 217 | Déblocage des succès |
| `src/utils/soundManager.js` | 287 | Musique et sons |
| `electron/main.cjs` | 54 | Fenêtre desktop, charge `dist/index.html` |

Ajouté depuis : `src/services/` (`storage.js`, `random.js`, `clock.js`), voir le diagramme.

### Qui appelle quoi (à jour le 20/11)

Une flèche `A --> B` veut dire « A importe B ».

```mermaid
flowchart TD
    main[main.jsx] --> App[App.jsx]

    subgraph composants [components]
        SkillCard[SkillCard.jsx<br/>les 6 mini-jeux]
        Phantom[PhantomEvent.jsx]
        Drawers[MenuDrawer, CosmeticsDrawer,<br/>SettingsDrawer, ProfileCard]
        UI[GlobalStyles, SafeImage, PixelHeart,<br/>MobWithAura, modals]
    end

    subgraph utils [utils : calculs]
        gameUtils[gameUtils.js]
        achUtils[achievementUtils.js]
        mobDisplay[mobDisplayUtils.js]
        sound[soundManager.js]
    end

    subgraph constants [constants : données]
        gameData[gameData.jsx]
        achievements[achievements.js]
    end

    subgraph services [services : I/O]
        storage[storage.js<br/>localStorage]
        random[random.js<br/>hasard]
        clock[clock.js<br/>heure]
    end

    App --> SkillCard & Phantom & Drawers & UI
    App --> gameUtils & achUtils & mobDisplay & sound
    App --> storage & random & clock
    SkillCard --> gameUtils & mobDisplay & sound & gameData
    Phantom --> storage & random & clock & sound
    Drawers --> gameData & achievements & gameUtils
    gameUtils --> gameData & random
    mobDisplay --> random
    achUtils --> achievements
```

Ce qu'il faut retenir :

- `App.jsx` est au centre : il importe presque tout et passe tout l'état en props. C'est le point le plus fragile (DEBT-01).
- Les imports vont dans un seul sens : components → utils → constants. Aucun fichier de `utils/` ou `constants/` n'importe un composant.
- Depuis les refactos #28 et #29, la sauvegarde, le hasard et l'heure passent par `services/`. Le reste du code ne parle plus directement au navigateur pour ça, et on peut les remplacer dans les tests.
- Il reste deux I/O hors de `services/` : le son (`soundManager.js`, rangé dans `utils/` alors que c'est de l'I/O) et le micro (dans `App.jsx`).
- `SkillCard.jsx` dépend de 4 modules et a 17 `useState` : c'est le deuxième point chaud (DEBT-06).

### Où est l'état

- Presque tout est dans `App.jsx` : 32 `useState` (profil, compétences, XP, stats, thème, volume, menus...).
- `SkillCard.jsx` a 17 `useState` pour les mini-jeux.
- Pas de Context ni de store : tout passe en props depuis `App.jsx`.

### Où sont les I/O

| I/O | Où | Détail |
|---|---|---|
| Sauvegarde (localStorage) | `App.jsx` (27 appels), `PhantomEvent.jsx` (2) | Clés : `heroSkills_v23_p{profil}`, `currentProfile_v1`, `heroProfileNames_v1`, `heroParentStatus_v1`, `borderEffect_p{profil}`, `borderColor_p{profil}`, `phantomEvent_lastSpawn_v1` |
| Sons | `soundManager.js`, mais aussi `SkillCard.jsx` (12 `new Audio` / `play()` en direct) | Les sons ne passent pas tous par le manager |
| Micro | `App.jsx` (`webkitSpeechRecognition`) | Jeu de lecture, Chrome seulement |
| Réseau | aucun | |
| Hasard | `Math.random` : `gameUtils.js` (23), `SkillCard.jsx` (5), `PhantomEvent.jsx` (3), autres (3) | Difficile à tester |
| Temps | `setTimeout` / `setInterval` : `App.jsx` (13), `SkillCard.jsx` (12), `PhantomEvent.jsx` (3). `Date.now` dans `App.jsx`, `PhantomEvent.jsx`, `achievementUtils.js` | Difficile à tester |

### Code mort

- `src/components/drawers/MenuDrawer_old.jsx` : supprimé le 25/11 (importé nulle part)
- `src/constants/assets.js` : importé nulle part
- `src/assets/react.svg` : reste du template Vite, pas utilisé

## 2. Mesures de départ

Mesurées le 16/11/2026 sur `dev` (commit `a0f8772`), avant tout refacto.

### Comment refaire les mesures

| Mesure | Outil | Commande |
|---|---|---|
| Taille des fichiers | wc | `find src -name '*.js' -o -name '*.jsx' \| xargs wc -l \| sort -rn` |
| Coverage | Vitest + @vitest/coverage-v8 | `npm run coverage` |
| Complexité cyclomatique | ESLint, règle `complexity` | `npx eslint src --rule '{"complexity": ["warn", 10]}'` |
| Duplication | jscpd | `npx jscpd src` |
| Lint | ESLint | `npm run lint` |

Toutes les mesures d'un coup, depuis la racine du projet (après `npm install`) :

```bash
find src -name '*.js' -o -name '*.jsx' | xargs wc -l | sort -rn
npm run coverage
npx eslint src --rule '{"complexity": ["warn", 10]}'
npx jscpd src
npm run lint
```

La CI relance la coverage, la complexité (dans le lint) et la duplication à chaque PR, donc ces chiffres sont vérifiés en continu.

### Taille des fichiers

24 fichiers JS/JSX dans `src/`, 6938 lignes en tout. Les 3 plus gros font la moitié du code.

| Fichier | Lignes |
|---|---|
| `App.jsx` | 1492 |
| `GlobalStyles.jsx` | 1302 |
| `SkillCard.jsx` | 778 |
| `gameData.jsx` | 416 |
| `gameUtils.js` | 363 |
| `CosmeticsDrawer.jsx` | 322 |

### Coverage

- Projet reçu : 0 %, il n'y avait aucun test.
- Avec nos 19 tests de caractérisation : 45,9 % des lignes (43,3 % statements, 40,3 % branches, 38,1 % fonctions).
- Fichiers importants : `App.jsx` 34 %, `SkillCard.jsx` 45 %, `gameUtils.js` 50 %, `soundManager.js` 41 %.

### Complexité cyclomatique

On prend 10 comme limite. 14 fonctions la dépassent : 5 dans `App.jsx`, 2 dans `SkillCard.jsx`, 2 dans `CosmeticsDrawer.jsx`, 2 dans `gameUtils.js`, 1 dans `MenuDrawer.jsx`, `MobWithAura.jsx` et `ProfileCard.jsx`.

Les 5 pires :

| Où | Fonction | Complexité |
|---|---|---|
| `SkillCard.jsx` l.65 | le composant `SkillCard` | 107 |
| `App.jsx` l.94 | le `forEach` de `loadSkills` | 31 |
| `MenuDrawer.jsx` l.142 | l'affichage des succès | 27 |
| `App.jsx` l.569 | le `setSkills` de `handleSuccessHit` | 24 |
| `CosmeticsDrawer.jsx` l.108 | l'affichage des bordures | 21 |

### Duplication

2,53 % de lignes dupliquées (144 lignes), 6 clones trouvés par jscpd. Le plus gros clone (78 lignes) est entre `MenuDrawer.jsx` et `MenuDrawer_old.jsx`, le vieux fichier pas utilisé (DEBT-12).

### Lint

ESLint : 0 erreur, 0 warning avec la config de base du template Vite.

### Avant / après chaque refacto

On remesure avec les mêmes commandes après chaque refacto mergé. La colonne « Avant #28 » sert de point de comparaison, et pas les mesures du 16/11 : entre les deux, Prettier a reformaté tout le code (PR #23, ça change le nombre de lignes et la duplication) et Christ a ajouté 62 tests (PR #26).

| Mesure | Avant #28 (17/11, `939c13b`) | Après #28 sauvegarde (18/11) | Après #29 hasard + heure (20/11) |
|---|---|---|---|
| Tests | 81 | 103 | 114 |
| Coverage (lignes) | 51,2 % | 52,0 % | 53,1 % |
| Lignes de `App.jsx` | 1681 | 1631 | 1633 |
| Accès directs au localStorage | 29 | 0 | 0 |
| `Math.random` hors `services/` | 35 | 35 | 6 |
| `Date` hors `services/` | 4 | 4 | 1 |
| Fonctions avec une complexité > 10 | 14 | 14 | 14 |
| Duplication (jscpd) | 1,25 % | 1,24 % | 1,24 % |

Ce que ça montre :

- #28 : plus aucun accès direct au localStorage, `App.jsx` perd 50 lignes, et une save cassée ne fait plus planter le jeu (DEBT-02, DEBT-03).
- #29 : il ne reste que 6 `Math.random` (5 dans `SkillCard.jsx`, 1 dans `soundManager.js`) et 1 `Date` (dans `recordLoginDate`, une fonction jamais appelée, DEBT-18). Les tests du hasard et de l'heure sont maintenant déterministes (DEBT-04).
- La complexité ne baisse pas encore. Ce sera le travail du découpage d'`App.jsx` et de `SkillCard.jsx` (DEBT-01, DEBT-06).

#### Découpage d'`App.jsx` (DEBT-01)

On découpe `App.jsx` en petites PR. Chaque PR est mesurée juste avant et juste après, sur le même code.

| Mesure                                           | Avant (20/11) | Après PR 1 : lecture de la save | Après PR 2 : carrousel (23/11) | Après le micro : speech.js (23/11) | Après PR 3 : petits affichages (26/11) | Après PR 4 : combat (27/11) |
| ------------------------------------------------ | ------------- | ------------------------------- | ------------------------------ | ---------------------------------- | -------------------------------------- | --------------------------- |
| Lignes de `App.jsx`                              | 1633          | 1505                            | 1474                           | 1464                               | 1396                                   | 1132                        |
| Fonctions avec une complexité > 10 (tout `src/`) | 14            | 13                              | 12                             | 12                                 | 12                                     | 9                           |
| dont dans `App.jsx`                              | 5             | 4                               | 3                              | 3                                  | 3                                      | 1                           |
| Plus grosse complexité dans `App.jsx`            | 31            | 24                              | 24                             | 24                                 | 24                                     | 16                          |
| Tests                                            | 156           | 168                             | 175                            | 204                                | 246                                    | 266                         |
| Coverage (lignes)                                | 65,0 %        | 65,9 %                          | 66,1 %                         | 74,9 %                             | 80,4 %                                 | 87,8 %                      |
| Coverage d'`App.jsx` (lignes)                    | 31,9 %        | 28,2 %                          | 27,3 %                         | 50,9 %                             | 62,1 %                                 | 78,0 %                      |
| Duplication (jscpd)                              | 1,24 %        | 1,24 %                          | 1,23 %                         | 1,02 %                             | 0,58 %                                 | 0,70 %                      |

- PR 1 : `loadSkills`, `loadTheme` et `loadStats` sortent dans `src/utils/profileLoader.js`, couvert à 100 % par `tests/profileLoader.test.js`. La boucle qui complète les vieilles saves avait une complexité de 31 : elle est coupée en 4 petites fonctions, toutes à 10 ou moins.
- Le `try/catch` autour de cette boucle est enlevé : depuis #28, `storage.js` renvoie `null` pour une save cassée (DEBT-03), donc ce `catch` ne pouvait plus s'exécuter.
- La coverage d'`App.jsx` seul baisse (31,9 % → 28,2 %) : le code qui est parti était bien testé, ce qui reste (le combat) l'est peu. La coverage totale monte.
- PR 2 : le style des cartes du carrousel sort dans `src/utils/carouselStyle.js`, couvert à 100 % par `tests/carouselStyle.test.js`. Les 20 ternaires imbriqués (hauteur, rotation, opacité) sont remplacés par 3 tableaux rangés par distance au centre. La fonction de la boucle passe de 16 de complexité à moins de 10. Avant de brancher `App.jsx`, l'ancien et le nouveau calcul ont été comparés sur les 7 cartes, avec et sans combat : 21 cas, aucune différence.
- Avant la PR 2, `dev` avait 169 tests et 66,1 % de coverage : la #34 de Christ avait ajouté un test de son entre les deux PR.
- La coverage des branches baisse un peu (61,7 % → 61,2 %) : les ternaires du carrousel étaient tous exécutés par les tests de rendu, et ils ont disparu. Il y a moins de branches testées, mais aussi moins de branches à tester. Le seuil de la CI (58 %) est loin.
- Le micro (DEBT-16) : la création du micro sort dans `src/services/speech.js`, à 100 %. Avant de toucher au code, 5 tests de caractérisation ont figé le micro dans le vrai jeu avec un faux micro (bon mot, mauvais mot, micro refusé, pas de micro). Ils n'ont pas changé pendant le refacto.
- Entre la PR 2 et le micro, la traduction (#38 à #40) a ajouté 17 lignes à `App.jsx` (1474 → 1491). Le micro en enlève 27 (1491 → 1464). La complexité ne bouge pas : les fonctions du micro n'étaient pas au-dessus de 10.
- Les tests du micro lancent de vrais combats de lecture : la coverage d'`App.jsx` passe de 27 % à 51 %, et le combat (`handleSuccessHit`) est maintenant en partie testé. Les seuils de la CI sont remontés à 74 / 74 / 66 / 68 %.
- PR 3 : 4 petits affichages sortent dans `src/components/ui/GameOverlays.jsx`. Le fond noir des 3 menus et du combat était écrit 4 fois, c'est maintenant un seul composant `Backdrop`. Le toast « NIVEAU ATTEINT », « YOU DIED » et « LEVEL RESTORED » sont juste déplacés, sans changer leur JSX. Avant de toucher au code, 4 tests du vrai jeu ont figé le fond noir des réglages, celui du combat (qui arrête le micro) et « YOU DIED » après 10 mauvaises réponses. Ils n'ont pas changé. Un 5e test ferme aussi les cosmétiques et le menu : il a été ajouté après, pour la règle de coverage du diff de la #47, et il passe aussi sur l'ancien code. 5 tests des composants seuls ont été ajoutés.
- Avant la PR 3, `dev` (26/11, avec la #47 de Christ) avait 1485 lignes dans `App.jsx` (le bug report, #45 et la musique par thème en avaient ajouté 21), 236 tests, 78,7 % de coverage, et 56,9 % pour `App.jsx`. La duplication était déjà à 0,58 % : c'est la #47 qui l'a fait baisser, pas la PR 3.
- PR 4 : les calculs du combat sortent dans `src/utils/combat.js` : dégâts, XP, montée de niveau, badges, nouveaux mobs, stats et mort. Le fichier est couvert à 100 % des lignes. `handleSuccessHit` (complexité 17, et 24 pour son `setSkills`) est coupé en 5 petites fonctions dans `App.jsx`, qui gardent l'affichage et les sons. Elles sont toutes à 10 ou moins.
- Avant de toucher au code, 8 tests du vrai jeu ont figé le combat : un coup, un mob battu, un miniboss, le boss du niveau 20 (difficulté, badge, toast), un niveau regagné, une erreur contre un boss, la mort en maths et la mémoire. Ils passent sur l'ancien et sur le nouveau code. 5 tests des fonctions seules couvrent le ménage, les motifs et les cas limites.
- Un `getRandomMob` du combat était toujours écrasé par le suivant : il est enlevé. Le jeu ne change pas, il y a juste un tirage au hasard en moins.
- Avant la PR 4, `dev` (27/11, avec les #50 à #53 de Christ) avait 253 tests, 81,7 % de coverage, 11 fonctions au-dessus de 10 et 0,69 % de duplication. La duplication passe à 0,70 % sans nouveau clone : `App.jsx` a moins de lignes, donc les mêmes clones pèsent un peu plus.
- Le plan de l'ADR 0005 est fini. `App.jsx` garde 32 `useState` et une complexité de 16 pour le composant lui-même : c'est la suite possible, pas prévue avant la soutenance.
- En écrivant les tests, on a trouvé un bug du micro (DEBT-24). Le refacto ne le change pas : il est corrigé à part, en #55.

## 3. Liste de la dette

| ID | Fichier | Problème | Impact | Risque | Effort | Priorité | Statut |
|---|---|---|---|---|---|---|---|
| DEBT-01 | App.jsx | Fichier trop gros (1492 lignes, 32 useState), il fait tout | Haut | Haut | 3 jours | 1 | Plan fini (ADR 0005) : la lecture de la save (`profileLoader.js`), le style du carrousel (`carouselStyle.js`), le micro (`speech.js`), les petits affichages (`GameOverlays.jsx`) et le combat (`combat.js`) sont sortis, 1633 → 1132 lignes. Reste le composant `App` lui-même (32 `useState`, complexité 16) |
| DEBT-02 | App.jsx, PhantomEvent.jsx | localStorage utilisé partout directement | Haut | Haut | 1 jour | 1 | Fini (tout passe par `src/services/storage.js`) |
| DEBT-03 | App.jsx (l.51-52) | JSON.parse sans try/catch, une save cassée fait crash le jeu | Haut | Moyen | 1h | 1 | Fini (`try/catch` dans `storage.js`, testé) |
| DEBT-04 | gameUtils.js, SkillCard.jsx... | Math.random, Date.now et setTimeout en dur, dur à tester | Moyen | Haut | 1 jour | 1 | Fini : `src/services/random.js` et `clock.js` sont utilisés partout, aussi par les mini-jeux et `soundManager.js` (#29, #51). Il reste un `new Date()` dans `recordLoginDate`, qui n'est jamais appelée (DEBT-18). Les `setTimeout` sont testés avec `vi.useFakeTimers()` |
| DEBT-05 | tout le projet | Pas de tests, pas de CI | Haut | Haut | 2 jours | 1 | Fini : Vitest, quality gates, CodeQL dans la CI et couverture des lignes du diff. Relance locale : `npm run lint`, `npm run duplication`, `npm run coverage` |
| DEBT-06 | SkillCard.jsx | 778 lignes, les 6 mini-jeux dans le même fichier | Haut | Moyen | 3 jours | 2 | Fini : chaque mini-jeu a son fichier dans `src/components/games/` (#43, #53), `SkillCard.jsx` passe de 778 à 562 lignes. Reste le composant `SkillCard` lui-même (complexité 88) |
| DEBT-07 | MathGame, WritingGame, MemoryGame, PatternGame (avant SkillCard.jsx) | Des sons joués sans passer par soundManager | Moyen | Moyen | 2h | 2 | Gardé en dette : les sons sont partis de `SkillCard.jsx` avec les mini-jeux, mais 5 `new Audio` restent dans les jeux au 27/11 |
| DEBT-08 | soundManager.js, mini-jeux (avant SkillCard.jsx) | Erreurs de son ignorées (.catch vide) | Bas | Moyen | 1h | 3 | Gardé en dette : 11 `.catch(() => {})` au 27/11. Un son bloqué par le navigateur ne casse pas le jeu, mais l'erreur est perdue (figé par `soundManager.test.js`) |
| DEBT-09 | GlobalStyles.jsx | 1302 lignes de CSS dans un fichier JS | Moyen | Bas | 1 jour | 3 | Fini : CSS découpé en quatre fichiers importés par `GlobalStyles.jsx` |
| DEBT-10 | gameData.jsx | Thème Spy avec le fond Minecraft + 4 images qui n'existent pas | Moyen | Haut | 2h | 2 | Fini : références Spy corrigées et tous les assets de thèmes déclarés sont testés |
| DEBT-11 | gameData.jsx | Noms Minecraft en dur, les thèmes ne changent pas tout | Moyen | Haut | 1 jour | 2 | Gardé en dette : noms, images et playlists propres aux thèmes. Les effets sonores restent ceux de Minecraft, on n'a pas d'autres sons |
| DEBT-12 | MenuDrawer_old.jsx, assets.js, react.svg | Fichiers pas utilisés | Bas | Bas | 30 min | 3 | Fini : les trois fichiers sans import ont été supprimés |
| DEBT-13 | build-exe.yml | Une release est créée à chaque push sur main | Moyen | Moyen | 1h | 2 | Fini (release seulement sur tag `v*`) |
| DEBT-14 | package.json | 31 vulnérabilités npm et vieilles dépendances | Moyen | Moyen | 1 jour | 2 | Gardé en dette : toujours 31 au 27/11 (`npm audit` : 1 critique, 20 hautes, 9 moyennes, 1 basse). Pas fait à la fin exprès : mettre à jour les dépendances juste avant la soutenance pouvait tout casser |
| DEBT-15 | BugReportModal.jsx | Le bouton bug report ne fait rien | Moyen | Haut | 1 jour | 2 | Fini : la popup envoie un rapport complet (save, logs, captures) au webhook de `src/config/bug-report.json`, testé avec un faux `fetch` (`docs/BUG_REPORT.md`). Le webhook Discord de l'équipe est configuré depuis le 27/11 (#56) |
| DEBT-16 | App.jsx (micro) | Le micro marche que sur Chrome | Moyen | Moyen | 1 jour | 3 | Gardé en dette : le micro passe par `src/services/speech.js` (testé à 100 % avec un faux micro), qui prend `SpeechRecognition` ou `webkitSpeechRecognition`. Firefox n'a pas de reconnaissance vocale : le jeu ne plante pas et affiche « Mic not available ». Les textes du micro sont traduits (#47). Le micro écoute en `en-US` exprès : les mots à lire sont en anglais, un micro en `fr-FR` ne les reconnaîtrait plus. Il faudra d'abord des listes de mots par langue (`docs/TRADUCTION.md`) |
| DEBT-17 | gameUtils.js (generateMathProblem) | Une soustraction peut donner un résultat négatif (« 0 - 1 = ? ») alors que le code dit l'empêcher. Trouvé par les tests de caractérisation | Moyen | Moyen | 15 min | 2 | Gardé en dette : figé par `gameUtils.test.js` et `SkillCard.test.jsx`, le jeu accepte la réponse négative. À corriger dans une PR à part, qui change ces tests |
| DEBT-18 | gameUtils.js, achievementUtils.js, mobDisplayUtils.js, soundManager.js, bugReport.js | Fonctions exportées jamais appelées : `getItemsForLength`, `recordLoginDate` (refaite en double dans App.jsx), `generateMobWithAura`, `playMobSay`, `UI_SOUND_NAMES`, `createBugReport`, et le chemin « liste de fichiers » de `sendBugReport` (ajoutés par la #47) | Bas | Bas | 30 min | 3 | Gardé en dette : vérifié le 27/11, aucune n'est appelée dans `src/`. Seuls les tests les utilisent |
| DEBT-19 | build-exe.yml | Le .exe se build sur un runner Windows hébergé par GitHub (`windows-latest`), bloqué sur l'orga Epitech faute de crédits : pas de .exe ni de release possible en CI pour l'instant. Les runners self-hosted de l'école ne servent qu'à la CI | Moyen | Haut | Dépend de l'école | 2 | Bloqué |
| DEBT-20 | SkillCard.jsx (Simon) | Une erreur au premier tour arrêtait le jeu sans message « Game Over » ni bouton Retry. Corrigé et couvert par un test de non-régression. | Moyen | Haut | 15 min | 2 | Fini |
| DEBT-21 | WritingGame.jsx (avant SkillCard.jsx) | Une mauvaise réponse en écriture n'est pas signalée au jeu (pas de `WRONG` comme en maths), donc pas de pénalité : à décider si c'est voulu | Bas | Haut | 15 min | 3 | Gardé en dette : `WritingGame` n'a toujours que `onSuccess`. C'est un choix de jeu, à décider avec le client |
| DEBT-22 | App.jsx (`handleSwitchProfile`) | En changeant de profil, le jeu recharge les compétences et le thème mais pas les stats : les stats de l'ancien profil sont sauvegardées dans le nouveau. Trouvé en sortant `loadStats` | Moyen | Haut | 30 min | 2 | Fini en #45 : `handleSwitchProfile` recharge aussi les stats et la bordure (qui avait le même bug). Test dans `save.test.jsx`, rouge avant la correction |
| DEBT-23 | storage.js (`loadProfileSave`) | Une save cassée (JSON illisible) était écrasée par une partie neuve : l'enfant perdait tout, sans moyen de la récupérer | Haut | Moyen | 30 min | 2 | Fini en #45 : une copie est gardée dans `heroSkills_v23_p{N}_broken` avant d'écraser, et part dans le bug report |
| DEBT-24 | App.jsx (micro) | Le micro garde la version de `handleSuccessHit` du début du combat. Au micro, contre un boss, un mauvais mot fait perdre des coeurs au lieu de soigner le boss. Et mourir n'enlève pas de niveau, alors que l'écran affiche « Level -1 ». Les maths et le bouton de secours de la lecture n'ont pas ce bug. Trouvé en écrivant les tests du combat (PR 4) | Moyen | Moyen | 1h | 2 | Fini en #55 : le micro passe par une ref (`spokenTextRef`) qui donne toujours le `handleSpokenText` à jour. 2 tests dans `speech.test.jsx`, rouges avant la correction |

## 4. Matrice de risque

| Impact / Probabilité | Basse | Moyenne | Haute |
|---|---|---|---|
| Haut | | 03, 06 | 01, 02, 05 |
| Moyen | 09 | 07, 13, 14, 16, 17, 24 | 04, 10, 11, 15, 19, 20, 22 |
| Bas | 12, 18 | 08 | 21 |

### Pourquoi cet ordre

On commence par le coin en haut à droite (impact haut, probabilité haute) et on finit par le coin en bas à gauche. Mais l'ordre réel tient aussi compte de l'effort et des liens entre les items :

- **05 (tests, CI) passe avant tout.** Sans filet de sécurité, chaque refacto peut casser le jeu sans qu'on le voie.
- **03 passe tôt, même s'il est en probabilité moyenne.** 1h d'effort pour supprimer un crash qui fait perdre la sauvegarde d'un enfant : gros gain, petit coût. On l'a fait avec 02, puisque les deux touchent la sauvegarde.
- **04 passe avant 01.** Pour découper `App.jsx` sans risque, il faut d'abord pouvoir tester les combats, donc contrôler le hasard et l'heure.
- **01 et 06 viennent ensuite.** Effort important, mais toutes les features passent par ces deux fichiers.
- **10, 11 et 15 se font avec les features** (thèmes et bug report), puisque la feature corrige le problème.
- **En bas à gauche (08, 09, 12, 18) : à la fin.** Peu d'impact et peu de risque, on les fait s'il reste du temps.
- **14 (dépendances) volontairement à la fin.** Mettre à jour les dépendances peut tout casser : on le fait quand les tests couvrent assez le jeu.
- **16 et 19 restent en dette.** 16 dépend du navigateur (on isole seulement le micro), 19 dépend de l'école.

## 5. Plan d'attaque

1. Tests et CI d'abord (DEBT-05, DEBT-13) : sans tests on ne voit pas si on casse quelque chose. Fait (PR #4, #23 à #27) : CodeQL, lint, duplication et coverage sont vérifiés à chaque PR.
2. La sauvegarde (DEBT-03, DEBT-02) : c'est ce qui peut casser le plus facilement. Fait (PR #28).
3. Le hasard et le temps (DEBT-04) : pour pouvoir tester les jeux. Fait (PR #29, #51).
4. Découper App.jsx et SkillCard.jsx (DEBT-01, DEBT-06) : toutes les features passent par ces fichiers. Fait : `App.jsx` (PR #36, #37, #42, #48, #54, voir l'ADR 0005) et les mini-jeux de `SkillCard.jsx` (PR #43, #53).
5. Le reste du nettoyage (DEBT-07, 08, 09, 12). 09 et 12 faits, 07 et 08 gardés en dette.
6. Avec les features : thèmes (DEBT-10, 11) et bug report (DEBT-15). 10 et 15 faits, 11 en partie.
7. Les dépendances à la fin (DEBT-14), parce que ça peut tout casser. Pas fait : trop risqué juste avant la soutenance.
8. DEBT-16 : on ne le fait pas, on le laisse en dette.

## 6. Bilan final (27/11)

| Statut | Nombre | Items |
|---|---|---|
| Fini | 15 | 01, 02, 03, 04, 05, 06, 09, 10, 12, 13, 15, 20, 22, 23, 24 |
| Gardé en dette | 8 | 07, 08, 11, 14, 16, 17, 18, 21 |
| Bloqué | 1 | 19 |

Les issues GitHub suivent le registre : celles des items finis sont fermées, celles des items gardés en dette restent ouvertes.

Mesures à la fin (27/11) : 268 tests, 87,8 % de coverage des lignes, 9 fonctions au-dessus de 10 de complexité (14 au départ), 0,70 % de duplication (2,53 % au départ). Les seuils de la CI sont remontés juste sous ces chiffres : 9 warnings au plus, et 86 / 85 / 77 / 78 % de coverage (lignes, statements, branches, fonctions).

Ce qu'on ferait ensuite, dans cet ordre :

1. DEBT-14 : mettre à jour les dépendances, maintenant que les tests couvrent bien le jeu.
2. DEBT-17 : la soustraction négative, 15 minutes avec un test qui change exprès.
3. DEBT-07 et DEBT-08 : faire passer les sons des mini-jeux par `soundManager.js`, et noter les erreurs au lieu de les avaler.
4. Découper les deux gros composants qui restent : `SkillCard` (complexité 88) et `App` (complexité 16, 32 `useState`).
5. DEBT-18 : supprimer le code jamais appelé.
6. DEBT-11, DEBT-16, DEBT-21 et DEBT-19 dépendent de choses hors du code : des sons par thème, le navigateur, une décision du client et l'école.
