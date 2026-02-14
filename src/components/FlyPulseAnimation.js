/**
 * Animation : particules Pulse volent vers le compteur + compteur monte
 */
import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, StyleSheet, Animated, Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');
const PARTICLE_COUNT = 12;
const TARGET_X = width - 70;
const TARGET_Y = Platform.OS === 'web' ? 45 : 65;
const START_X = width / 2;
const START_Y = height / 2;

export default function FlyPulseAnimation({
  visible,
  amount,
  currentPulse,
  onComplete,
}) {
  const particles = useRef(
    Array.from({ length: PARTICLE_COUNT }, () => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      opacity: new Animated.Value(1),
      scale: new Animated.Value(1),
    }))
  ).current;
  const [displayPulse, setDisplayPulse] = useState(currentPulse - amount);
  const scaleBump = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible || !amount) return;

    const duration = 800;
    const fromValue = currentPulse - amount;

    setDisplayPulse(fromValue);
    scaleBump.setValue(1);
    particles.forEach((p) => {
      p.x.setValue(0);
      p.y.setValue(0);
      p.opacity.setValue(1);
      p.scale.setValue(1);
    });

    // Compteur : monte par paliers
    const steps = 16;
    const stepMs = duration / steps;
    let step = 0;
    const counterInterval = setInterval(() => {
      step++;
      const progress = step / steps;
      setDisplayPulse(Math.round(fromValue + (currentPulse - fromValue) * progress));
      if (step >= steps) clearInterval(counterInterval);
    }, stepMs);

    // Particules : volent vers le compteur
    const particleAnims = particles.map((p, i) => {
      const delay = i * 35;
      const durationParticle = duration - delay;
      return Animated.parallel([
        Animated.timing(p.x, {
          toValue: 1,
          duration: durationParticle,
          useNativeDriver: true,
        }),
        Animated.timing(p.y, {
          toValue: 1,
          duration: durationParticle,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(durationParticle * 0.55),
          Animated.timing(p.opacity, {
            toValue: 0,
            duration: durationParticle * 0.45,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(p.scale, {
          toValue: 0.4,
          duration: durationParticle,
          useNativeDriver: true,
        }),
      ]);
    });

    Animated.stagger(25, particleAnims).start();

    // Bump du compteur à mi-parcours
    setTimeout(() => {
      Animated.sequence([
        Animated.timing(scaleBump, {
          toValue: 1.25,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.spring(scaleBump, {
          toValue: 1,
          tension: 120,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start();
    }, duration * 0.6);

    const t = setTimeout(() => {
      clearInterval(counterInterval);
      onComplete();
    }, duration + 150);
    return () => {
      clearTimeout(t);
      clearInterval(counterInterval);
    };
  }, [visible, amount]);

  if (!visible) return null;

  return (
    <Modal transparent visible animationType="none">
      <View style={styles.container} pointerEvents="none">
        {particles.map((p, i) => {
          const translateX = p.x.interpolate({
            inputRange: [0, 1],
            outputRange: [0, TARGET_X - START_X],
          });
          const translateY = p.y.interpolate({
            inputRange: [0, 1],
            outputRange: [0, TARGET_Y - START_Y],
          });
          return (
            <Animated.Text
              key={i}
              style={[
                styles.particle,
                {
                  position: 'absolute',
                  left: START_X - 12,
                  top: START_Y - 12,
                  transform: [
                    { translateX },
                    { translateY },
                    { scale: p.scale },
                  ],
                  opacity: p.opacity,
                },
              ]}
            >
              ◆
            </Animated.Text>
          );
        })}

        {/* Overlay du compteur qui monte (positionné comme la bulle Pulse) */}
        <Animated.View
          style={[
            styles.counterOverlay,
            {
              top: TARGET_Y - 16,
              right: 20,
              transform: [{ scale: scaleBump }],
            },
          ]}
          pointerEvents="none"
        >
          <Text style={styles.counterIcon}>◆</Text>
          <Text style={styles.counterValue}>{displayPulse}</Text>
          <Text style={styles.counterLabel}>Pulse</Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  particle: {
    fontSize: 22,
    color: '#00D4FF',
    fontWeight: 'bold',
  },
  counterOverlay: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161C26',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  counterIcon: {
    color: '#00D4FF',
    fontSize: 12,
    marginRight: 6,
  },
  counterValue: {
    color: '#00D4FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 4,
  },
  counterLabel: {
    color: '#F0F2F5',
    fontSize: 13,
    opacity: 0.9,
  },
});
