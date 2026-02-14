/**
 * Dashboard - Vue d'ensemble avec calendrier, pas du jour et objectifs
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
  Platform,
} from 'react-native';
import { useStreak } from '../context/StreakContext';
import { useHealth } from '../context/HealthContext';
import StreakCalendar from '../components/StreakCalendar';
import StepsProgress from '../components/StepsProgress';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const {
    streak,
    goal,
    monthlyGoal,
    achievedDates,
    checkTodayGoal,
    history,
  } = useStreak();
  const { steps, refreshHealthData } = useHealth();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    checkGoalPeriodically();
  }, [steps, goal]);

  const checkGoalPeriodically = async () => {
    await checkTodayGoal(steps);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshHealthData();
    await checkGoalPeriodically();
    setRefreshing(false);
  };

  // Calcul des pas du mois (historique + aujourd'hui)
  const getMonthlySteps = () => {
    const today = new Date();
    const todayStr = today.toDateString();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    let total = 0;

    Object.entries(history || {}).forEach(([dateStr, daySteps]) => {
      const d = new Date(dateStr);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        total += daySteps;
      }
    });
    // Si aujourd'hui n'est pas encore dans l'historique, on ajoute les pas actuels
    if (!history || !history[todayStr]) {
      total += steps;
    }
    return total;
  };

  const monthlySteps = getMonthlySteps();
  const monthlyProgress = Math.min((monthlySteps / monthlyGoal) * 100, 100);
  const dailyProgress = Math.min((steps / goal) * 100, 100);
  const isDailyGoalReached = steps >= goal;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#00D4FF"
          colors={['#00D4FF']}
        />
      }
    >
      {/* Cercle de pas en premier */}
      <StepsProgress
        steps={steps}
        goal={goal}
        progress={dailyProgress}
        isGoalReached={isDailyGoalReached}
        isLoading={false}
      />

      {/* En-tête Streak */}
      <View style={styles.streakHeader}>
        <Text style={styles.streakEmoji}>🔥</Text>
        <View>
          <Text style={styles.streakValue}>{streak.days}</Text>
          <Text style={styles.streakLabel}>
            {streak.days === 1 ? 'jour de streak' : 'jours de streak'}
          </Text>
        </View>
      </View>

      {/* Calendrier */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Calendrier</Text>
        <StreakCalendar achievedDates={achievedDates} />
      </View>

      {/* Objectif journalier */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Objectif journalier</Text>
        <View style={styles.goalRow}>
          <Text style={styles.goalValue}>{steps.toLocaleString()} / {goal.toLocaleString()}</Text>
          <Text style={styles.goalUnit}>pas</Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${dailyProgress}%`, backgroundColor: isDailyGoalReached ? '#00D4FF' : '#00D4FF' },
            ]}
          />
        </View>
      </View>

      {/* Objectif mensuel */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Objectif mensuel</Text>
        <View style={styles.goalRow}>
          <Text style={styles.goalValue}>
            {monthlySteps.toLocaleString()} / {monthlyGoal.toLocaleString()}
          </Text>
          <Text style={styles.goalUnit}>pas</Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${monthlyProgress}%`,
                backgroundColor: monthlyProgress >= 100 ? '#00D4FF' : '#00D4FF',
              },
            ]}
          />
        </View>
        <Text style={styles.monthlySubtext}>
          {Math.round(monthlyProgress)}% du mois
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0C10',
  },
  content: {
    padding: 20,
    paddingTop: Platform.OS === 'web' ? 20 : 60,
    paddingBottom: 40,
    alignItems: 'center',
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#161C26',
    borderRadius: 16,
    width: '100%',
    maxWidth: 340,
  },
  streakEmoji: {
    fontSize: 40,
    marginRight: 16,
  },
  streakValue: {
    color: '#00D4FF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  streakLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.7,
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
    width: '100%',
    maxWidth: 340,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    opacity: 0.9,
  },
  card: {
    backgroundColor: '#161C26',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    width: '100%',
    maxWidth: 340,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    opacity: 0.9,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  goalValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  goalUnit: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.6,
    marginLeft: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#0A0C10',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  monthlySubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.6,
    marginTop: 8,
  },
});
