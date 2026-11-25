# RUNBOOK : que faire si ça plante

Pour la personne qui s'occupe du jeu : un parent, un prof, ou la prochaine équipe. Chaque cas donne ce qu'on voit, ce qu'on vérifie et ce qu'on fait.

Avant tout :

- **Demander au joueur d'envoyer un bug report** (bouton bug en bas à droite). Il contient la save, les 100 dernières erreurs et la version du jeu (`docs/BUG_REPORT.md`).
- **Ouvrir la console** pour voir les erreurs : `F12` dans le navigateur (`npm run dev`), ou `Ctrl + Maj + I` avec `npm run electron:dev`. Dans le `.exe`, la console est bloquée exprès (`electron/main.cjs`) : il faut le bug report.

## 1. Le jeu ne se lance pas

| Ce qu'on voit | Ce qu'on fait |
| --- | --- |
| `npm run dev` affiche une erreur de module | `npm install`, puis relancer. La CI utilise Node 24 : prendre la même version |
| `Port 5173 is in use` | Un autre `npm run dev` tourne déjà : le fermer, ou ouvrir l'adresse que Vite affiche |
| Le `.exe` ne s'ouvre pas sous Windows | Windows bloque parfois les `.exe` non signés : clic droit > Propriétés > Débloquer. Sinon, tester `npm run electron:dev` sur un PC de dev |
| Écran blanc | Ouvrir la console. Une erreur rouge au démarrage = un bug : faire un bug report, ou ouvrir une issue avec l'erreur |

## 2. La progression a disparu

La save est dans le localStorage (détails dans `docs/SAVE_FORMAT.md`).

1. **Mauvais profil ?** Le jeu relance le dernier profil utilisé (`currentProfile_v1`). Aller dans Réglages > Choisir une partie, et cliquer sur le bon profil.
2. **Save cassée ?** Si la save d'un profil était illisible, le jeu est reparti au niveau 1, mais il a gardé une copie dans `heroSkills_v23_p{N}_broken` (depuis #45). Pour la récupérer, dans la console du navigateur :

```js
// 1. Afficher la copie, puis la réparer dans un éditeur (souvent une fin de texte coupée)
localStorage.getItem('heroSkills_v23_p1_broken');
// 2. Remettre la version réparée, puis recharger la page
localStorage.setItem('heroSkills_v23_p1', '...texte réparé...');
```

3. **Très vieille save ?** Le profil 1 lit encore `heroSkills_v23`, l'ancienne clé d'avant les profils, si `heroSkills_v23_p1` n'existe pas.
4. **Dans le `.exe`** : la console est bloquée, donc on ne peut pas réparer une save à la main. Il faut récupérer `save.json` avec un bug report, puis réparer la save sur un PC de dev.

Ne jamais faire `localStorage.clear()` sans avoir envoyé un bug report avant : ça efface les 3 profils.

## 3. Le micro ne marche pas (lecture)

| Message dans la carte | Pourquoi | Ce qu'on fait |
| --- | --- | --- |
| `Mic not available` | Le navigateur n'a pas de reconnaissance vocale (Firefox) | Jouer dans Chrome ou Edge |
| `Mic permission denied` | Le micro a été refusé | Cliquer sur le cadenas à gauche de l'adresse, autoriser le micro, recharger |
| `Listening...` mais rien ne se passe | Le micro n'entend pas, ou le mot est mal compris | Vérifier le micro dans les réglages de l'ordinateur. Dans la console, `[Speech Recognition] Recognized text:` montre ce qui a été compris |

Le micro écoute en anglais (`en-US`), même quand le jeu est en français : les mots à lire sont encore en anglais. Détails techniques : `docs/MICROPHONE_FEATURE.md` et `src/services/speech.js`.

## 4. Pas de son

- Les navigateurs bloquent le son tant qu'on n'a pas cliqué dans la page. La musique démarre au premier combat.
- Vérifier les volumes dans Réglages > Son, et le son de l'ordinateur.

## 5. Le bug report ne part pas

| Ce qu'on voit | Ce qu'on fait |
| --- | --- |
| Envoyer est grisé, avec « Aucun contact n'est configuré » | Mettre l'URL du webhook Discord dans `src/config/bug-report.json`, puis rebuild (`docs/BUG_REPORT.md`) |
| Envoyer est grisé, sans message | La description est vide : écrire ce qui s'est passé |
| « L'envoi n'a pas marché » | La console affiche `[Bug report] Envoi raté : Envoi refusé (code)` : 404 = le webhook a été supprimé dans Discord (en créer un nouveau), 429 = trop d'envois d'un coup (attendre), 413 = fichiers trop gros (enlever des captures). Sans code : pas d'internet |
| Des messages bizarres arrivent dans le salon | L'URL du webhook a fuité : la supprimer dans Discord et en mettre une nouvelle dans la config |

## 6. Un texte s'affiche comme `menu.title` ou en anglais

- **Un texte comme `menu.titel`** : la clé n'existe pas dans `src/i18n/en.json` (faute de frappe, ou texte oublié). Ajouter la clé, puis lancer `npm test` : il dit quelle langue n'a pas la clé.
- **Des textes en anglais alors que le jeu est en français** : les mini-jeux, le micro et les mots ne sont pas encore traduits (`docs/TRADUCTION.md`, section 6).

## 7. La CI est rouge sur une PR

Regarder quelle étape a échoué dans l'onglet Actions, puis la relancer en local :

| Étape rouge | Commande en local | Ce qu'on fait |
| --- | --- | --- |
| Lint | `npm run lint` | Plus de 14 warnings : une nouvelle fonction a une complexité au-dessus de 10. La couper en petites fonctions |
| Duplication | `npm run duplication` | Plus de 1,5 % de code copié : mettre le code en double dans une fonction |
| Format | `npm run format:check` | `npm run format`, puis commit |
| Tests + coverage | `npm run coverage` | Un test casse : lire le message. La coverage est sous les seuils (`vitest.config.js`) : ajouter des tests. Ne pas baisser un seuil sans l'écrire dans `docs/DEBT.md` |
| Build | `npm run build` | Une erreur d'import ou de syntaxe : le message donne le fichier |

Si le job reste « Queued » sans démarrer : la CI tourne sur les runners de l'école (`self-hosted`). Attendre, ou prévenir l'équipe pédagogique s'ils sont tous éteints.

## 8. Faire un `.exe`

- La release automatique (tag `v*`, `.github/workflows/build-exe.yml`) ne démarre pas : elle a besoin d'un runner Windows de GitHub, bloqué sur l'orga Epitech (DEBT-19).
- À la place, sur un PC Windows : `npm install`, puis `npm run electron:build`. Le fichier est `release/LevelUpRPG-Portable.exe`.

## 9. Qui prévenir

- Un bug dans le jeu : le bug report, ou une issue GitHub avec ce qu'on a fait, ce qu'on a vu, et l'erreur de la console.
- La CI ou les runners : l'équipe pédagogique Epitech.
- Le code : Arthur (save, traduction, micro, bug report) et Christ (mini-jeux, thèmes, son, CI).
