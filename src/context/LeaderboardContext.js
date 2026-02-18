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

  const loadByMode = async (newMode = mode) => {
    setIsLoading(true);
    setMode(newMode);
    try {
      const data = await LeaderboardService.fetchLeaderboard(newMode);
      const list = Array.isArray(data) ? data : [];
      setEntries(list);

      // Top 3 (hors Pulse et Streak) : attribue des Pulse
      if (newMode !== 'pulse' && newMode !== 'streak') {
        const me = list.find((e) => e.isCurrentUser);
        if (me && me.rank <= 3) {
          awardLeaderboardPulseIfTop3(newMode, me.rank);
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
