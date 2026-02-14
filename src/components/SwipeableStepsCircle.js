/**
 * Cercle de pas avec swipe gauche/droite pour naviguer entre les jours
 */
import React, { useState, useRef } from 'react';
import { View, Text, PanResponder, Animated, StyleSheet } from 'react-native';
import StepsProgress from './StepsProgress';

const mockValues = [1200, 4500, 2800, 5200, 3100, 4100];

export default function SwipeableStepsCircle({
  steps,
  goal,
  history,
  isLoading,
}) {
  const [viewedDateOffset, setViewedDateOffset] = useState(0); // 0 = aujourd'hui
  const slideAnim = useRef(new Animated.Value(0)).current;

  const today = new Date();
  const viewedDate = new Date(today);
  viewedDate.setDate(viewedDate.getDate() + viewedDateOffset);
  const viewedDateStr = viewedDate.toDateString();
  const todayStr = today.toDateString();
  const isViewingToday = viewedDateOffset === 0;

  const getStepsForDate = (date) => {
    const dateStr = date.toDateString();
    if (dateStr === todayStr) return steps;
    return history?.[dateStr] ?? getMockStepsForOffset(viewedDateOffset);
  };

  const getMockStepsForOffset = (offset) => {
    const idx = Math.abs(offset) - 1;
    return mockValues[idx] ?? 0;
  };

  const viewedSteps = getStepsForDate(viewedDate);
  const progress = Math.min((viewedSteps / goal) * 100, 100);
  const isGoalReached = viewedSteps >= goal;

  const SWIPE_THRESHOLD = 50;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 20;
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dx } = gestureState;
        if (dx > SWIPE_THRESHOLD) {
          setViewedDateOffset((prev) => Math.min(prev + 1, 0));
          slideAnim.setValue(-1);
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start();
        } else if (dx < -SWIPE_THRESHOLD) {
          setViewedDateOffset((prev) => prev - 1);
          slideAnim.setValue(1);
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const translateX = slideAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-30, 0, 30],
  });

  const formatDateLabel = (date) => {
    const options = { weekday: 'short', day: 'numeric', month: 'short' };
    return date.toLocaleDateString('fr-FR', options);
  };

  return (
    <View style={styles.wrapper}>
      {!isViewingToday && (
        <View style={styles.dateLabel}>
          <Text style={styles.dateText}>{formatDateLabel(viewedDate)}</Text>
        </View>
      )}
      <Animated.View
        style={[styles.swipeArea, { transform: [{ translateX }] }]}
        {...panResponder.panHandlers}
      >
        <StepsProgress
          steps={viewedSteps}
          goal={goal}
          progress={progress}
          isGoalReached={isGoalReached}
          isLoading={isLoading && isViewingToday}
          dateLabel={!isViewingToday ? formatDateLabel(viewedDate) : null}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  dateLabel: {
    marginBottom: 8,
  },
  dateText: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
  },
  swipeArea: {
    alignItems: 'center',
  },
});
