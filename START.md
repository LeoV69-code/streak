# 🚀 Guide de Démarrage

## Démarrage Rapide

### Option 1 : Via npm (Recommandé)
```bash
npm start
```
Puis appuyez sur `w` pour ouvrir dans le navigateur web.

### Option 2 : Directement en mode web
```bash
npm start -- --web
```

### Option 3 : Via le script
```bash
./start-web.sh
```

## Accès à l'application

Une fois le serveur démarré, l'application sera disponible sur :
- **Web** : http://localhost:8081 ou http://localhost:19006
- **QR Code** : Scannez avec Expo Go sur votre téléphone

## Dépannage

### Le serveur ne démarre pas

1. **Vérifier que les dépendances sont installées** :
   ```bash
   npm install
   ```

2. **Vérifier le port** :
   Si le port 8081 est occupé, Expo utilisera automatiquement un autre port (19000, 19001, etc.)

3. **Nettoyer le cache** :
   ```bash
   npx expo start -c
   ```

4. **Vérifier les erreurs** :
   Regardez les messages dans le terminal pour identifier les erreurs

### L'application ne se charge pas dans le navigateur

1. Vérifiez que vous utilisez un navigateur moderne (Chrome, Firefox, Safari)
2. Vérifiez la console du navigateur (F12) pour les erreurs
3. Assurez-vous que JavaScript est activé

### Problèmes de permissions

Si vous avez des erreurs de permissions npm, essayez :
```bash
sudo npm install
```

Ou utilisez npx directement :
```bash
npx expo start --web
```

## Commandes Utiles

- `npm start` - Démarre le serveur Expo
- `npm start -- --web` - Démarre directement en mode web
- `npm start -- --ios` - Démarre sur simulateur iOS
- `npm start -- --android` - Démarre sur émulateur Android
- `r` - Recharger l'application (dans le terminal Expo)
- `w` - Ouvrir dans le navigateur web
- `i` - Ouvrir dans le simulateur iOS
- `a` - Ouvrir dans l'émulateur Android

## Structure de l'Application

L'application est maintenant configurée avec :
- ✅ Wrapper iOS pour le navigateur web
- ✅ Interface mobile-first
- ✅ Hot reload activé
- ✅ Design épuré avec animations
