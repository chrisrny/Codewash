# Changelog

Ce qui change dans CodeWash, PR par PR. Le plus récent est en haut.

On suit le format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) :

- **Ajouté** : un nouveau fichier, test ou outil
- **Modifié** : du code qui change sans changer le jeu
- **Corrigé** : un bug en moins

Chaque PR ajoute sa ligne ici, dans la même PR.

## [Non publié] - branche `dev`

### Ajouté

- `src/utils/combat.js` : les calculs du combat sortis d'`App.jsx`, avec 8 tests du combat dans le vrai jeu (`tests/combat.test.jsx`) et 5 tests des fonctions (`tests/utils/combat.test.js`) (DEBT-01, #54)
- Jeu Trivia : 10 questions de l'Open Trivia Database, gestion des erreurs réseau et tests avec API mockée (#50)
- Deux thèmes : Fantasy et Sci-Fi, avec leurs images et playlists.
- Contrôle CI des lignes du diff : 100 % pour les ajouts et 80 % pour les lignes remplacées.
- Guides pour ajouter un thème ou un mini-jeu, et ADRs sur la CI et les playlists par thème.
- `docs/RUNBOOK.md` : que faire si ça plante (lancement, save perdue, micro, son, bug report, CI, `.exe`) (#46)
- Bug report : la popup envoie un rapport complet (description, save, logs d'erreur, captures) à un webhook Discord. Le contact est dans `src/config/bug-report.json`. 17 tests avec un faux `fetch`, doc dans `docs/BUG_REPORT.md` (DEBT-15, #44)
- `src/services/speech.js` : le micro sorti d'`App.jsx`, avec 12 tests dont 5 sur le vrai jeu avec un faux micro (DEBT-16, #42)
- `docs/adr/` : les décisions d'architecture, avec les 6 ADRs d'Arthur (tests de caractérisation, `storage.js`, hasard et heure, contrat de la save, découpage d'`App.jsx`, traduction) (#41)
- Le jeu en français : `src/i18n/fr.json`, une liste des langues dans les réglages, et la langue gardée dans la sauvegarde (`heroLanguage_v1`). 7 tests (#40)
- Traduction : `src/i18n/` avec `t()` et un fichier JSON par langue (`en.json`), 7 tests, et `docs/TRADUCTION.md` pour ajouter une langue (#38)
- `src/utils/carouselStyle.js` : le style des cartes du carrousel sorti d'`App.jsx`, avec 6 tests (DEBT-01, #37)
- `src/utils/profileLoader.js` : la lecture de la save sortie d'`App.jsx`, avec 12 tests (DEBT-01, #36)
- `docs/SAVE_FORMAT.md` : le contrat du format de sauvegarde, avec `tests/save-format.test.jsx` qui casse si le format change (DEBT-02, #35)
- `docs/TESTS.md` : la stratégie de tests, quel test fige quel flux critique (DEBT-05, #33)
- 39 tests de caractérisation des 6 mini-jeux de `SkillCard.jsx` (DEBT-05, #32)
- `CHANGELOG.md` avec toutes les PR depuis le début (#31)
- `src/services/random.js` et `src/services/clock.js` : tout le hasard et l'heure du jeu passent par là. `setRandom()` et `setNow()` servent à les fixer dans les tests (DEBT-04, #29)
- `src/services/storage.js` : tous les accès au localStorage sont dans ce fichier (DEBT-02, #28)
- 11 tests sur le hasard, l'heure et le Phantom avec une fausse horloge (#29)
- 21 tests sur `storage.js` (#28)
- Tests de caractérisation de `src/utils` (#26)
- CI : quality gates avec une coverage minimum, 14 warnings ESLint max (dont la complexité) et 1,5 % de duplication max avec jscpd (#25)
- CI : pipeline sur chaque PR avec lint, format, tests + coverage et build (#24)
- Prettier pour formater le code (`npm run format`) (#23)
- Tests de caractérisation de la sauvegarde, de l'XP et des niveaux (#21)
- Vitest et la coverage (`npm test`, `npm run coverage`) (#4)
- `docs/DEBT.md` : carte du code (#2), items de dette, matrice et plan d'attaque (#3), mesures de départ (#22)
- README (#1)

### Modifié

- Registre de dette final dans `docs/DEBT.md` : chaque item est fini ou gardé en dette, avec un bilan. Seuils de la CI remontés : 9 warnings au plus, coverage à 86 / 85 / 77 / 78 %. La règle des lignes du diff ne tourne plus que sur les PR vers `dev`, pour que la PR `dev` → `main` ne bloque pas sur du vieux code (#57)
- `App.jsx` : le combat (`handleSuccessHit`) est coupé en 5 petites fonctions et ses calculs partent dans `combat.js` (1396 → 1132 lignes). Les complexités 17 et 24 disparaissent (DEBT-01, #54)
- MemoryGame, PatternGame et soundManager utilisent le hasard injectable pour des tests reproductibles (#51)
- `App.jsx` : les fonds noirs, le toast des niveaux, « YOU DIED » et « LEVEL RESTORED » sortent dans `GameOverlays.jsx` (1485 → 1396 lignes), avec 10 tests (DEBT-01, #48)
- README final : ce que fait le jeu, la version de bureau, les seuils à jour et la liste de toutes les docs (#46)
- Seuils de coverage remontés à 74 % (lignes), 74 % (statements), 66 % (branches) et 68 % (fonctions). `App.jsx` passe de 27 % à 51 % grâce aux tests du micro (#42)
- Traduction : les succès, les paliers, les thèmes, les badges et les effets de bordure n'ont plus de texte dans le code, tout est dans `en.json` (#39)
- `App.jsx`, les menus, les réglages et les popups n'ont plus de texte en dur : 56 textes passent par `t()` (#38)
- `App.jsx` : 31 lignes de moins, les 20 ternaires du carrousel sont remplacés par 3 tableaux (DEBT-01, #37)
- `App.jsx` : 128 lignes de moins, la plus grosse complexité passe de 31 à 24 (DEBT-01, #36)
- `soundManager.js` : `Audio` et le hasard sont injectables pour les tests avec `configureSoundManager` (#34)
- Seuils de coverage remontés à 63 % (lignes) et 58 % (branches) (#32)
- `docs/DEBT.md` v2 : diagramme des dépendances, explication de l'ordre et tableau avant/après (#30)
- `gameUtils.js`, `mobDisplayUtils.js`, `App.jsx` et `PhantomEvent.jsx` utilisent `services/` à la place de `Math.random` et `Date` (#29)
- `App.jsx` passe par `services/storage.js` et perd 50 lignes (#28)
- Seuils de coverage remontés à 51 % (lignes) et 46 % (branches) (#26)
- Tout le code est reformaté avec Prettier (#23)

### Corrigé

- Bug report : le webhook Discord de l'équipe est configuré, les rapports arrivent dans le salon. `tests/bugReport.test.js` utilise maintenant un faux contact, pour ne jamais écrire dans le vrai salon (DEBT-15, #56)
- Micro : contre un boss, un mauvais mot tuait le joueur au lieu de soigner le boss, et la mort n'enlevait pas de niveau. Le micro appelle maintenant le combat à jour, avec 2 tests (DEBT-24, #55)
- Bug report : la date du rapport (`createBugReport`) passe par `clock.js` comme le reste du jeu (ADR 0003), avec 1 test. DEBT-16 est gardé en dette : le micro reste en `en-US` tant que les mots à lire sont en anglais (#49)
- Changer de profil recharge aussi ses statistiques et sa bordure (DEBT-22).
- Les références d'assets du thème Spy sont valides et le thème change aussi la musique.
- Les fichiers inutilisés `MenuDrawer_old.jsx`, `assets.js` et `react.svg` sont supprimés (DEBT-12).
- Une save cassée n'est plus perdue : le jeu en garde une copie dans `heroSkills_v23_p{N}_broken` avant de repartir de zéro (DEBT-23, #45)
- Simon : une erreur au premier tour arrêtait le jeu sans Game Over ni bouton Retry (DEBT-20, #32)
- Une sauvegarde cassée dans le localStorage ne fait plus planter le jeu, il remet les noms par défaut (DEBT-03, #28)
- La release Windows (.exe) était créée à chaque push sur `main`, maintenant seulement sur un tag `v*` (DEBT-13, #27)

## [v1] - 2026-11-05

- Le jeu de départ, avant notre travail.
