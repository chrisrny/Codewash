# Bug report

Comment signaler un bug, ce qui est envoyé, et comment changer le contact qui reçoit les rapports.

## 1. Pour les joueurs et les parents

1. Clique sur le bouton bug, en bas à droite de l'écran.
2. Écris ce qui s'est passé : ce que tu faisais, et ce qui est arrivé.
3. Si tu peux, ajoute des captures d'écran (5 maximum). Pour faire une capture : `Windows + Maj + S` sur Windows, `Cmd + Maj + 4` sur Mac.
4. Laisse cochées « Envoyer ma sauvegarde » et « Envoyer les erreurs du jeu » : ça aide beaucoup à retrouver le bug.
5. Clique sur **Envoyer**. Le message « Merci ! » veut dire que le rapport est parti. Sinon, le jeu affiche « L'envoi n'a pas marché » : vérifie internet et réessaie.

### Ce qui est envoyé

| Fichier | Contenu | Quand |
| --- | --- | --- |
| `report.txt` | Ta description, la date, la version du jeu, la langue, le numéro du profil et le navigateur | Toujours |
| `save.json` | Toute la sauvegarde du jeu : niveaux, stats, noms des profils, réglages | Si « Envoyer ma sauvegarde » est cochée |
| `logs.txt` | Les 100 dernières erreurs du jeu | Si « Envoyer les erreurs du jeu » est cochée |
| Tes images | Les captures que tu as choisies | Si tu en as ajouté |

Rien n'est envoyé tant qu'on ne clique pas sur Envoyer. La sauvegarde contient les noms des profils : décoche la case si tu ne veux pas les envoyer.

## 2. Pour l'équipe : changer le contact

Le contact est dans `src/config/bug-report.json`, pas dans le code :

```json
{
  "contactName": "L'équipe CodeWash",
  "webhookUrl": ""
}
```

- `contactName` : le nom affiché dans la popup (« Envoyé à : ... »).
- `webhookUrl` : l'adresse du webhook Discord qui reçoit les rapports. Si elle est vide, le bouton Envoyer est grisé et la popup dit qu'aucun contact n'est configuré.

Après un changement, relancer `npm run dev` ou `npm run build`.

### Créer un webhook Discord

1. Dans Discord, ouvrir les paramètres du salon qui recevra les rapports (la roue dentée), puis **Intégrations** → **Webhooks** → **Nouveau webhook**.
2. Cliquer sur **Copier l'URL du webhook**.
3. Coller l'URL dans `webhookUrl`.

Chaque rapport arrive dans le salon : un message avec le début du rapport, et les fichiers en pièces jointes.

### Attention

- L'URL du webhook se retrouve dans le jeu compilé. Quelqu'un qui la trouve peut écrire dans le salon. Il faut donc un salon réservé aux rapports. Si l'URL fuit, supprimer le webhook dans Discord et en créer un nouveau.
- Discord accepte 10 fichiers par message : c'est pour ça que le jeu limite à 5 captures. Il y a aussi une taille maximum par message, donc il vaut mieux éviter les très grosses images.
- La version du jeu vient de `package.json` (`0.0.0` pour l'instant).

## 3. Comment c'est fait

- `src/services/bugReport.js` construit le rapport et l'envoie au webhook avec `fetch`, sans lib.
- `src/services/errorLog.js` garde les 100 dernières erreurs (`console.error`, `console.warn` et les plantages de la page). Il est lancé au démarrage dans `src/main.jsx`.
- `src/components/modals/BugReportModal.jsx` est la popup. Tous ses textes passent par `t()` (anglais et français).
- `tests/bugReport.test.jsx` : `fetch` est remplacé par un faux, et on vérifie ce qui part (l'adresse, le contenu, les fichiers joints), sans jamais contacter Discord.
- Le vrai webhook est dans `src/config/bug-report.json` depuis le 27/11. Les tests qui appellent `sendBugReport` (`bugReport.test.jsx` et `bugReport.test.js`) remplacent ce fichier par un faux contact avec `vi.mock` : sinon chaque `npm test` et chaque CI enverraient un message dans le vrai salon.
