# Streak - Application de Suivi de Pas

Application mobile React Native + Expo ultra minimaliste pour suivre les pas quotidiens et maintenir une streak.

## 🎯 Fonctionnalités

- ✅ Suivi automatique des pas via Apple Health (iOS) et Google Fit / Health Connect (Android)
- ✅ Estimation des calories brûlées
- ✅ Streak quotidienne basée sur un objectif (5000 pas par défaut)
- ✅ Notifications push pour rappeler de maintenir la streak
- ✅ Design épuré et mobile-first
- ✅ Animations légères et couleurs motivantes

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Démarrer l'application
npm start

# Lancer sur iOS
npm run ios

# Lancer sur Android
npm run android
```

## 📱 Configuration

### iOS

L'application nécessite les permissions Apple Health. Les permissions sont configurées dans `app.json`.

### Android

L'application nécessite les permissions d'activité physique. Les permissions sont configurées dans `app.json`.

## 🏗️ Architecture

```
src/
├── components/          # Composants réutilisables
│   ├── StreakDisplay.js
│   ├── StepsProgress.js
│   ├── CaloriesDisplay.js
│   └── GoalReachedMessage.js
├── context/            # Contextes React pour l'état global
│   ├── StreakContext.js
│   ├── HealthContext.js
│   └── NotificationContext.js
├── screens/            # Écrans de l'application
│   └── MainScreen.js
└── services/           # Services métier
    ├── storage.js      # Stockage local (AsyncStorage)
    ├── health.js       # Récupération des données de santé
    └── notifications.js # Gestion des notifications
```

## 🔧 Intégration des APIs de Santé

### Pour la Production

Le service `health.js` contient actuellement des données mockées pour le développement. Pour la production, intégrer les vraies APIs :

#### iOS - Apple Health
Utiliser `react-native-health` ou `@react-native-health/health` :
```bash
npm install react-native-health
```

#### Android - Health Connect
Utiliser le Health Connect SDK (remplace Google Fit depuis 2024).

Voir les commentaires dans `src/services/health.js` pour les exemples d'implémentation.

## 📦 Dépendances Principales

- `expo` - Framework React Native
- `@react-native-async-storage/async-storage` - Stockage local
- `expo-notifications` - Notifications push
- `react-native-reanimated` - Animations
- `react-native-svg` - Graphiques (cercle de progression)

## 🎨 Design

- **Couleurs principales** :
  - Fond : `#1A1A2E` (bleu foncé)
  - Accent : `#4ECDC4` (turquoise)
  - Succès : `#4ECDC4` (turquoise)
  - Secondaire : `#2C2C54` (bleu moyen)

- **Typographie** : Police système native
- **Animations** : Légères et fluides pour la rétention

## 📝 Notes de Développement

- L'objectif par défaut est de 5000 pas (atteignable)
- La streak se réinitialise si l'objectif n'est pas atteint un jour
- Les notifications sont planifiées à 22h pour rappeler de maintenir la streak
- Toutes les données sont stockées localement (pas de backend requis)

## 🚧 TODO pour Production

- [ ] Intégrer les vraies APIs de santé (Apple Health / Health Connect)
- [ ] Ajouter un système de paywall (structure déjà préparée)
- [ ] Tests unitaires et d'intégration
- [ ] Optimisation des performances
- [ ] Analytics pour mesurer la rétention

## 📄 Licence

Propriétaire - Tous droits réservés
