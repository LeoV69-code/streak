/**
 * Modal affichant le profil d'un utilisateur du classement
 * Statistiques + Records en swipe (comme la page Compte)
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  Dimensions,
} from 'react-native';
import { getProfile } from '../services/storage';
import { IconPerson } from './StatsIcons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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
  const [statsPageIndex, setStatsPageIndex] = useState(0);
  const [statsViewWidth, setStatsViewWidth] = useState(SCREEN_WIDTH);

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

  const liveStats = isCurrentUser && myScores
    ? {
        streak: myScores.streak ?? 0,
        pulse: myScores.pulse ?? 0,
        pas: myScores.journalier ?? 0,
        semaine: myScores.hebdomadaire ?? 0,
        mois: myScores.mensuel ?? 0,
      }
    : {
        streak: entry?.streak ?? 0,
        pulse: entry?.pulse ?? 0,
        pas: entry?.steps ?? 0,
        semaine: entry?.weeklySteps ?? 0,
        mois: entry?.monthlySteps ?? 0,
      };

  useEffect(() => {
    if (visible && isCurrentUser) {
      getProfile().then(setProfile);
    } else if (!visible) {
      setProfile({ pseudo: '', bio: '' });
      setStatsPageIndex(0);
    }
  }, [visible, isCurrentUser]);

  if (!entry) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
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

            {/* Statistiques + Records (swipe comme page Compte) */}
            <View
              style={styles.statsScrollWrapper}
              onLayout={(e) => setStatsViewWidth(e.nativeEvent.layout.width)}
            >
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                style={styles.statsScroll}
                onScroll={(e) => {
                  if (statsViewWidth <= 0) return;
                  const x = e.nativeEvent.contentOffset.x;
                  const index = Math.min(1, Math.max(0, Math.round(x / statsViewWidth)));
                  setStatsPageIndex((prev) => (index !== prev ? index : prev));
                }}
                onMomentumScrollEnd={(e) => {
                  const index = Math.round(e.nativeEvent.contentOffset.x / Math.max(statsViewWidth, 1));
                  setStatsPageIndex(Math.min(1, Math.max(0, index)));
                }}
                scrollEventThrottle={16}
              >
                <View style={[styles.statsPage, { width: statsViewWidth }]}>
                  <Text style={styles.statsPanelTitle}>Statistiques</Text>
                  <View style={styles.statsGrid}>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>{liveStats.streak}</Text>
                      <Text style={styles.statBoxLabel}>Streak (jours)</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>{liveStats.pulse}</Text>
                      <Text style={styles.statBoxLabel}>Pulse</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>
                        {Number(liveStats.pas).toLocaleString()}
                      </Text>
                      <Text style={styles.statBoxLabel}>Pas aujourd'hui</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>
                        {Number(liveStats.semaine).toLocaleString()}
                      </Text>
                      <Text style={styles.statBoxLabel}>Cette semaine</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>
                        {Number(liveStats.mois).toLocaleString()}
                      </Text>
                      <Text style={styles.statBoxLabel}>Ce mois</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue}>—</Text>
                      <Text style={styles.statBoxLabel}>kcal</Text>
                    </View>
                  </View>
                </View>
                <View style={[styles.statsPage, { width: statsViewWidth }]}>
                  <Text style={styles.statsPanelTitle}>Records</Text>
                  <View style={styles.statsGrid}>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>{stats.maxStreak}</Text>
                      <Text style={styles.statBoxLabel}>Meilleure streak</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>{stats.totalPulse}</Text>
                      <Text style={styles.statBoxLabel}>Pulse (total)</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>
                        {Number(stats.recordJournalier).toLocaleString()}
                      </Text>
                      <Text style={styles.statBoxLabel}>Record pas / jour</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>
                        {Number(stats.recordHebdomadaire).toLocaleString()}
                      </Text>
                      <Text style={styles.statBoxLabel}>Record semaine</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue} numberOfLines={1}>
                        {Number(stats.recordMensuel).toLocaleString()}
                      </Text>
                      <Text style={styles.statBoxLabel}>Record mois</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statBoxValue}>—</Text>
                      <Text style={styles.statBoxLabel}>kcal (record)</Text>
                    </View>
                  </View>
                </View>
              </ScrollView>
            </View>
            <View style={styles.statsDots}>
              <View style={[styles.statsDot, statsPageIndex === 0 && styles.statsDotActive]} />
              <View style={[styles.statsDot, statsPageIndex === 1 && styles.statsDotActive]} />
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
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  scroll: {
    maxHeight: 420,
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
    marginBottom: 16,
  },
  statsScrollWrapper: {
    width: '100%',
    overflow: 'hidden',
  },
  statsScroll: {
    width: '100%',
  },
  statsPage: {
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  statsPanelTitle: {
    color: '#00D4FF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    gap: 8,
    backgroundColor: 'rgba(0, 212, 255, 0.06)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.12)',
    width: '100%',
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    minHeight: 52,
    backgroundColor: 'rgba(0, 212, 255, 0.06)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.12)',
  },
  statBoxValue: {
    color: '#00D4FF',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statBoxLabel: {
    color: '#8B92A8',
    fontSize: 10,
  },
  statsDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    marginTop: 10,
    marginBottom: 8,
  },
  statsDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(240, 242, 245, 0.35)',
  },
  statsDotActive: {
    backgroundColor: '#00D4FF',
  },
  closeBtn: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.4)',
    borderRadius: 10,
    alignSelf: 'center',
    marginTop: 8,
  },
  closeBtnText: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
  },
});
