# Corriger l'erreur « Install pods » sur EAS Build

Si le build iOS échoue avec *Unknown error. See logs of the Install pods build phase*, essaie ces solutions dans l'ordre :

---

## 1. Image de build spécifique (déjà appliquée)

Dans `eas.json`, l’image `sdk-54` est utilisée pour correspondre à ton SDK Expo.

---

## 2. Supprimer `ios/` du suivi Git

Si le dossier `ios/` a déjà été commité, EAS peut réutiliser des fichiers obsolètes :

```bash
git rm -r --cached ios
git commit -m "chore: remove ios from git for EAS prebuild"
```

Relance ensuite le build.

---

## 3. Réinstaller les dépendances proprement

```bash
rm -rf node_modules package-lock.json
npm install
npx expo install --fix
```

Puis :

```bash
npx eas-cli@latest build --platform ios --profile production --clear-cache
```

---

## 4. Désactiver temporairement le plugin expo-location

Si l’erreur continue, le plugin `expo-location` peut poser problème. Tu peux le retirer temporairement dans `app.json` :

- Supprime la partie `["expo-location", {...}]` du tableau `plugins`
- Relance le build

Tu pourras le remettre ensuite si le build réussit sans.

---

## 5. Vérifier les logs EAS

1. Va sur [expo.dev](https://expo.dev) → ton projet → Builds
2. Ouvre le build qui a échoué
3. Consulte la section **Install pods** pour le message d’erreur exact (ex. `Unable to find a specification for ExpoModulesCore`)

Avec le message précis, une solution plus ciblée est possible.

---

## 6. Erreur « folly/coro/Coroutine.h file not found »

Cette erreur est liée à la New Architecture de React Native. Solution appliquée :

- Installation de `expo-build-properties`
- Ajout du plugin avec `newArchEnabled: false` dans `app.json`

Si l’erreur continue, vérifie que le plugin est bien en première position dans `plugins`.

---

## 7. Option : downgrade Expo

Si rien ne fonctionne, tu peux revenir à Expo 51 :

```bash
npx expo install expo@^51.0.0 react-native@^0.74.0
npx expo install --fix
```

Pense à adapter `image` dans `eas.json` (par ex. `sdk-51`) et à relancer le build.
