/**
 * Ligne de petites icônes : streak, kcal, distance, temps, étages
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { IconFlame, IconLightning, IconPin, IconTimer, IconLadder } from './StatsIcons';

// Estimations basées sur les pas
const getDistanceKm = (steps) => ((steps * 0.00076)).toFixed(2); // ~0.76m par pas
const getWalkingMinutes = (steps) => Math.round(steps / 100); // ~100 pas/min

export default function StatsIconsRow({
  streakDays,
  calories,
  steps,
  floors = 0,
}) {
  const distanceKm = getDistanceKm(steps);
  const walkingMin = getWalkingMinutes(steps);

  const statItems = [
    {
      icon: '🔥',
      value: streakDays.toString(),
      label: 'Streak',
      labelColor: '#FF6B35',
      bubbleStyle: styles.bubbleStreak,
    },
    {
      Icon: IconLightning,
      icon: null,
      value: calories.toLocaleString(),
      label: 'kcal',
      labelColor: '#F0F2F5',
    },
    {
      Icon: IconPin,
      icon: null,
      value: `${distanceKm}`,
      label: 'km',
      labelColor: '#F0F2F5',
    },
    {
      Icon: IconTimer,
      icon: null,
      value: `${walkingMin}`,
      label: 'min',
      labelColor: '#F0F2F5',
    },
    {
      Icon: IconLadder,
      icon: null,
      value: floors.toString(),
      label: 'étages',
      labelColor: '#F0F2F5',
    },
  ];

  return (
    <View style={styles.container}>
      {statItems.map((item, index) => (
        <View key={index} style={[styles.bubble, item.bubbleStyle]}>
          <View style={styles.iconWrap}>
            {item.icon ? (
              <Text style={styles.emojiIcon}>{item.icon}</Text>
            ) : (
              <item.Icon />
            )}
          </View>
          <Text style={[styles.value, item.bubbleStyle && styles.valueStreak]}>{item.value}</Text>
          <Text style={[styles.label, { color: item.labelColor }]}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'space-between',
    marginBottom: 20,
    width: '100%',
    maxWidth: 340,
  },
  bubble: {
    marginHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.5)',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 8,
    minWidth: 42,
  },
  bubbleStreak: {
    backgroundColor: 'rgba(255, 107, 53, 0.15)',
    borderColor: 'rgba(255, 107, 53, 0.5)',
  },
  valueStreak: {
    color: '#FF6B35',
  },
  emojiIcon: {
    fontSize: 14,
  },
  iconWrap: {
    marginBottom: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    color: '#F0F2F5',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 1,
  },
  label: {
    fontSize: 9,
    fontWeight: '600',
    opacity: 0.9,
  },
});
