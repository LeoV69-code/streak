/**
 * Composant d'affichage de la progression des pas
 * Affiche un cercle de progression avec le nombre de pas
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function StepsProgress({
  steps,
  goal,
  progress,
  isGoalReached,
  isLoading,
  dateLabel,
}) {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const SIZE = 240;
  const radius = 96;
  const circumference = 2 * Math.PI * radius;
  const center = SIZE / 2;

  // Animation de la progression
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const checkScaleAnim = useRef(new Animated.Value(0)).current;
  const fadeOutAnim = useRef(new Animated.Value(1)).current;
  const fadeInAnim = useRef(new Animated.Value(1)).current;
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  // Animation de succès dans le cercle - dure 3 secondes, fondu de sortie, puis compteur
  useEffect(() => {
    if (isGoalReached) {
      setShowSuccessAnimation(true);
      fadeOutAnim.setValue(1);
      fadeInAnim.setValue(0);
      const timer = setTimeout(() => {
        Animated.timing(fadeOutAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }).start(() => {
          setShowSuccessAnimation(false);
          fadeInAnim.setValue(0);
          Animated.timing(fadeInAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }).start();
        });
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setShowSuccessAnimation(false);
      fadeInAnim.setValue(1);
    }
  }, [isGoalReached]);

  useEffect(() => {
    if (showSuccessAnimation) {
      const scaleSeq = Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.08,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]);
      scaleSeq.start();
      Animated.spring(checkScaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 6,
        useNativeDriver: true,
      }).start();
      const pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      );
      pulseLoop.start();
      return () => {
        pulseLoop.stop();
        checkScaleAnim.setValue(0);
        pulseAnim.setValue(0);
      };
    } else {
      checkScaleAnim.setValue(0);
      pulseAnim.setValue(0);
    }
  }, [showSuccessAnimation]);

  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0],
  });

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  const animatedStrokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  const progressColor = isGoalReached ? '#00D4FF' : '#00D4FF';
  const remainingSteps = Math.max(0, goal - steps);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.circleContainer,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Svg width={SIZE} height={SIZE} style={styles.svg}>
          {/* Cercle de fond */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#161C26"
            strokeWidth={14}
            fill="transparent"
          />
          {/* Cercle de progression */}
          <AnimatedCircle
            cx={center}
            cy={center}
            r={radius}
            stroke={progressColor}
            strokeWidth={14}
            fill="transparent"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={animatedStrokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${center} ${center})`}
          />
        </Svg>
        <View style={styles.textContainer}>
          {showSuccessAnimation ? (
            <Animated.View style={[styles.successContent, { opacity: fadeOutAnim }]}>
              <Animated.View
                style={[
                  styles.pulseRing,
                  {
                    opacity: pulseOpacity,
                    transform: [{ scale: pulseScale }],
                  },
                ]}
              />
              <Animated.Text
                style={[
                  styles.successCheck,
                  {
                    transform: [{ scale: checkScaleAnim }],
                  },
                ]}
              >
                ✓
              </Animated.Text>
              <Text style={styles.successLabel}>Objectif atteint !</Text>
            </Animated.View>
          ) : (
            <Animated.View style={[styles.counterContent, { opacity: fadeInAnim }]}>
              <Text style={styles.todayLabel}>{dateLabel || 'Aujourd\'hui'}</Text>
              <Text style={styles.stepsNumber}>{steps.toLocaleString()}</Text>
              <Text style={styles.goalText}>/ {goal.toLocaleString()} pas</Text>
            </Animated.View>
          )}
        </View>
      </Animated.View>

      {!isGoalReached && !isLoading && (
        <View style={styles.remainingContainer}>
          <Text style={styles.remainingText}>
            {remainingSteps.toLocaleString()} pas restants
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 30,
  },
  circleContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  textContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 240,
    height: 240,
  },
  successContent: {
    position: 'absolute',
    width: 240,
    height: 240,
    left: 0,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayLabel: {
    color: '#00D4FF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },
  stepsNumber: {
    color: '#F0F2F5',
    fontSize: 44,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  goalText: {
    color: '#F0F2F5',
    fontSize: 16,
    opacity: 0.7,
    fontWeight: '500',
  },
  remainingContainer: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.15)',
    borderRadius: 20,
  },
  remainingText: {
    color: '#F0F2F5',
    fontSize: 14,
    fontWeight: '600',
  },
  pulseRing: {
    position: 'absolute',
    width: 212,
    height: 212,
    borderRadius: 106,
    borderWidth: 3,
    borderColor: '#00D4FF',
    backgroundColor: 'transparent',
    left: 14,
    top: 14,
  },
  successCheck: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#00D4FF',
    marginBottom: 4,
  },
  successLabel: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '700',
  },
});
