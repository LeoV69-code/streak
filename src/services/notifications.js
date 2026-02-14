/**
 * Service de gestion des notifications push
 * Envoie des rappels pour maintenir la streak
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configuration des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Demande les permissions pour les notifications
 */
export const requestNotificationPermissions = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Permissions de notification non accordées');
      return false;
    }

    // Configuration pour Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('streak-reminders', {
        name: 'Rappels de Streak',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#00D4FF',
      });
    }

    return true;
  } catch (error) {
    console.error('Erreur lors de la demande de permissions:', error);
    return false;
  }
};

/**
 * Planifie une notification de rappel pour la streak
 * Envoie une notification si l'utilisateur n'a pas encore atteint son objectif
 */
export const scheduleStreakReminder = async (hoursUntilMidnight = 2) => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const trigger = new Date();
    trigger.setHours(22, 0, 0, 0);

    if (trigger.getTime() < Date.now()) {
      trigger.setDate(trigger.getDate() + 1);
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔥 Ne casse pas ta streak !',
        body: 'Tu es proche de casser ta streak. Fais quelques pas pour atteindre ton objectif !',
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: trigger,
    });
  } catch (error) {
    console.error('Erreur lors de la planification de la notification:', error);
  }
};

/**
 * Annule toutes les notifications planifiées
 */
export const cancelAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Erreur lors de l\'annulation des notifications:', error);
  }
};

/**
 * Envoie une notification immédiate de félicitations
 */
export const sendStreakSavedNotification = async () => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🎉 Streak sauvegardée !',
        body: 'Félicitations ! Tu as atteint ton objectif aujourd\'hui.',
        sound: true,
      },
      trigger: null, // Notification immédiate
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la notification:', error);
  }
};
