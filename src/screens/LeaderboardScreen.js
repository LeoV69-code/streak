/**
 * Page Leaderboard avec choix Journalier / Hebdomadaire / Mensuel / Pulse
 */
import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useLeaderboard } from '../context/LeaderboardContext';
import { useStreak } from '../context/StreakContext';
import { useHealth } from '../context/HealthContext';
import StarryBackground from '../components/StarryBackground';
import ShootingStarOverlay from '../components/ShootingStarOverlay';
import UserProfileModal from '../components/UserProfileModal';

const MODES = [
  { key: 'pulse', label: 'Pulse', unit: 'Pulse' },
  { key: 'streak', label: 'Streak', unit: 'jours' },
  { key: 'journalier', label: 'Journalier', unit: 'pas' },
  { key: 'hebdomadaire', label: 'Hebdomadaire', unit: 'pas' },
  { key: 'mensuel', label: 'Mensuel', unit: 'pas' },
];

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardScreen({ onBack }) {
  const [mode, setMode] = useState('pulse');
  const [selectedEntry, setSelectedEntry] = useState(null);
  const { entries, isLoading, loadByMode } = useLeaderboard();
  const { history, pulse, streak, maxStreak } = useStreak();
  const { steps: stepsToday } = useHealth();

  // Semaine = lundi à dimanche, réinitialise chaque lundi
  const getWeeklySteps = () => {
    const today = new Date();
    const todayStr = today.toDateString();
    const dayOfWeek = (today.getDay() + 6) % 7; // 0 = lundi
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    let total = 0;
    for (let i = 0; i <= dayOfWeek; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const ds = d.toDateString();
      total += ds === todayStr ? stepsToday : (history?.[ds] ?? 0);
    }
    return total;
  };

  const getMonthlySteps = () => {
    const today = new Date();
    const todayStr = today.toDateString();
    const m = today.getMonth();
    const y = today.getFullYear();
    let total = 0;
    Object.entries(history || {}).forEach(([dateStr, daySteps]) => {
      const d = new Date(dateStr);
      if (d.getMonth() === m && d.getFullYear() === y) total += daySteps;
    });
    if (!history?.[todayStr]) total += stepsToday;
    return total;
  };

  const myScores = {
    journalier: stepsToday,
    hebdomadaire: getWeeklySteps(),
    mensuel: getMonthlySteps(),
    pulse,
    streak: streak?.days ?? 0,
  };

  const getRecordJournalier = () => {
    const vals = Object.values(history || {}).map(Number);
    return Math.max(0, stepsToday || 0, ...vals);
  };
  const getRecordHebdomadaire = () => {
    const weekSums = {};
    const today = new Date();
    Object.entries(history || {}).forEach(([dateStr, daySteps]) => {
      const d = new Date(dateStr);
      const dow = (d.getDay() + 6) % 7;
      const start = new Date(d);
      start.setDate(d.getDate() - dow);
      const key = start.toDateString();
      weekSums[key] = (weekSums[key] || 0) + daySteps;
    });
    const thisWeek = getWeeklySteps();
    return Math.max(thisWeek || 0, ...Object.values(weekSums));
  };
  const getRecordMensuel = () => {
    return getMonthlySteps();
  };

  const myStats = {
    totalPulse: pulse,
    maxStreak: maxStreak ?? streak?.days ?? 0,
    recordJournalier: getRecordJournalier(),
    recordHebdomadaire: getRecordHebdomadaire(),
    recordMensuel: getRecordMensuel(),
  };

  const getEntryScore = (entry) => {
    if (entry.isCurrentUser) return Number(myScores[mode]) ?? 0;
    const raw = entry.score ?? entry.steps ?? entry.weeklySteps ?? entry.monthlySteps ?? entry.pulse ?? entry.streak ?? 0;
    return Number(raw) || 0;
  };

  const getScoreLabel = (entry) => {
    const score = getEntryScore(entry);
    if (mode === 'pulse') return `${score} Pulse`;
    if (mode === 'streak') return `🔥 ${score} jours`;
    return `${Number(score).toLocaleString()} pas`;
  };

  // Tri par score décroissant pour placer chacun à la bonne place (score actuel pour "Toi")
  const displayedEntries = useMemo(() => {
    const sorted = [...entries].sort((a, b) => getEntryScore(b) - getEntryScore(a));
    return sorted.map((e, i) => ({ ...e, rank: i + 1 }));
  }, [entries, mode, myScores.journalier, myScores.hebdomadaire, myScores.mensuel, myScores.pulse, myScores.streak]);

  const handleModeChange = (newMode) => {
    setMode(newMode);
    loadByMode(newMode);
  };

  return (
    <View style={styles.container}>
      <StarryBackground />
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn} hitSlop={12}>
          <Text style={styles.backText}>← Retour</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Classement</Text>
      </View>

      {/* Filtres mode - swipe horizontal */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
        style={styles.filtersScroll}
      >
        {MODES.map((m) => (
          <Pressable
            key={m.key}
            style={[styles.filterBtn, mode === m.key && styles.filterBtnActive]}
            onPress={() => handleModeChange(m.key)}
          >
            <Text style={[styles.filterText, mode === m.key && styles.filterTextActive]}>
              {m.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Liste classement */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#00D4FF" />
          </View>
        ) : (
          displayedEntries.map((entry) => (
            <Pressable
              key={entry.rank}
              style={[styles.row, entry.isCurrentUser && styles.rowHighlight]}
              onPress={() => setSelectedEntry(entry)}
            >
              <Text style={styles.rank}>
                {entry.rank <= 3 ? MEDALS[entry.rank - 1] : `#${entry.rank}`}
              </Text>
              <Text style={[styles.name, entry.isCurrentUser && styles.nameHighlight]}>
                {entry.name}
              </Text>
              <Text style={styles.score}>{getScoreLabel(entry)}</Text>
            </Pressable>
          ))
        )}
      </ScrollView>

      <UserProfileModal
        visible={!!selectedEntry}
        entry={selectedEntry}
        mode={mode}
        getScoreLabel={getScoreLabel}
        myScores={myScores}
        myStats={myStats}
        onClose={() => setSelectedEntry(null)}
      />

      <ShootingStarOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'web' ? 8 : 40,
    paddingBottom: 12,
  },
  backBtn: {
    marginBottom: 4,
  },
  backText: {
    color: '#00D4FF',
    fontSize: 11,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#F0F2F5',
    fontSize: 20,
    fontWeight: '700',
  },
  filtersScroll: {
    maxHeight: 42,
    marginBottom: 8,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  filterBtn: {
    paddingTop: 4,
    paddingBottom: 4,
    paddingHorizontal: 12,
    marginRight: 8,
    backgroundColor: 'transparent',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBtnActive: {
    backgroundColor: 'transparent',
    borderColor: '#00D4FF',
  },
  filterText: {
    color: '#F0F2F5',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    opacity: 0.95,
  },
  filterTextActive: {
    color: '#00D4FF',
    opacity: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  loading: {
    padding: 40,
    alignItems: 'center',
  },
  row: {
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161C26',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  rowHighlight: {
    backgroundColor: '#00D4FF20',
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  rank: {
    minWidth: 44,
    fontSize: 15,
    fontWeight: '700',
    color: '#F0F2F5',
  },
  name: {
    flex: 1,
    color: '#F0F2F5',
    fontSize: 16,
    fontWeight: '600',
  },
  nameHighlight: {
    color: '#00D4FF',
  },
  score: {
    color: '#F0F2F5',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
