/**
 * Contexte pour gérer les notifications push
 * Planifie et gère les rappels pour maintenir la streak
 */
import React, { createContext, useContext, useEffect } from 'react';
import * as NotificationService from '../services/notifications';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications doit être utilisé dans un NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  // Initialise les permissions et planifie les notifications au démarrage
  useEffect(() => {
    initializeNotifications();
  }, []);

  /**
   * Initialise les notifications
   */
  const initializeNotifications = async () => {
    try {
      await NotificationService.requestNotificationPermissions();
      // Planifie une notification de rappel pour 22h
      await NotificationService.scheduleStreakReminder(2);
    } catch (error) {
      console.error('Erreur lors de l\'initialisation des notifications:', error);
    }
  };

  /**
   * Envoie une notification de félicitations
   */
  const sendStreakSavedNotification = async () => {
    await NotificationService.sendStreakSavedNotification();
  };

  /**
   * Planifie un rappel de streak
   */
  const scheduleReminder = async (hoursUntilMidnight = 2) => {
    await NotificationService.scheduleStreakReminder(hoursUntilMidnight);
  };

  const value = {
    sendStreakSavedNotification,
    scheduleReminder,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
