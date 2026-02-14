/**
 * Page Aide & Support - style futuriste
 */
import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform, ScrollView } from 'react-native';
import StarryBackground from '../components/StarryBackground';
import ShootingStarOverlay from '../components/ShootingStarOverlay';

export default function HelpScreen({ onBack }) {
  return (
    <View style={styles.container}>
      <StarryBackground />
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn} hitSlop={12}>
          <Text style={styles.backText}>← Retour</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Aide & Support</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Comment fonctionne la streak ?</Text>
          <Text style={styles.cardDesc}>
            Atteins ton objectif de pas chaque jour pour maintenir ta streak. Chaque jour réussi ajoute 1 jour à ton compteur.
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Qu'est-ce que les Pulse ?</Text>
          <Text style={styles.cardDesc}>
            Tu gagnes des Pulse en atteignant tes objectifs : +10 journalier, +50 hebdomadaire, +100 mensuel. Utilise-les pour le classement !
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Nous contacter</Text>
          <Text style={styles.cardDesc}>Une question ? Un problème ? Écris-nous.</Text>
          <Pressable style={styles.cardBtn}>
            <Text style={styles.cardBtnText}>support@streak.app</Text>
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
