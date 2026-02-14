/**
 * Fond ciel étoilé avec étoiles fixes (les étoiles filantes passent au-dessus via ShootingStarOverlay)
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';

// Positions et tailles des étoiles (fixes, déterministes)
const STARS = [
  { x: 12, y: 8, size: 1, opacity: 0.9 },
  { x: 28, y: 15, size: 2, opacity: 0.6 },
  { x: 45, y: 22, size: 1, opacity: 0.8 },
  { x: 62, y: 10, size: 1.5, opacity: 0.7 },
  { x: 78, y: 18, size: 1, opacity: 0.5 },
  { x: 15, y: 35, size: 2, opacity: 0.4 },
  { x: 35, y: 42, size: 1, opacity: 0.9 },
  { x: 55, y: 38, size: 1.5, opacity: 0.6 },
  { x: 75, y: 45, size: 1, opacity: 0.7 },
  { x: 88, y: 32, size: 2, opacity: 0.5 },
  { x: 8, y: 55, size: 1, opacity: 0.8 },
  { x: 22, y: 62, size: 1.5, opacity: 0.5 },
  { x: 42, y: 58, size: 1, opacity: 0.9 },
  { x: 65, y: 65, size: 2, opacity: 0.6 },
  { x: 85, y: 55, size: 1, opacity: 0.7 },
  { x: 18, y: 78, size: 1.5, opacity: 0.4 },
  { x: 38, y: 85, size: 1, opacity: 0.8 },
  { x: 58, y: 80, size: 2, opacity: 0.5 },
  { x: 82, y: 88, size: 1, opacity: 0.6 },
  { x: 5, y: 25, size: 1, opacity: 0.5 },
  { x: 92, y: 50, size: 1.5, opacity: 0.7 },
  { x: 50, y: 15, size: 1, opacity: 0.9 },
  { x: 25, y: 90, size: 1, opacity: 0.6 },
  { x: 70, y: 12, size: 2, opacity: 0.4 },
];

export default function StarryBackground() {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* Étoiles fixes */}
      {STARS.map((s, i) => (
        <View
          key={i}
          style={[
            styles.star,
            {
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              borderRadius: s.size / 2,
              opacity: s.opacity,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#050810',
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
});
