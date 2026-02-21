/**
 * Graphique en barres : un barre par jour de la semaine (Lun–Dim) avec pas réalisés
 */
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';

const { width: screenWidth } = Dimensions.get('window');
const containerWidth = Math.min(screenWidth - 48, 320);
const chartHeight = 160;
const barGap = 8;
const barCount = 7;
const totalGap = barGap * (barCount - 1);
const barWidth = (containerWidth - totalGap) / barCount;

export default function WeekBarChart({ weekData, goal = 5000 }) {
  const dataMax = Math.max(0, ...weekData.map((d) => d.steps), goal);
  const maxHeight = Math.max(dataMax * 1.1, goal, 1);

  return (
    <View style={styles.container}>
      <View style={styles.chartRow}>
        {weekData.map((day, i) => {
          const h = maxHeight > 0 ? (day.steps / maxHeight) * chartHeight : 0;
          const isToday = day.isToday;
          const reached = day.steps >= goal;
          return (
            <View key={i} style={styles.barWrapper}>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(h, 2),
                      backgroundColor: reached ? '#00D4FF' : 'rgba(0, 212, 255, 0.5)',
                      borderColor: isToday ? '#00D4FF' : 'transparent',
                      borderWidth: isToday ? 2 : 0,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, isToday && styles.barLabelToday]} numberOfLines={1}>
                {day.label}
              </Text>
              <Text style={[styles.stepsLabel, isToday && styles.stepsLabelToday]} numberOfLines={1}>
                {day.steps.toLocaleString()}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.goalLegend}>{goal.toLocaleString()} pas / jour</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: containerWidth,
    marginBottom: 24,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: chartHeight + 52,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: barGap / 2,
    maxWidth: barWidth + barGap,
  },
  barContainer: {
    width: barWidth,
    height: chartHeight,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    minHeight: 2,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  barLabel: {
    marginTop: 6,
    color: '#F0F2F5',
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.9,
  },
  barLabelToday: {
    color: '#00D4FF',
  },
  stepsLabel: {
    marginTop: 2,
    color: '#F0F2F5',
    fontSize: 10,
    opacity: 0.75,
  },
  stepsLabelToday: {
    color: '#00D4FF',
    opacity: 1,
    fontWeight: '600',
  },
  goalLegend: {
    marginTop: 8,
    textAlign: 'center',
    color: 'rgba(0, 212, 255, 0.8)',
    fontSize: 12,
  },
});
