/**
 * Bulle Leaderboard - classement journalier en temps réel (cliquable → page détaillée)
 */
import React, { useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useLeaderboard } from '../context/LeaderboardContext';

const MEDALS = ['🥇', '🥈', '🥉'];
const MAX_DISPLAY = 8;
const REFRESH_INTERVAL_MS = 30000; // 30 s

export default function LeaderboardBubble({ mySteps = 0, myStreak = 0, onPress }) {
  const { entries, isLoading, refreshLeaderboard } = useLeaderboard();

  useEffect(() => {
    const t = setInterval(() => refreshLeaderboard(), REFRESH_INTERVAL_MS);
    return () => clearInterval(t);
  }, [refreshLeaderboard]);

  // Fusionne tes pas réels, trie par pas (desc) et affiche le top 8 en temps réel
  const displayedEntries = useMemo(() => {
    const withMySteps = entries.map((e) =>
      e.isCurrentUser ? { ...e, steps: mySteps, streak: myStreak } : e
    );
    const sorted = [...withMySteps].sort(
      (a, b) => (b.steps ?? b.score ?? 0) - (a.steps ?? a.score ?? 0)
    );
    return sorted.slice(0, MAX_DISPLAY).map((e, i) => ({ ...e, rank: i + 1 }));
  }, [entries, mySteps, myStreak]);

  const content = (
    <>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>🏆 Leaderboard</Text>
          <Text style={styles.subtitle}>Classement journalier</Text>
        </View>
        {onPress && <Text style={styles.seeAll}>Voir tout →</Text>}
      </View>

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color="#00D4FF" />
        </View>
      ) : (
        <View style={styles.list}>
          {displayedEntries.map((entry) => (
            <View
              key={entry.rank}
              style={[
                styles.row,
                entry.isCurrentUser && styles.rowHighlight,
              ]}
            >
              <Text style={styles.rank}>
                {entry.rank <= 3 ? MEDALS[entry.rank - 1] : `#${entry.rank}`}
              </Text>
              <Text style={[styles.name, entry.isCurrentUser && styles.nameHighlight]}>
                {entry.name}
              </Text>
              <Text style={styles.steps}>{entry.steps?.toLocaleString() ?? 0}</Text>
              <Text style={styles.unit}>pas</Text>
              <Text style={styles.streak}>🔥 {entry.streak ?? entry.maxStreak ?? 0}</Text>
            </View>
          ))}
        </View>
      )}
    </>
  );

  if (onPress) {
    return (
      <Pressable style={styles.container} onPress={onPress}>
        {content}
      </Pressable>
    );
  }
  return <View style={styles.container}>{content}</View>;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.12)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    width: '100%',
    maxWidth: 340,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAll: {
    color: '#00D4FF',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    color: '#F0F2F5',
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    color: '#F0F2F5',
    fontSize: 11,
    opacity: 0.7,
    marginTop: 2,
  },
  loading: {
    padding: 20,
    alignItems: 'center',
  },
  list: {},
  row: {
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0C10',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  rowHighlight: {
    backgroundColor: '#00D4FF20',
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  rank: {
    width: 32,
    fontSize: 14,
    fontWeight: '700',
    color: '#F0F2F5',
  },
  name: {
    flex: 1,
    color: '#F0F2F5',
    fontSize: 14,
    fontWeight: '600',
  },
  nameHighlight: {
    color: '#00D4FF',
  },
  steps: {
    color: '#F0F2F5',
    fontSize: 13,
    fontWeight: 'bold',
    marginRight: 4,
  },
  unit: {
    color: '#F0F2F5',
    fontSize: 11,
    opacity: 0.7,
    marginRight: 8,
  },
  streak: {
    color: '#F0F2F5',
    fontSize: 12,
    opacity: 0.9,
  },
});
