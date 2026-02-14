/**
 * Pop-up animé quand un objectif est atteint (journalier, hebdomadaire, mensuel)
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';

const CONFIGS = {
  daily: {
    emoji: '🔥',
    title: 'Objectif journalier atteint !',
    pulse: '+10 Pulse',
    amount: 10,
  },
  weekly: {
    emoji: '📅',
    title: 'Objectif hebdomadaire atteint !',
    pulse: '+50 Pulse',
    amount: 50,
  },
  monthly: {
    emoji: '🏆',
    title: 'Objectif mensuel atteint !',
    pulse: '+100 Pulse',
    amount: 100,
  },
};

const { width } = Dimensions.get('window');

export default function ObjectiveReachedPopUp({ type, visible, onDismiss, onPulseCollect }) {
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const config = CONFIGS[type] || CONFIGS.daily;

  useEffect(() => {
    if (!visible) return;

    scaleAnim.setValue(0.5);
    opacityAnim.setValue(0);

    // Entrée : scale élastique + fade
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-dismiss après 3.5s
    const dismissTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.9,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => onDismiss());
    }, 3500);

    return () => clearTimeout(dismissTimer);
  }, [visible, type]);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.8,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  };

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleDismiss}
      >
        <Animated.View
            style={[
              styles.popUp,
              {
                opacity: opacityAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          onStartShouldSetResponder={() => true}
        >
          <TouchableOpacity onPress={handleDismiss} activeOpacity={0.9}>
            <View style={styles.content}>
              <Text style={styles.emoji}>{config.emoji}</Text>
              <Text style={styles.title}>{config.title}</Text>
              <TouchableOpacity
                style={styles.pulseBadge}
                onPress={(e) => {
                  e.stopPropagation();
                  if (onPulseCollect) onPulseCollect(config.amount);
                  else handleDismiss();
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.pulseText}>{config.pulse}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  popUp: {
    width: width - 48,
    maxWidth: 320,
  },
  content: {
    backgroundColor: '#161C26',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00D4FF',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  emoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  title: {
    color: '#F0F2F5',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  pulseBadge: {
    backgroundColor: '#00D4FF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  pulseText: {
    color: '#0A0C10',
    fontSize: 18,
    fontWeight: '800',
  },
});
