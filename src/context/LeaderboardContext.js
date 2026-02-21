/**
 * Contexte Leaderboard - état partagé de tous les utilisateurs
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import * as LeaderboardService from '../services/leaderboard';
import { useStreak } from './StreakContext';

const LeaderboardContext = createContext();

export const useLeaderboard = () => {
  const ctx = useContext(LeaderboardContext);
  if (!ctx) throw new Error('useLeaderboard doit être utilisé dans LeaderboardProvider');
  return ctx;
};

export const LeaderboardProvider = ({ children }) => {
  const [entries, setEntries] = useState([]);
  const [mode, setMode] = useState('pulse');
  const [isLoading, setIsLoading] = useState(true);
  const { awardLeaderboardPulseIfTop3 } = useStreak();

  const getScoreForMode = (entry, m) => {
    const raw = entry?.score ?? entry?.steps ?? entry?.weeklySteps ?? entry?.monthlySteps ?? entry?.pulse ?? entry?.streak;
    return Number(raw) || 0;
  };

  const loadByMode = async (newMode = mode) => {
    setIsLoading(true);
    setMode(newMode);
    try {
      const data = await LeaderboardService.fetchLeaderboard(newMode);
      const list = Array.isArray(data) ? data : [];
      const sorted = [...list].sort((a, b) => getScoreForMode(b, newMode) - getScoreForMode(a, newMode));
      setEntries(sorted);

      // Top 3 (hors Pulse et Streak) : attribue des Pulse selon le rang après tri
      if (newMode !== 'pulse' && newMode !== 'streak') {
        const myIndex = sorted.findIndex((e) => e.isCurrentUser);
        const myRank = myIndex >= 0 ? myIndex + 1 : 0;
        if (myRank >= 1 && myRank <= 3) {
          awardLeaderboardPulseIfTop3(newMode, myRank);
        }
      }
    } catch (err) {
      console.error('Erreur chargement leaderboard:', err);
      setEntries([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadByMode('journalier');
  }, []);

  const refreshLeaderboard = () => loadByMode(mode);

  const value = {
    entries,
    mode,
    isLoading,
    loadByMode,
    refreshLeaderboard,
  };

  return (
    <LeaderboardContext.Provider value={value}>
      {children}
    </LeaderboardContext.Provider>
  );
};
