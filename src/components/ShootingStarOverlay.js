/**
 * Overlay d'étoiles filantes qui passent AU-DESSUS du contenu (zIndex élevé)
 * Une étoile toutes les 5 s, départ et direction aléatoires
 */
import React, { useEffect, useRef, useMemo, useState } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISTANCE = Math.sqrt(SCREEN_WIDTH ** 2 + SCREEN_HEIGHT ** 2) * 1.5;
const INTERVAL_MS = 5000;

function getRandomBetween(min, max) {
  return min + Math.random() * (max - min);
}

export default function ShootingStarOverlay() {
  const shootAnim = useRef(new Animated.Value(0)).current;
  const [shootKey, setShootKey] = useState(0);

  const { startX, startY, translateXEnd, translateYEnd, rotation } = useMemo(() => {
    const angle = getRandomBetween(0, Math.PI * 2);
    const startX = getRandomBetween(-80, SCREEN_WIDTH + 80);
    const startY = getRandomBetween(-80, SCREEN_HEIGHT + 80);
    const translateXEnd = DISTANCE * Math.cos(angle);
    const translateYEnd = DISTANCE * Math.sin(angle);
    const rotation = (angle * 180) / Math.PI;
    return { startX, startY, translateXEnd, translateYEnd, rotation };
  }, [shootKey]);

  useEffect(() => {
    const interval = setInterval(() => setShootKey((k) => k + 1), INTERVAL_MS);
    setShootKey(1); // Première étoile immédiatement
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (shootKey === 0) return;
    shootAnim.setValue(0);
    Animated.timing(shootAnim, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
    }).start();
  }, [shootKey]);

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View
        style={[
          styles.shootingStar,
          {
            left: startX,
            top: startY,
            transform: [
              { rotate: `${rotation}deg` },
              {
                translateX: shootAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, translateXEnd],
                }),
              },
              {
                translateY: shootAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, translateYEnd],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.shootingStarCore} />
        <View style={styles.shootingStarTrail} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  shootingStar: {
    position: 'absolute',
    width: 100,
    height: 4,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  shootingStarCore: {
    position: 'absolute',
    right: 0,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#00D4FF',
  },
  shootingStarTrail: {
    position: 'absolute',
    right: 4,
    width: 80,
    height: 2,
    backgroundColor: 'rgba(0, 212, 255, 0.6)',
    borderRadius: 1,
  },
});
