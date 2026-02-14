/**
 * Modal affichant le profil complet d'un utilisateur du classement
 * Stats: total Pulse, streak max, records journalier/hebdo/mensuel
 */
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from 'react-native';
import { getProfile } from '../services/storage';
import { IconPerson } from './StatsIcons';

export default function UserProfileModal({
  visible,
  entry,
  mode,
  getScoreLabel,
  myScores,
  myStats,
  onClose,
}) {
  const [profile, setProfile] = useState({ pseudo: '', bio: '' });

  const isCurrentUser = entry?.isCurrentUser;
  const pseudo = isCurrentUser ? (profile.pseudo || 'Toi') : (entry?.name || '—');
  const bio = isCurrentUser ? profile.bio : null;

  const stats = isCurrentUser && myStats
    ? myStats
    : {
        totalPulse: entry?.totalPulse ?? entry?.pulse ?? 0,
        maxStreak: entry?.maxStreak ?? entry?.streak ?? 0,
        recordJournalier: entry?.recordJournalier ?? entry?.steps ?? 0,
        recordHebdomadaire: entry?.recordHebdomadaire ?? entry?.weeklySteps ?? 0,
        recordMensuel: entry?.recordMensuel ?? entry?.monthlySteps ?? 0,
      };

  useEffect(() => {
    if (visible && isCurrentUser) {
      getProfile().then(setProfile);
    } else if (!visible) {
      setProfile({ pseudo: '', bio: '' });
    }
  }, [visible, isCurrentUser]);

  if (!entry) return null;

  const statRows = [
    { label: 'Pulse total', value: stats.totalPulse, suffix: '' },
    { label: 'Streak max', value: stats.maxStreak, suffix: ' jours' },
    { label: 'Record journalier', value: stats.recordJournalier?.toLocaleString(), suffix: ' pas' },
    { label: 'Record hebdomadaire', value: stats.recordHebdomadaire?.toLocaleString(), suffix: ' pas' },
    { label: 'Record mensuel', value: stats.recordMensuel?.toLocaleString(), suffix: ' pas' },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.avatar}>
              <IconPerson size={48} />
            </View>
            <Text style={styles.pseudo}>{pseudo}</Text>
            {isCurrentUser && (
              <Text style={styles.badge}>C'est toi</Text>
            )}
            <Text style={styles.bio} numberOfLines={4}>
              {bio || (isCurrentUser ? 'Ajoute une bio dans ton compte' : 'Aucune bio')}
            </Text>

            <Text style={styles.statsTitle}>Statistiques</Text>
            <View style={styles.statsGrid}>
              {statRows.map((row, i) => (
                <View key={i} style={[styles.statRow, i === statRows.length - 1 && styles.statRowLast]}>
                  <Text style={styles.statLabel}>{row.label}</Text>
                  <Text style={styles.statValue}>
                    {row.value}{row.suffix}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Fermer</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#161C26',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 320,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },
  pseudo: {
    color: '#F0F2F5',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  badge: {
    color: '#00D4FF',
    fontSize: 11,
    marginBottom: 12,
    textAlign: 'center',
  },
  bio: {
    color: '#8B92A8',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  statsTitle: {
    color: '#8B92A8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
  },
  statsGrid: {
    backgroundColor: 'rgba(0, 212, 255, 0.06)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.12)',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 212, 255, 0.06)',
  },
  statRowLast: {
    borderBottomWidth: 0,
  },
  statLabel: {
    color: '#8B92A8',
    fontSize: 13,
  },
  statValue: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  closeBtn: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.4)',
    borderRadius: 10,
    alignSelf: 'center',
  },
  closeBtnText: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
  },
});
