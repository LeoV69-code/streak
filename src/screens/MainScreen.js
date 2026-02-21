/**
 * Écran principal de l'application
 * Cercle de pas, streak, calendrier, objectifs, calories
 */
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Animated,
  Dimensions,
  Platform,
  Pressable,
} from 'react-native';
import { useStreak } from '../context/StreakContext';
import { useHealth } from '../context/HealthContext';
import { useNotifications } from '../context/NotificationContext';
import SwipeableStepsCircle from '../components/SwipeableStepsCircle';
import GoalReachedMessage from '../components/GoalReachedMessage';
import ObjectiveReachedPopUp from '../components/ObjectiveReachedPopUp';
import FlyPulseAnimation from '../components/FlyPulseAnimation';
import WeekBarChart from '../components/WeekBarChart';
import StepsChart from '../components/StepsChart';
import MonthCalendar from '../components/MonthCalendar';
import StatsIconsRow from '../components/StatsIconsRow';
import GoalsBubble from '../components/GoalsBubble';
import LeaderboardBubble from '../components/LeaderboardBubble';
import StarryBackground from '../components/StarryBackground';
import ShootingStarOverlay from '../components/ShootingStarOverlay';
import { IconPerson } from '../components/StatsIcons';

const { width } = Dimensions.get('window');

