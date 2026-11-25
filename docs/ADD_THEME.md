# Ajouter un thème

Un thème ajoute une image de fond au jeu et une carte dans le menu Cosmétiques.

## 1. Ajouter l'image

Place l'image dans `public/assets/themes/`. Une image large fonctionne le mieux : elle est affichée en couvrant tout l'écran sans être déformée.

## 2. Déclarer le thème

Dans `src/constants/gameData.jsx`, ajoute le même id dans `THEME_CONFIG` et `THEMES_LIST` :

```js
myTheme: {
    name: 'My theme',
    style: {
        backgroundImage: `url('assets/themes/my-theme.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
    },
    assets: {
        logo: 'assets/themes/my-theme.png',
        cardBack: 'assets/themes/memorycard.jpg',
        mobs: {},
    },
    skills: {},
},
```

Puis ajoute la carte dans `THEMES_LIST` :

```js
{ id: 'myTheme', img: 'assets/themes/my-theme.png' },
```

L'id doit être identique aux deux endroits. Le test vérifie cette règle.

## 3. Ajouter les traductions

Ajoute `theme.myTheme` dans `src/i18n/en.json` et `src/i18n/fr.json`. Le test vérifie que chaque thème a un nom dans toutes les langues.

## 4. Vérifier

```bash
npm test
npm run build
```

Dans le jeu, ouvre Cosmétiques avec le bouton étoiles et vérifie que la carte apparaît, que le menu défile et que le fond change après sélection.
