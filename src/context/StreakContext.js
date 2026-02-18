/**
 * Contexte pour gérer l'état de la streak
 * Centralise la logique de calcul et de mise à jour de la streak
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import * as StorageService from '../services/storage';

const StreakContext = createContext();

export const useStreak = () => {
  const context = useContext(StreakContext);
  if (!context) {
    throw new Error('useStreak doit être utilisé dans un StreakProvider');
  }
  return context;
};

export const StreakProvider = ({ children }) => {
  const [streak, setStreak] = useState({ days: 0, lastDate: null });
  const [maxStreak, setMaxStreak] = useState(0);
  const [goal, setGoal] = useState(5000);
  const [monthlyGoal, setMonthlyGoal] = useState(150000);
  const [history, setHistory] = useState({});
  const [pulse, setPulse] = useState(0);
  const [pulseAwarded, setPulseAwarded] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  // Charge les données au démarrage
  useEffect(() => {
    loadStreakData();
  }, []);

  /**
   * Charge les données de streak depuis le stockage local
   */
  const loadStreakData = async () => {
    try {
      setIsLoading(true);
      const [streakData, goalData, monthlyGoalData, historyData, pulseData, pulseAwardedData, maxStreakData] =
        await Promise.all([
          StorageService.getStreak(),
          StorageService.getGoal(),
          StorageService.getMonthlyGoal(),
          StorageService.getHistory(),
          StorageService.getPulse(),
          StorageService.getPulseAwarded(),
          StorageService.getMaxStreak(),
        ]);
      let history = historyData || {};
      const seeded = StorageService.seedWeekDemoData(history);
      const didAdd = Object.keys(seeded).some((k) => !history[k]);
      if (didAdd) await StorageService.saveHistory(seeded);
      history = seeded;

      // Valide la streak : si dernier jour atteint avant hier, revient à 0
      let validatedStreak = streakData;
      if (streakData?.lastDate) {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const toDateKeyLocal = (d) =>
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const lastKey = toDateKeyLocal(new Date(streakData.lastDate));
        const todayKey = toDateKeyLocal(today);
        const yesterdayKey = toDateKeyLocal(yesterday);
        if (lastKey !== todayKey && lastKey !== yesterdayKey) {
          validatedStreak = { days: 0, lastDate: null };
          await StorageService.saveStreak(validatedStreak);
        }
      }
      setStreak(validatedStreak);
      setMaxStreak(maxStreakData || 0);
      setGoal(goalData);
      setMonthlyGoal(monthlyGoalData);
      setHistory(history);
      setPulse(pulseData);
      setPulseAwarded(pulseAwardedData || {});
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Compare deux dates (YYYY-MM-DD) pour éviter les bugs timezone
   */
  const toDateKey = (d) => {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  };

  /**
   * Vérifie si l'objectif est atteint pour aujourd'hui
   */
  const checkTodayGoal = async (todaySteps) => {
    try {
      const today = new Date();
      const todayKey = toDateKey(today);
      const todayString = today.toDateString();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = toDateKey(yesterday);

      // Toujours lire la streak depuis le stockage pour éviter les race conditions (chargement vs vérification)
      const storedStreak = await StorageService.getStreak();
      const lastDateString = storedStreak?.lastDate ? toDateKey(storedStreak.lastDate) : null;

      // Si hier l'objectif n'a pas été atteint, la streak revient à 0
      let effectiveDays = storedStreak?.days ?? 0;
      const lastKey = lastDateString;
      const isBroken = lastKey && lastKey !== todayKey && lastKey !== yesterdayKey;
      if (isBroken) {
        effectiveDays = 0;
        const newStreak = { days: 0, lastDate: null };
        setStreak(newStreak);
        await StorageService.saveStreak(newStreak);
      }

      // Si l'objectif est atteint aujourd'hui
      if (todaySteps >= goal) {
        // Si c'est le premier jour ou si on n'a pas encore enregistré aujourd'hui
        if (!lastDateString || lastDateString !== todayKey) {
          let newDays = 1;
          // Si la dernière date était hier, on continue la streak
          if (lastDateString === yesterdayKey) {
            newDays = effectiveDays + 1;
          }

          const newStreak = {
            days: newDays,
            lastDate: today.toISOString(),
          };

          setStreak(newStreak);
          await StorageService.saveStreak(newStreak);
          if (newDays > maxStreak) {
            setMaxStreak(newDays);
            await StorageService.saveMaxStreak(newDays);
          }
          await StorageService.saveLastUpdate(today);

          // Ajoute le jour à l'historique pour le calendrier
          setHistory((prev) => {
            const newHistory = { ...prev, [todayString]: todaySteps };
            StorageService.saveHistory(newHistory);
            return newHistory;
          });

          return { success: true, isNewDay: lastDateString !== todayKey };
        }
        return { success: true, isNewDay: false };
      }

      return { success: false, isNewDay: false };
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'objectif:', error);
      return { success: false, isNewDay: false };
    }
  };

  /**
   * Réinitialise la streak (utile pour les tests ou en cas d'erreur)
   */
  const resetStreak = async () => {
    const newStreak = { days: 0, lastDate: null };
    setStreak(newStreak);
    await StorageService.saveStreak(newStreak);
  };

  /**
   * Met à jour l'objectif de pas
   */
  const updateGoal = async (newGoal) => {
    try {
      setGoal(newGoal);
      await StorageService.saveGoal(newGoal);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'objectif:', error);
    }
  };

  /**
   * Met à jour l'objectif mensuel
   */
  const updateMonthlyGoal = async (newGoal) => {
    try {
      setMonthlyGoal(newGoal);
      await StorageService.saveMonthlyGoal(newGoal);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'objectif mensuel:', error);
    }
  };

  /**
   * Vérifie si la streak est en danger (pas encore atteint l'objectif aujourd'hui)
   */
  const isStreakInDanger = (todaySteps) => {
    const today = new Date();
    const todayString = today.toDateString();
    const lastDateString = streak.lastDate ? new Date(streak.lastDate).toDateString() : null;

    if (lastDateString === todayString && todaySteps >= goal) {
      return false;
    }
    const hours = today.getHours();
    return hours >= 20 && todaySteps < goal;
  };

  /** Jours où l'objectif a été atteint (dateString) */
  const achievedDates = Object.keys(history);

  /** Objectif hebdomadaire = 7 × objectif journalier */
  const weeklyGoal = goal * 7;

  /**
   * Attribue les Pulse pour les objectifs atteints (journalier, hebdomadaire, mensuel)
   * Retourne { achieved: ['daily'|'weekly'|'monthly'] } pour afficher les pop-ups
   */
  const awardPulseIfEarned = async (todaySteps) => {
    const today = new Date();
    const todayStr = today.toDateString();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const weekKey = startOfWeek.toISOString().slice(0, 10);
    const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    const awarded = { ...pulseAwarded };
    let totalAdded = 0;
    const achieved = [];

    // Journalier : +10 Pulse
    if (todaySteps >= goal && awarded.daily !== todayStr) {
      awarded.daily = todayStr;
      totalAdded += 10;
      achieved.push('daily');
    }

    // Hebdomadaire : somme de la semaine en cours (lundi → aujourd'hui), réinitialise chaque lundi
    const getWeeklySteps = () => {
      const dayOfWeek = (today.getDay() + 6) % 7; // 0 = lundi
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - dayOfWeek);
      let sum = 0;
      for (let i = 0; i <= dayOfWeek; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const ds = d.toDateString();
        sum += ds === todayStr ? todaySteps : (history?.[ds] ?? 0);
      }
      return sum;
    };
    const weeklySteps = getWeeklySteps();
    if (weeklySteps >= weeklyGoal && awarded.weekly !== weekKey) {
      awarded.weekly = weekKey;
      totalAdded += 50;
      achieved.push('weekly');
    }

    // Mensuel
    const getMonthlySteps = () => {
      const m = today.getMonth();
      const y = today.getFullYear();
      let sum = 0;
      Object.entries(history || {}).forEach(([dateStr, daySteps]) => {
        const d = new Date(dateStr);
        if (d.getMonth() === m && d.getFullYear() === y) sum += daySteps;
      });
      if (!history?.[todayStr]) sum += todaySteps;
      return sum;
    };
    const monthlySteps = getMonthlySteps();
    if (monthlySteps >= monthlyGoal && awarded.monthly !== monthKey) {
      awarded.monthly = monthKey;
      totalAdded += 100;
      achieved.push('monthly');
    }

    if (totalAdded > 0) {
      const newPulse = pulse + totalAdded;
      setPulse(newPulse);
      setPulseAwarded(awarded);
      await StorageService.savePulse(newPulse);
      await StorageService.savePulseAwarded(awarded);
    }
    return { achieved };
  };

  /** Récompenses top 3 leaderboard (hors Pulse) : journalier < hebdomadaire < mensuel */
  const LEADERBOARD_PULSE = {
    journalier: { 1: 10, 2: 5, 3: 2 },
    hebdomadaire: { 1: 100, 2: 75, 3: 50 },
    mensuel: { 1: 500, 2: 300, 3: 175 },
  };

  /**
   * Attribue des Pulse si l'utilisateur est dans le top 3 d'un classement (journalier, hebdomadaire, mensuel)
   * Ne s'applique pas au classement Pulse
   */
  const awardLeaderboardPulseIfTop3 = async (mode, rank) => {
    if (mode === 'pulse' || rank > 3) return;
    const rewards = LEADERBOARD_PULSE[mode];
    if (!rewards || !rewards[rank]) return;

    const today = new Date();
    const todayStr = today.toDateString();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const weekKey = startOfWeek.toISOString().slice(0, 10);
    const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const periodKey = mode === 'journalier' ? todayStr : mode === 'hebdomadaire' ? weekKey : monthKey;
    const storageKey = `leaderboard${mode.charAt(0).toUpperCase() + mode.slice(1)}`;

    const awarded = { ...pulseAwarded };
    if (awarded[storageKey] === periodKey) return;

    awarded[storageKey] = periodKey;
    const added = rewards[rank];
    const newPulse = pulse + added;
    setPulse(newPulse);
    setPulseAwarded(awarded);
    await StorageService.savePulse(newPulse);
    await StorageService.savePulseAwarded(awarded);
  };

  const value = {
    streak,
    maxStreak,
    goal,
    monthlyGoal,
    weeklyGoal,
    history,
    achievedDates,
    pulse,
    isLoading,
    checkTodayGoal,
    awardPulseIfEarned,
    awardLeaderboardPulseIfTop3,
    resetStreak,
    updateGoal,
    updateMonthlyGoal,
    isStreakInDanger,
    loadStreakData,
  };

  return <StreakContext.Provider value={value}>{children}</StreakContext.Provider>;
};
