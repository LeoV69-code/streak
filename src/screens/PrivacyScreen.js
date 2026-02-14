/**
 * Page Confidentialité - style futuriste
 */
import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform, ScrollView } from 'react-native';
import StarryBackground from '../components/StarryBackground';
import ShootingStarOverlay from '../components/ShootingStarOverlay';

export default function PrivacyScreen({ onBack }) {
  return (
    <View style={styles.container}>
      <StarryBackground />
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn} hitSlop={12}>
          <Text style={styles.backText}>← Retour</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Confidentialité</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Données collectées</Text>
          <Text style={styles.cardDesc}>
            Streak stocke localement tes pas, ta streak et ton profil (pseudo, bio). Ces données restent sur ton appareil sauf si tu participes au classement en ligne.
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Classement</Text>
          <Text style={styles.cardDesc}>
            Si tu es connecté au classement, ton pseudo, tes scores et ta bio sont visibles par les autres utilisateurs.
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Exporter / Supprimer</Text>
          <Text style={styles.cardDesc}>Tu peux supprimer l'app pour effacer toutes tes données locales.</Text>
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
  },
  bottomSpacer: { height: 40 },
});
