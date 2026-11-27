# ADR 0004 : Le format de la save est un contrat, protégé par un test

- Date : 20/11/2026
- Statut : acceptée
- Auteur : Arthur
- PR : #35 (DEBT-02)

## Contexte

La save `heroSkills_v23_p{N}` contient la progression de l'enfant. Le jeu sait aussi lire des vieilles saves (format sans `skills`, très vieille clé `heroSkills_v23`). Le format n'était décrit nulle part.

On allait sortir la lecture de la save d'`App.jsx` (#36). Sans contrat, on pouvait casser les saves existantes sans s'en rendre compte.

## Décision

Le format exact est décrit dans `docs/SAVE_FORMAT.md` : les clés du localStorage, les 22 champs d'une compétence et les 14 stats.

Il est protégé par `tests/save-format.test.jsx` :

- une save complète est relue et réécrite à l'identique ;
- les champs sont exactement ceux de la doc ;
- le jeu n'écrit que les clés listées dans la doc.

On ne change pas le format (pas de v24). On peut seulement ajouter un champ ou une clé, et dans ce cas la doc et le test changent dans la même PR.

## Autres choix possibles

- **Un nouveau format v24 avec une migration** : plus propre, mais risqué si près de la fin du projet, et il faudrait tester la migration de toutes les vieilles saves.
- **Seulement la doc, sans test** : la doc devient fausse dès que quelqu'un oublie de la mettre à jour.

## Conséquences

- #36 a sorti la lecture de la save d'`App.jsx` sans changer un seul test.
- En #40, ajouter la clé `heroLanguage_v1` a obligé à mettre la doc et le test à jour : le contrat a marché.
- Le test casse dès qu'on ajoute un champ, même exprès. C'est voulu.
- Les bizarreries du format restent (par exemple, `battlesThisSession` n'est jamais remis à zéro).
