/**
 * Bulle d'objectifs journalier, hebdomadaire, mensuel avec récompenses Pulse
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

const PULSE_REWARDS = {
  daily: 10,
  weekly: 50,
  monthly: 100,
};

export default function GoalsBubble({
  steps,
  weeklySteps,
  monthlySteps,
  goal,
  weeklyGoal,
  monthlyGoal,
  onObtainPulse,
}) {
  const dailyReached = steps >= goal;
  const weeklyReached = weeklySteps >= weeklyGoal;
  const monthlyReached = monthlySteps >= monthlyGoal;

  const dailyPct = Math.min((steps / goal) * 100, 100);
  const weeklyPct = Math.min((weeklySteps / weeklyGoal) * 100, 100);
  const monthlyPct = Math.min((monthlySteps / monthlyGoal) * 100, 100);

  const [obtained, setObtained] = useState({ daily: false, weekly: false, monthly: false });

  const GoalRow = ({ label, current, target, pct, reached, reward, type, onObtain }) => {
    const isObtained = obtained[type];
    return (
    <View style={styles.row}>
      <View style={styles.rowHeader}>
        <Text style={styles.label}>{label}</Text>
        {reached && !isObtained && onObtain && (
          <Pressable
            style={styles.obtainBtn}
            onPress={() => {
              setObtained((o) => ({ ...o, [type]: true }));
              onObtain(reward);
            }}
          >
            <Text style={styles.obtainBtnText}>Obtenir</Text>
          </Pressable>
        )}
        {(!reached || isObtained || !onObtain) && (
          <Text style={[styles.reward, reached && styles.rewardEarned]}>
            {reached ? '✓' : '+'}{reward} Pulse
          </Text>
        )}
      </View>
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${pct}%`,
              backgroundColor: reached ? '#00D4FF' : '#00D4FF80',
            },
          ]}
        />
      </View>
      <Text style={styles.steps}>
        {current.toLocaleString()} / {target.toLocaleString()} pas
      </Text>
    </View>
  );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Objectifs</Text>

      <GoalRow
        label="Journalier"
        current={steps}
        target={goal}
        pct={dailyPct}
        reached={dailyReached}
        reward={PULSE_REWARDS.daily}
        type="daily"
        onObtain={onObtainPulse}
      />
      <GoalRow
        label="Hebdomadaire"
        current={weeklySteps}
        target={weeklyGoal}
        pct={weeklyPct}
        reached={weeklyReached}
        reward={PULSE_REWARDS.weekly}
        type="weekly"
        onObtain={onObtainPulse}
      />
      <GoalRow
        label="Mensuel"
        current={monthlySteps}
        target={monthlyGoal}
        pct={monthlyPct}
        reached={monthlyReached}
        reward={PULSE_REWARDS.monthly}
        type="monthly"
        onObtain={onObtainPulse}
      />
    </View>
  );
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
  title: {
    marginBottom: 16,
    color: '#F0F2F5',
    fontSize: 16,
    fontWeight: '700',
  },
  row: {
    marginBottom: 12,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    color: '#F0F2F5',
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.95,
  },
  reward: {
    color: '#F0F2F5',
    fontSize: 11,
    opacity: 0.6,
    fontWeight: '600',
  },
  rewardEarned: {
    color: '#00D4FF',
    opacity: 1,
  },
  obtainBtn: {
    backgroundColor: '#00D4FF',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  obtainBtnText: {
    color: '#050810',
    fontSize: 12,
    fontWeight: '700',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#0A0C10',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  steps: {
    color: '#F0F2F5',
    fontSize: 11,
    opacity: 0.7,
    marginTop: 4,
  },
});