export default function MainScreen({ onNavigateToLeaderboard, onNavigateToAccount }) {
  const {
    streak,
    goal,
    monthlyGoal,
    weeklyGoal,
    pulse,
    checkTodayGoal,
    awardPulseIfEarned,
    isStreakInDanger,
    history,
  } = useStreak();
  const { steps, calories, floors, isLoading, refreshHealthData } = useHealth();
  const { sendStreakSavedNotification } = useNotifications();
  const [refreshing, setRefreshing] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [objectivePopUpQueue, setObjectivePopUpQueue] = useState([]);
  const [flyPulse, setFlyPulse] = useState({ active: false, amount: 0 });
  const [fadeAnim] = useState(new Animated.Value(0));
  const [viewMode, setViewMode] = useState('semaine'); // 'jours' | 'semaine' | 'mois'
  const [segmentsWidth, setSegmentsWidth] = useState(0);
  const slideAnim = useRef(new Animated.Value(1)).current; // 0 = jours, 1 = semaine, 2 = mois
  const pulseBubbleRef = useRef(null);
  const pulseBumpAnim = useRef(new Animated.Value(1)).current;

  const viewModeToIndex = (m) => (m === 'jours' ? 0 : m === 'semaine' ? 1 : 2);
  const indexToViewMode = (i) => (i === 0 ? 'jours' : i === 1 ? 'semaine' : 'mois');

  // Vérifie l'objectif dès que les pas changent (objectif atteint → streak +1) et toutes les 30 s
  useEffect(() => {
    if (isLoading) return; // pas de vérification tant que les pas ne sont pas chargés
    checkGoalPeriodically();
    const interval = setInterval(checkGoalPeriodically, 30000);

    return () => clearInterval(interval);
  }, [steps, goal, isLoading]);

  // Animation d'apparition
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // Animation de glissement du contour bleu (Jours / Semaine / Mois)
  useEffect(() => {
    const index = viewModeToIndex(viewMode);
    Animated.timing(slideAnim, {
      toValue: index,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [viewMode]);

  // Bump du compteur Pulse quand on gagne des Pulse (particules arrivent)
  useEffect(() => {
    if (!flyPulse.active) return;
    pulseBumpAnim.setValue(1);
    const t = setTimeout(() => {
      Animated.sequence([
        Animated.timing(pulseBumpAnim, {
          toValue: 1.25,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.spring(pulseBumpAnim, {
          toValue: 1,
          tension: 120,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start();
    }, 500);
    return () => clearTimeout(t);
  }, [flyPulse.active]);

  /**
   * Vérifie périodiquement si l'objectif est atteint
   */
  const checkGoalPeriodically = async () => {
    const result = await checkTodayGoal(steps);
    const { achieved } = await awardPulseIfEarned(steps);
    if (result.success && result.isNewDay) {
      setShowSuccessMessage(true);
      await sendStreakSavedNotification();
      setTimeout(() => setShowSuccessMessage(false), 3000);
    }
    if (achieved && achieved.length > 0) {
      setObjectivePopUpQueue((q) => [...q, ...achieved]);
    }
  };

  /**
   * Rafraîchit les données manuellement
   */
  const onRefresh = async () => {
    setRefreshing(true);
    await refreshHealthData();
    await checkGoalPeriodically();
    setRefreshing(false);
  };

  const streakInDanger = isStreakInDanger(steps);

  // Semaine = lundi à dimanche. Se réinitialise chaque lundi.
  const getWeeklySteps = () => {
    const today = new Date();
    const todayStr = today.toDateString();
    const dayOfWeek = (today.getDay() + 6) % 7; // 0 = lundi, 6 = dimanche
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    let total = 0;
    for (let i = 0; i <= dayOfWeek; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const ds = d.toDateString();
      total += ds === todayStr ? steps : (history?.[ds] ?? 0);
    }
    return total;
  };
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
    if (!history || !history[todayStr]) total += steps;
    return total;
  };
  const weeklySteps = getWeeklySteps();
  const monthlySteps = getMonthlySteps();

  // Graphique : semaine en cours (lun → dim), aligné avec l'objectif hebdomadaire
  // Valeurs réelles : history + steps du jour. Jours futurs = 0.
  const getWeekData = () => {
    const today = new Date();
    const todayStr = today.toDateString();
    const dayOfWeek = (today.getDay() + 6) % 7; // 0 = lundi
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    const labels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const weekData = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const dateStr = d.toDateString();
      const isFuture = d > today;
      const isToday = dateStr === todayStr;
      const daySteps = isFuture ? 0 : isToday ? steps : (history?.[dateStr] ?? 0);
      weekData.push({
        label: labels[i],
        steps: daySteps,
        isToday,
      });
    }
    return weekData;
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StarryBackground />
      {/* Bulle Compte en haut à gauche */}
      <Pressable
        style={styles.accountBubble}
        onPress={onNavigateToAccount}
        hitSlop={8}
      >
        <IconPerson size={18} />
      </Pressable>
      {/* Bulle Pulse en haut à droite - cible de l'animation particules */}
      <Animated.View
        ref={pulseBubbleRef}
        style={[styles.pulseBubble, { transform: [{ scale: pulseBumpAnim }] }]}
        pointerEvents="box-none"
      >
        <Text style={styles.pulseIcon}>◆</Text>
        <Text style={styles.pulseValue}>{pulse}</Text>
        <Text style={styles.pulseLabel}>Pulse</Text>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#00D4FF"
            colors={['#00D4FF']}
          />
        }
      >
        {/* Message de succès streak */}
        {showSuccessMessage && (
          <GoalReachedMessage onDismiss={() => setShowSuccessMessage(false)} />
        )}

        {/* Pop-ups objectifs atteints (journalier, hebdomadaire, mensuel) */}
        {objectivePopUpQueue.length > 0 && (
          <ObjectiveReachedPopUp
            type={objectivePopUpQueue[0]}
            visible
            onDismiss={() => setObjectivePopUpQueue((q) => q.slice(1))}
            onPulseCollect={(amount) => {
              setObjectivePopUpQueue((q) => q.slice(1));
              setFlyPulse({ active: true, amount });
            }}
          />
        )}

        {/* Animation particules Pulse vers le compteur dans l'interface */}
        <FlyPulseAnimation
          visible={flyPulse.active}
          amount={flyPulse.amount}
          targetRef={pulseBubbleRef}
          onComplete={() => {
            setFlyPulse({ active: false, amount: 0 });
            pulseBumpAnim.setValue(1);
          }}
        />

        {/* Mode Jours : cercle. Mode Semaine : barres. Mode Mois : calendrier */}
        {viewMode === 'semaine' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cette semaine</Text>
            <WeekBarChart weekData={getWeekData()} goal={goal} />
          </View>
        )}
        {viewMode === 'mois' && (
          <View style={styles.sectionMonth}>
            <Text style={styles.sectionTitle}>
              {new Date().toLocaleDateString('fr-FR', { month: 'long' }).replace(/^\w/, (c) => c.toUpperCase())}
            </Text>
            <MonthCalendar history={history} stepsToday={steps} goal={goal} />
            <View style={styles.monthSummary}>
              <Text style={styles.monthSteps} numberOfLines={1}>
                {monthlySteps.toLocaleString('fr-FR')} pas
              </Text>
              <Text style={styles.monthGoal} numberOfLines={1}>
                Objectif : {monthlyGoal.toLocaleString('fr-FR')} pas
              </Text>
              <View style={styles.monthProgressBar}>
                <View
                  style={[
                    styles.monthProgressFill,
                    { width: `${Math.min((monthlySteps / monthlyGoal) * 100, 100)}%` },
                  ]}
                />
              </View>
            </View>
          </View>
        )}
        {viewMode === 'jours' && (
          <>
            <SwipeableStepsCircle
              steps={steps}
              goal={goal}
              history={history}
              isLoading={isLoading}
            />
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Cette semaine</Text>
              <StepsChart weekData={getWeekData()} goal={goal} />
            </View>
          </>
        )}

        {/* Icônes stats : streak, kcal, distance, temps, étages */}
        <StatsIconsRow
          streakDays={streak.days}
          calories={calories}
          steps={steps}
          floors={floors}
        />

        {/* Bulle objectifs avec récompenses Pulse */}
        <GoalsBubble
          steps={steps}
          weeklySteps={weeklySteps}
          monthlySteps={monthlySteps}
          goal={goal}
          weeklyGoal={weeklyGoal}
          monthlyGoal={monthlyGoal}
          onObtainPulse={(amount) => setFlyPulse({ active: true, amount })}
        />

        {/* Leaderboard - tous les utilisateurs (cliquable) */}
        <LeaderboardBubble
          mySteps={steps}
          myStreak={streak.days}
          onPress={onNavigateToLeaderboard}
        />

        {/* Message d'avertissement si streak en danger */}
        {streakInDanger && (
          <View style={styles.warningContainer}>
            <Text style={styles.warningText}>
              ⚠️ Il est tard ! Fais quelques pas pour sauvegarder ta streak
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bulle footer : choix Jours / Semaine / Mois avec indicateur animé */}
      <View style={[styles.footerBubble, { paddingBottom: Platform.OS === 'ios' ? 24 : 16 }]}>
        <View
          style={styles.footerSegments}
          onLayout={(e) => setSegmentsWidth(e.nativeEvent.layout.width)}
        >
          {segmentsWidth > 0 && (
            <Animated.View
              style={[
                styles.footerSegmentIndicator,
                {
                  width: (segmentsWidth - 8) / 3,
                  transform: [
                    {
                      translateX: slideAnim.interpolate({
                        inputRange: [0, 1, 2],
                        outputRange: [4, 4 + (segmentsWidth - 8) / 3, 4 + ((segmentsWidth - 8) / 3) * 2],
                      }),
                    },
                  ],
                },
              ]}
            />
          )}
          <Pressable
            style={styles.footerSegment}
            onPress={() => setViewMode('jours')}
          >
            <Text style={[styles.footerSegmentText, viewMode === 'jours' && styles.footerSegmentTextActive]}>
              Jours
            </Text>
          </Pressable>
          <Pressable
            style={styles.footerSegment}
            onPress={() => setViewMode('semaine')}
          >
            <Text style={[styles.footerSegmentText, viewMode === 'semaine' && styles.footerSegmentTextActive]}>
              Semaine
            </Text>
          </Pressable>
          <Pressable
            style={styles.footerSegment}
            onPress={() => setViewMode('mois')}
          >
            <Text style={[styles.footerSegmentText, viewMode === 'mois' && styles.footerSegmentTextActive]}>
              Mois
            </Text>
          </Pressable>
        </View>
      </View>

      <ShootingStarOverlay />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  accountBubble: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 20 : 50,
    left: 20,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 16,
    padding: 10,
  },
  pulseBubble: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 20 : 50,
    right: 20,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  pulseIcon: {
    color: '#00D4FF',
    fontSize: 12,
    marginRight: 6,
  },
  pulseValue: {
    color: '#00D4FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 4,
  },
  pulseLabel: {
    color: '#F0F2F5',
    fontSize: 13,
    opacity: 0.9,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 90,
    alignItems: 'center',
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
    width: '100%',
    maxWidth: 340,
  },
  sectionMonth: {
    marginBottom: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#F0F2F5',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    opacity: 0.9,
  },
  warningContainer: {
    marginTop: 30,
    padding: 15,
    backgroundColor: 'rgba(0, 212, 255, 0.12)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.4)',
    width: width - 40,
  },
  warningText: {
    color: '#00D4FF',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  footerBubble: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 8,
    backgroundColor: 'transparent',
  },
  footerSegments: {
    position: 'relative',
    flexDirection: 'row',
    borderRadius: 14,
    backgroundColor: '#0d1117',
    padding: 4,
  },
  footerSegmentIndicator: {
    position: 'absolute',
    left: 0,
    top: 4,
    bottom: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 212, 255, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.5)',
  },
  footerSegment: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerSegmentText: {
    color: '#F0F2F5',
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.8,
  },
  footerSegmentTextActive: {
    color: '#00D4FF',
    opacity: 1,
  },
  monthSummary: {
    width: '100%',
    backgroundColor: '#161C26',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.15)',
  },
  monthSteps: {
    color: '#00D4FF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  monthGoal: {
    color: '#F0F2F5',
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 12,
  },
  monthProgressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0d1117',
    overflow: 'hidden',
  },
  monthProgressFill: {
    height: '100%',
    backgroundColor: '#00D4FF',
    borderRadius: 4,
  },
});
