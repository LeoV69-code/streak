/**
 * Contexte pour gérer les données de santé (pas, calories)
 * Compteur expert : accéléromètre + filtre vitesse < 15 km/h
 */
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import * as HealthService from '../services/health';

const HealthContext = createContext();

export const useHealth = () => {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth doit être utilisé dans un HealthProvider');
  }
  return context;
};

export const HealthProvider = ({ children }) => {
  const [steps, setSteps] = useState(0);
  const [calories, setCalories] = useState(0);
  const [floors, setFloors] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const lastDateRef = useRef(null);

  const loadHealthData = async () => {
    try {
      setIsLoading(true);
      const permission = await HealthService.checkHealthPermissions();
      setHasPermission(permission);

      if (permission) {
        const [todaySteps, todayFloors] = await Promise.all([
          HealthService.getTodaySteps(),
          HealthService.getTodayFloorsFromElevation(),
        ]);
        const estimatedCalories = HealthService.estimateCalories(todaySteps);

        setSteps(todaySteps);
        setCalories(estimatedCalories);
        setFloors(todayFloors);
      }
      lastDateRef.current = new Date().toDateString();
    } catch (error) {
      console.error('Erreur chargement données de santé:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHealthData();
  }, []);

  // Android : Health Connect recommandé pour pas journaliers. Sinon fallback mock.

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') loadHealthData();
    });
    return () => sub?.remove?.();
  }, []);

  useEffect(() => {
    const checkDateChange = () => {
      const todayStr = new Date().toDateString();
      if (lastDateRef.current !== null && lastDateRef.current !== todayStr) {
        loadHealthData();
      }
    };
    const interval = setInterval(checkDateChange, 60000);
    return () => clearInterval(interval);
  }, []);

  const refreshHealthData = async () => {
    await loadHealthData();
  };

  const value = {
    steps,
    calories,
    floors,
    isLoading,
    hasPermission,
    refreshHealthData,
  };

  return <HealthContext.Provider value={value}>{children}</HealthContext.Provider>;
};
