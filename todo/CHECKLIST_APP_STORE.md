# 📱 Publier Streak sur l’App Store — Checklist étape par étape

---

## Étape 1 : Compte Apple Developer

**Objectif :** Avoir un compte développeur Apple actif.

1. Va sur [developer.apple.com/programs/](https://developer.apple.com/programs/)
2. Connecte-toi avec ton Apple ID
3. Rejoins le programme (99 €/an)
4. Valide le paiement et accepte les conditions

✅ **C’est fait quand :** Tu as accès au portail développeur Apple.

---

## Étape 2 : Créer l’app sur App Store Connect

**Objectif :** Créer la fiche de ton app avant le premier build.

1. Va sur [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. **Mes apps** → **+** → **Nouvelle app**
3. Renseigne :
   - **Plateforme :** iOS
   - **Nom :** Streak
   - **Langue principale :** Français
   - **Bundle ID :** Choisis `com.hyperix.streak` dans la liste (il doit exister dans ton compte développeur)
   - **SKU :** `streak-ios-001` (ou autre identifiant unique)
4. Clique sur **Créer**
5. Note l’**Apple ID** de l’app (ex. 1234567890) dans **Informations générales** → tu en auras besoin pour EAS

✅ **C’est fait quand :** L’app apparaît dans « Mes apps » avec un statut « Préparation de l’envoi ».

---

## Étape 3 : Enregistrer le Bundle ID et les certificats

**Objectif :** S’assurer que le Bundle ID est bien enregistré côté Apple.

1. Va sur [developer.apple.com/account](https://developer.apple.com/account)
2. **Certificats, identifiants et profils** → **Identifiants**
3. Si `com.hyperix.streak` n’existe pas : **+** → **App IDs** → crée-le
4. Note ton **Team ID** (ex. `XXXXXXXX`) dans **Membership**

✅ **C’est fait quand :** L’App ID est visible dans la liste des identifiants.

---

## Étape 4 : Configurer eas.json

**Objectif :** Brancher EAS à ton compte Apple et à ton app.

1. Ouvre `eas.json` à la racine du projet
2. Dans la section `submit.production.ios`, remplace :
   - `appleId` → ton email Apple Developer (ex. `ton-email@icloud.com`)
   - `ascAppId` → l’Apple ID de l’app (étape 2)
   - `appleTeamId` → ton Team ID (étape 3)
3. Sauvegarde le fichier

✅ **C’est fait quand :** Les 3 valeurs correspondent à ton compte et à ton app.

---

## Étape 5 : Vérifier app.json

**Objectif :** S’assurer que le Bundle ID est correct.

1. Ouvre `app.json`
2. Vérifie que `ios.bundleIdentifier` = `com.hyperix.streak` (ou celui créé à l’étape 2)
3. Vérifie que `android.package` a la même valeur pour Android

✅ **C’est fait quand :** Le Bundle ID dans `app.json` correspond à celui sur App Store Connect.

---

## Étape 5b : (Si erreur « Install pods ») Corrections appliquées

Des corrections ont été ajoutées dans le projet. Avant de lancer le build :

1. Réinstalle les dépendances :
   ```bash
   npm install
   npx expo install --check
   ```
2. Lance le build avec cache vidé :
   ```bash
   npx eas-cli build --platform ios --profile production --clear-cache
   ```

Si ça échoue encore : supprime le dossier `ios/` du dépôt (s’il est suivi par git) et relance. EAS régénèrera les fichiers natifs.

---

## Étape 6 : Lancer le build EAS

**Objectif :** Générer un fichier IPA pour l’App Store.

1. Dans le terminal (dossier du projet) :
   ```bash
   npx eas-cli login
   ```
2. Puis :
   ```bash
   npx eas-cli build --platform ios --profile production
   ```
3. Si demandé, entre ton **mot de passe spécifique Apple** (2FA) :
   - Va sur [appleid.apple.com](https://appleid.apple.com) → Sécurité → Mots de passe pour les apps
   - Génère un mot de passe et utilise-le ici
4. Attends la fin du build (10–20 min environ)
5. Récupère le lien du build sur [expo.dev](https://expo.dev)

✅ **C’est fait quand :** Le build est en statut « Terminé » sur expo.dev.

---

## Étape 7 : Soumettre le build à l’App Store

**Objectif :** Envoyer le fichier IPA à App Store Connect.

1. Dans le terminal :
   ```bash
   npx eas-cli submit --platform ios --latest
   ```
2. Choisis le dernier build si demandé
3. Confirme la soumission
4. Attends la fin du traitement (quelques minutes)

✅ **C’est fait quand :** Le build apparaît dans App Store Connect → ton app → Build.

---

## Étape 8 : Renseigner les métadonnées

**Objectif :** Compléter les informations obligatoires pour la revue.

1. Dans App Store Connect → ton app → ta version
2. Renseigne :
   - **Description** : présentation de Streak
   - **Mots-clés** : marche, pas, streak, fitness, santé (max 100 caractères)
   - **Capture d’écran** : tailles 6.7", 6.5", 5.5" (iPhone)
   - **Icône de l’app** : 1024×1024 px (sans coins arrondis)
   - **URL de confidentialité** : page expliquant l’usage des données
   - **Catégorie** : Santé et forme
   - **Note d’âge** : réponds au questionnaire
   - **Informations d’export** : cryptage, etc.

✅ **C’est fait quand :** Tous les champs obligatoires sont remplis (pas de point d’exclamation orange).

---

## Étape 9 : Soumettre pour revue

**Objectif :** Envoyer l’app à la validation Apple.

1. Dans App Store Connect → ta version
2. Clique sur **Soumettre pour revue**
3. Réponds aux questions (publicité, contenu, etc.)
4. Confirme l’envoi

✅ **C’est fait quand :** Le statut passe à « En attente de revue ».

---

## ⏱️ Délais habituels

- **Revue Apple :** 24 à 48 h en général
- **Publication :** dès que l’app est approuvée (sauf date planifiée)

---

## 🆘 En cas de souci

- **Build qui échoue :** Consulte les logs sur expo.dev → ton projet → Builds
- **Erreur de certificat :** `npx eas-cli credentials` pour gérer les certificats
- **Rejet de revue :** Apple envoie les motifs par email ; corrige et renvoie
