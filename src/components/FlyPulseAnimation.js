/**
 * Animation : particules Pulse volent vers le compteur (dans l'interface iOS)
 * Les particules ciblent le compteur Pulse réel, pas un overlay
 */
import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, StyleSheet, Animated, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
const PARTICLE_COUNT = 12;
const START_X = width / 2;
const START_Y = height / 2;
const DEFAULT_TARGET_X = width - 70;
const DEFAULT_TARGET_Y = 65;

export default function FlyPulseAnimation({
  visible,
  amount,
  onComplete,
  targetRef,
}) {
  const targetPosRef = useRef({ x: DEFAULT_TARGET_X, y: DEFAULT_TARGET_Y });
  const [targetPos, setTargetPos] = useState({ x: DEFAULT_TARGET_X, y: DEFAULT_TARGET_Y });
  const particles = useRef(
    Array.from({ length: PARTICLE_COUNT }, () => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      opacity: new Animated.Value(1),
      scale: new Animated.Value(1),
    }))
  ).current;

  useEffect(() => {
    if (!visible || !amount) return;

    let timeoutId;

    const runAnimation = (targetX, targetY) => {
      const duration = 800;
      particles.forEach((p) => {
        p.x.setValue(0);
        p.y.setValue(0);
        p.opacity.setValue(1);
        p.scale.setValue(1);
      });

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
      timeoutId = setTimeout(onComplete, duration + 150);
    };

    if (targetRef?.current?.measureInWindow) {
      targetRef.current.measureInWindow((x, y, w, h) => {
        const targetX = x + w / 2;
        const targetY = y + h / 2;
        targetPosRef.current = { x: targetX, y: targetY };
        setTargetPos({ x: targetX, y: targetY });
        runAnimation(targetX, targetY);
      });
    } else {
      runAnimation(targetPosRef.current.x, targetPosRef.current.y);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [visible, amount]);

  if (!visible) return null;

  const { x: tx, y: ty } = targetPosRef.current;
  const deltaX = tx - START_X;
  const deltaY = ty - START_Y;

  return (
    <Modal transparent visible animationType="none">
      <View style={styles.container} pointerEvents="none">
        {particles.map((p, i) => {
          const translateX = p.x.interpolate({
            inputRange: [0, 1],
            outputRange: [0, deltaX],
          });
          const translateY = p.y.interpolate({
            inputRange: [0, 1],
            outputRange: [0, deltaY],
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
});
