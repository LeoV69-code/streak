# Publier Streak sur l'App Store

Guide pour publier l'app Streak sur l'Apple App Store via EAS (Expo Application Services).

## Prérequis

1. **Compte Apple Developer** (99 €/an)
   - Inscription : [developer.apple.com](https://developer.apple.com/programs/)
   - Compte personnel ou entreprise

2. **Compte Expo**
   - Créer un compte sur [expo.dev](https://expo.dev) si besoin

---

## Étape 1 : EAS CLI

Pas besoin d'installer EAS globalement. Utilise `npx` :

```bash
npx eas-cli login
```

Ou installe EAS en local dans le projet :

```bash
npm install --save-dev eas-cli
```

Puis exécute avec `npx eas-cli` ou ajoute un script dans `package.json`.

## Étape 2 : Se connecter à Expo

```bash
npx eas-cli login
```

## Étape 3 : Configurer le projet

```bash
npx eas-cli build:configure
```

(Le fichier `eas.json` est déjà créé dans le projet.)

## Étape 4 : Créer l'app sur App Store Connect

1. Va sur [App Store Connect](https://appstoreconnect.apple.com)
2. **Mes apps** → **+** → **Nouvelle app**
3. Renseigne :
   - **Nom** : Streak
   - **Langue principale** : Français
   - **Bundle ID** : `com.streak.app` (doit correspondre à `app.json`)
   - **SKU** : streak-ios-001 (exemple)
4. Une fois l'app créée, note l’**Apple ID** (ex. 1234567890) dans **Informations générales** → **Informations sur l'app**

## Étape 5 : Mettre à jour eas.json

Ouvre `eas.json` et remplace les placeholders :

```json
"submit": {
  "production": {
    "ios": {
      "appleId": "ton-email@icloud.com",
      "ascAppId": "1234567890",
      "appleTeamId": "XXXXXXXX"
    }
  }
}
```

- **appleId** : ton identifiant Apple Developer
- **ascAppId** : Apple ID de l'app (App Store Connect)
- **appleTeamId** : Team ID (disponible dans [developer.apple.com](https://developer.apple.com/account) → Membership)

## Étape 6 : Générer un build iOS

```bash
npx eas-cli build --platform ios --profile production
```

Le build s’exécute sur les serveurs Expo. La première fois, tu devras :
- Créer un provisioning profile
- Enregistrer les certificats (gérés par EAS)

## Étape 7 : Soumettre à l'App Store

### Option A : Soumission automatique après le build

```bash
npx eas-cli build --platform ios --profile production --auto-submit
```

### Option B : Soumission manuelle

Après un build réussi :

```bash
npx eas-cli submit --platform ios --latest
```

## Étape 8 : App Store Connect – métadonnées

Dans App Store Connect, renseigne :

- **Description** : texte de présentation
- **Mots-clés** : marche, pas, streak, fitness, santé
- **Capture d’écran** : 6.7", 6.5", 5.5" (iPhone)
- **Icône** : 1024×1024 px
- **Politique de confidentialité** : URL (obligatoire)
- **Catégorie** : Santé et forme

## Étape 9 : Soumettre pour revue

1. Crée une **version** dans App Store Connect
2. Associe le build envoyé par EAS
3. Renseigne les informations requises (export compliance, etc.)
4. **Soumettre pour revue**

---

## Commandes utiles

| Commande | Description |
|----------|-------------|
| `npx eas-cli build --platform ios --profile production` | Build production iOS |
| `npx eas-cli submit --platform ios --latest` | Soumettre le dernier build |
| `npx eas-cli build:list` | Liste des builds |
| `npx eas-cli credentials` | Gérer certificats iOS |

---

## Résolution de problèmes

**Mot de passe Apple demandé** : Avec la 2FA, utilise un *mot de passe spécifique à l'app* :
1. Va sur [appleid.apple.com](https://appleid.apple.com) → Sécurité → Mots de passe pour les apps
2. Génère un mot de passe (ex. "EAS Build")
3. Utilise ce mot de passe (ex. `abcd-efgh-ijkl-mnop`) quand EAS demande ton mot de passe Apple

Pour éviter de le taper à chaque fois :
```bash
export APPLE_APP_SPECIFIC_PASSWORD="abcd-efgh-ijkl-mnop"
```

**Erreur Xcode/Git** : Si tu vois « You have not agreed to the Xcode license agreements », exécute :
```bash
sudo xcodebuild -license
```
Puis tape `agree` pour accepter. Ou contourne Git avec :
```bash
EAS_NO_VCS=1 npx eas-cli build --platform ios --profile production
```

**Erreur de certificat** : `npx eas-cli credentials` pour vérifier/recréer les certificats.

**Bundle ID incorrect** : Vérifier qu’il correspond dans `app.json` et App Store Connect.

**Build échoué** : Consulter les logs sur [expo.dev](https://expo.dev) → ton projet → Builds.

**Erreur « Install pods »** : Si le build échoue lors de l’étape CocoaPods :
1. Lancer un build en vidant le cache :
   ```bash
   npx eas-cli build --platform ios --profile production --clear-cache
   ```
2. Vérifier les dépendances : `npx expo-doctor`
3. Si ça persiste : supprimer le dossier `ios/`, le mettre dans `.gitignore`, puis relancer le build (EAS régénèrera les fichiers natifs).
