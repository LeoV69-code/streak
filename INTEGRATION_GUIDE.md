# Guide d'Intégration des APIs de Santé

## Compteur de pas expert

Le service `health.js` utilise désormais un compteur de pas expert avec :

- **Accéléromètre / position du téléphone** : via `expo-sensors` (Pedometer)
- **Filtre vitesse < 15 km/h** : via `expo-location`, exclusion vélo/voiture

**Installation :**
```bash
npx expo install expo-sensors expo-location
```

**Fonctionnement :**
- iOS : `Pedometer.getStepCountAsync` + vérification vitesse au fetch
- Android : Health Connect recommandé (voir ci-dessous) ; le Pedometer Android ne fournit pas de pas journaliers nativement

---

Ce guide explique comment intégrer les APIs de santé avancées.

## iOS - Apple Health

### Option 1: react-native-health

```bash
npm install react-native-health
cd ios && pod install
```

Modifier `src/services/health.js` :

```javascript
import AppleHealthKit from 'react-native-health';

const permissions = {
  permissions: {
    read: [AppleHealthKit.Constants.Permissions.Steps],
  },
};

export const checkHealthPermissions = async () => {
  return new Promise((resolve) => {
    AppleHealthKit.initHealthKit(permissions, (error) => {
      resolve(!error);
    });
  });
};

export const getTodaySteps = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endOfDay = new Date(today);
  endOfDay.setHours(23, 59, 59, 999);

  return new Promise((resolve) => {
    const options = {
      startDate: today.toISOString(),
      endDate: endOfDay.toISOString(),
    };
    AppleHealthKit.getStepCount(options, (err, results) => {
      if (err) {
        console.error('Erreur:', err);
        resolve(0);
      } else {
        resolve(results.value || 0);
      }
    });
  });
};
```

### Option 2: @react-native-health/health

```bash
npm install @react-native-health/health
cd ios && pod install
```

## Android - Health Connect

Google Fit est déprécié depuis mai 2024. Utiliser Health Connect SDK à la place.

### Installation

1. Ajouter Health Connect à `app.json` :
```json
{
  "expo": {
    "plugins": [
      [
        "expo-build-properties",
        {
          "android": {
            "usesHealthConnect": true
          }
        }
      ]
    ]
  }
}
```

2. Installer les dépendances :
```bash
npm install expo-build-properties
```

3. Utiliser Health Connect SDK dans `src/services/health.js` :
```javascript
import { HealthConnect } from 'react-native-health-connect';

export const getTodaySteps = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const steps = await HealthConnect.getSteps({
      startDate: today.toISOString(),
      endDate: endOfDay.toISOString(),
    });

    return steps.total || 0;
  } catch (error) {
    console.error('Erreur:', error);
    return 0;
  }
};
```

## Configuration des Permissions

### iOS (Info.plist)

Les permissions sont déjà configurées dans `app.json` :
- `NSHealthShareUsageDescription`
- `NSHealthUpdateUsageDescription`

### Android (AndroidManifest.xml)

Les permissions sont gérées via `app.json` :
- `android.permission.ACTIVITY_RECOGNITION`

## Tests

Après intégration, tester :
1. Demande de permissions au premier lancement
2. Récupération des pas en temps réel
3. Mise à jour automatique des données
4. Fonctionnement en arrière-plan

## Notes

- Les données mockées dans le code actuel permettent de développer et tester l'UI
- Remplacer progressivement les fonctions mockées par les vraies APIs
- Tester sur appareils réels (les simulateurs peuvent ne pas avoir accès aux données de santé)
