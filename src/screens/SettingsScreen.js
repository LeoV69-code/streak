/**
 * Page Paramètres - style futuriste
 */
import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform, ScrollView, Alert } from 'react-native';
import StarryBackground from '../components/StarryBackground';
import ShootingStarOverlay from '../components/ShootingStarOverlay';
import { clearOnboardingDone } from '../services/storage';
import { useStreak } from '../context/StreakContext';

export default function SettingsScreen({ onBack }) {
  const { goal, updateGoal } = useStreak();
  const handleResetGoal = () => updateGoal(5000);

  const handleRevoirOnboarding = async () => {
    await clearOnboardingDone();
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.reload();
    } else {
      Alert.alert('Onboarding réinitialisé', 'Ferme et rouvre l\'app pour revoir l\'écran de bienvenue.');
    }
  };
  return (
    <View style={styles.container}>
      <StarryBackground />
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn} hitSlop={12}>
          <Text style={styles.backText}>← Retour</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Paramètres</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Objectif journalier</Text>
          <Text style={styles.cardDesc}>Objectif actuel : {goal?.toLocaleString() ?? 5000} pas</Text>
          <Pressable style={styles.cardBtn} onPress={handleResetGoal}>
            <Text style={styles.cardBtnText}>Réinitialiser à 5 000 pas</Text>
          </Pressable>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notifications</Text>
          <Text style={styles.cardDesc}>Rappels pour maintenir ta streak (bientôt disponible)</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Données de santé</Text>
          <Text style={styles.cardDesc}>Autorisations Apple Health / Health Connect</Text>
          <Pressable style={styles.cardBtn}>
            <Text style={styles.cardBtnText}>Gérer les permissions</Text>
          </Pressable>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Revoir l'onboarding</Text>
          <Text style={styles.cardDesc}>Réaffiche l'écran de bienvenue comme à la première ouverture</Text>
          <Pressable style={styles.cardBtn} onPress={handleRevoirOnboarding}>
            <Text style={styles.cardBtnText}>Voir l'onboarding</Text>
          </Pressable>
        </View>
        <View style={styles.bottomSpacer} />
      </ScrollView>
      <ShootingStarOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'web' ? 8 : 40,
    paddingBottom: 12,
  },
  backBtn: { marginBottom: 4 },
  backText: { color: '#00D4FF', fontSize: 11, fontWeight: '600' },
  headerTitle: { color: '#F0F2F5', fontSize: 20, fontWeight: '700' },
  scroll: { flex: 1 },
  content: { padding: 20, paddingTop: 0 },
  card: {
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: {
    color: '#F0F2F5',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardDesc: {
    color: '#8B92A8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  cardBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.4)',
    borderRadius: 10,
  },
  cardBtnText: {
    color: '#00D4FF',
    fontSize: 13,
    fontWeight: '600',
  },
  bottomSpacer: { height: 40 },
});
