# Level Up RPG

Jeu éducatif pour enfants, en React + Vite, avec une version Windows (Electron). L'enfant fait monter 6 compétences en jouant : lecture (au micro), maths, écriture, rangement, mémoire et logique. Chaque bonne réponse fait des dégâts à un monstre, et tous les 20 niveaux il y a un boss.

Le jeu de départ a été codé par une IA, sans tests et sans doc. Ce repo est sa reprise par Arthur et Christ (projet CodeWash, Epitech) : carte et registre de la dette, tests, CI, refactos mesurés et nouvelles features.

## Ce que le jeu sait faire

- 3 profils, sauvegardés dans le navigateur (format dans [`docs/SAVE_FORMAT.md`](docs/SAVE_FORMAT.md))
- 6 mini-jeux, un quiz Trivia dans le menu, des succès, des badges, des thèmes et des effets de bordure
- Anglais et français, au choix dans les Réglages ([`docs/TRADUCTION.md`](docs/TRADUCTION.md))
- Un bug report : la description, des captures, la save et les erreurs du jeu sont envoyées à l'équipe ([`docs/BUG_REPORT.md`](docs/BUG_REPORT.md))

## Installation

```bash
npm install
```

Avec Node 24, comme la CI.

## Lancer le jeu

```bash
npm run dev            # dans le navigateur, sur http://localhost:5173
npm run electron:dev   # la version de bureau (Electron)
```

Si quelque chose ne marche pas : [`docs/RUNBOOK.md`](docs/RUNBOOK.md).

## Publier une version

Pousser un tag `v*` lance [`.github/workflows/build-exe.yml`](.github/workflows/build-exe.yml) : il build le `.exe` portable Windows et crée une release GitHub avec.

```bash
git tag v1.0.0
git push origin v1.0.0
```

Pour tester le build sans rien publier : onglet Actions > Build Windows EXE > Run workflow. Le `.exe` est alors dans les artefacts du run.

Pour l'instant ce workflow ne démarre pas : il a besoin d'un runner Windows de GitHub, bloqué sur l'orga Epitech (DEBT-19). En attendant, sur un PC Windows, `npm run electron:build` crée `release/LevelUpRPG-Portable.exe`.

## Lancer les tests

```bash
npm test            # lance tous les tests une fois
npm run test:watch  # relance les tests à chaque modification
npm run coverage    # tests + rapport de couverture (terminal + coverage/index.html)
```

Les tests sont dans `tests/` et utilisent [Vitest](https://vitest.dev) avec jsdom (simule le navigateur : `localStorage`, `window`...). Quel test protège quelle partie du jeu : [`docs/TESTS.md`](docs/TESTS.md).

## Intégration continue

Chaque pull request (et chaque push sur `dev`) lance [`.github/workflows/ci.yml`](.github/workflows/ci.yml). Une PR ne se merge pas si la CI est rouge. Le résumé du run affiche la coverage face aux seuils, le rapport détaillé est téléchargeable dans l'onglet Actions (artefact `coverage`).

La CI échoue si une de ces règles casse :

| Règle | Outil | Où la changer |
| --- | --- | --- |
| Pas d'erreur de lint, au plus 9 warnings (9 au 27/11 : les fonctions trop complexes qui restent) | ESLint, règle `complexity` à 10 | `eslint.config.js`, `--max-warnings` dans `package.json` |
| Au plus 1,5 % de lignes dupliquées dans `src/` (0,70 % au 27/11) | jscpd | script `duplication` dans `package.json` |
| Code formaté | Prettier | `.prettierrc.json` |
| Tous les tests passent, coverage au-dessus des seuils (lignes 86 %, statements 85 %, branches 77 %, fonctions 78 %) | Vitest + coverage v8 | `thresholds` dans `vitest.config.js` |
| Lignes ajoutées couvertes à 100 %, lignes remplacées à 80 % minimum (sur les PR vers `dev`) | LCOV + script local | `scripts/check-diff-coverage.js` |
| Le jeu build | Vite | |

La règle des lignes du diff ne tourne que sur les PR vers `dev`, là où arrive chaque changement. Une PR `dev` → `main` contient tout le projet depuis le début, avec du vieux code d'avant la règle : les autres contrôles tournent quand même dessus.

Les seuils ne font que monter : quand une PR améliore la coverage ou retire une fonction trop complexe, on remonte le seuil (ou on baisse `--max-warnings`) dans la même PR. Baisser un seuil, c'est de la dette : on l'écrit dans `docs/DEBT.md` avec la raison.

La CI tourne sur les runners self-hosted fournis par Epitech (`runs-on: self-hosted`) : les runners hébergés par GitHub (`ubuntu-latest`) ne démarrent pas sur l'orga, faute de crédits. CodeQL complète ces contrôles avec une analyse statique.

Pour lancer les mêmes vérifications en local avant de push :

```bash
npm run lint
npm run duplication
npm run format:check   # npm run format pour corriger
npm run coverage
npm run build
```

## Documentation

| Fichier | Pour quoi |
| --- | --- |
| [`docs/DEBT.md`](docs/DEBT.md) | Le registre de la dette : carte du code, items, priorités, mesures avant/après |
| [`docs/TESTS.md`](docs/TESTS.md) | La stratégie de tests : quel test protège quel flux |
| [`docs/SAVE_FORMAT.md`](docs/SAVE_FORMAT.md) | Le format de la sauvegarde (contrat protégé par un test) |
| [`docs/TRADUCTION.md`](docs/TRADUCTION.md) | Les langues, et comment en ajouter une |
| [`docs/BUG_REPORT.md`](docs/BUG_REPORT.md) | Signaler un bug, et changer le contact qui reçoit les rapports |
| [`docs/RUNBOOK.md`](docs/RUNBOOK.md) | Que faire si ça plante |
| [`docs/MICROPHONE_FEATURE.md`](docs/MICROPHONE_FEATURE.md) | Le micro du mini-jeu de lecture |
| [`docs/adr/`](docs/adr/README.md) | Les décisions d'architecture, et pourquoi on les a prises |
| [`CHANGELOG.md`](CHANGELOG.md) | Ce qui change, PR par PR |

## Équipe

- **Arthur** : sauvegarde, traduction, micro, bug report, découpage d'`App.jsx`, docs
- **Christ** : tests et découpage des mini-jeux, CI et quality gates, son, thèmes, quiz Trivia
