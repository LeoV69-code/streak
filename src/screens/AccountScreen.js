/**
 * Écran Compte - profil public, statistiques et paramètres
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import { useStreak } from '../context/StreakContext';
import { useHealth } from '../context/HealthContext';
import { getProfile, saveProfile } from '../services/storage';
import StarryBackground from '../components/StarryBackground';
import ShootingStarOverlay from '../components/ShootingStarOverlay';
import { IconPerson } from '../components/StatsIcons';

export default function AccountScreen({ onBack, onNavigateToSettings, onNavigateToHelp, onNavigateToPrivacy }) {
  const { streak, pulse, history } = useStreak();
  const { steps, calories, floors } = useHealth();
  const [profile, setProfile] = useState({ pseudo: '', bio: '' });
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editPseudo, setEditPseudo] = useState('');
  const [editBio, setEditBio] = useState('');

  useEffect(() => {
    getProfile().then(setProfile);
  }, []);

  const openEditProfile = () => {
    setEditPseudo(profile.pseudo);
    setEditBio(profile.bio);
    setShowEditProfile(true);
  };

  const saveProfileEdit = async () => {
    const p = { pseudo: editPseudo.trim(), bio: editBio.trim() };
    setProfile(p);
    await saveProfile(p);
    setShowEditProfile(false);
  };

  const getWeeklySteps = () => {
    const today = new Date();
    const todayStr = today.toDateString();
    const dayOfWeek = (today.getDay() + 6) % 7;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    let total = 0;
    for (let i = 0; i <= dayOfWeek; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const ds = d.toDateString();
      total += ds === todayStr ? steps : (history?.[ds] ?? 0);
    }
    return total;
  };

  const getMonthlySteps = () => {
    const today = new Date();
    const todayStr = today.toDateString();
    const m = today.getMonth();
    const y = today.getFullYear();
    let total = 0;
    Object.entries(history || {}).forEach(([dateStr, daySteps]) => {
      const d = new Date(dateStr);
      if (d.getMonth() === m && d.getFullYear() === y) total += daySteps;
    });
    if (!history?.[todayStr]) total += steps;
    return total;
  };

  return (
    <View style={styles.container}>
      <StarryBackground />
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn} hitSlop={12}>
          <Text style={styles.backText}>← Retour</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Mon compte</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profil public - visible par tous */}
        <View style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <IconPerson size={40} />
          </View>
          <Text style={styles.profilePseudo}>
            {profile.pseudo || 'Mon pseudo'}
          </Text>
          <Text style={styles.profileBio} numberOfLines={3}>
            {profile.bio || 'Ajoute une bio pour te présenter…'}
          </Text>
          <Pressable style={styles.profileEditBtn} onPress={openEditProfile}>
            <Text style={styles.profileEditBtnText}>Modifier le profil</Text>
          </Pressable>
        </View>

        {/* Statistiques */}
        <Text style={styles.sectionTitle}>Statistiques</Text>
        <View style={styles.section}>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {streak?.days ?? 0}
              </Text>
              <Text style={styles.statLabel}>Streak (jours)</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {pulse}
              </Text>
              <Text style={styles.statLabel}>Pulse</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {steps?.toLocaleString() ?? 0}
              </Text>
              <Text style={styles.statLabel}>Pas aujourd'hui</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {getWeeklySteps().toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Cette semaine</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {getMonthlySteps().toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Ce mois</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {calories ?? 0}
              </Text>
              <Text style={styles.statLabel}>kcal</Text>
            </View>
          </View>
        </View>

        {/* Autres */}
        <Text style={styles.sectionTitle}>Autres</Text>
        <View style={styles.section}>
          <Pressable style={styles.menuItem} onPress={onNavigateToSettings}>
            <Text style={styles.menuItemText}>Paramètres</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </Pressable>
          <Pressable style={styles.menuItem} onPress={onNavigateToHelp}>
            <Text style={styles.menuItemText}>Aide & Support</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </Pressable>
          <Pressable style={styles.menuItem} onPress={onNavigateToPrivacy}>
            <Text style={styles.menuItemText}>Confidentialité</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </Pressable>
        </View>

        {/* Annuler abonnement - en bas, petit, rouge */}
        <Pressable style={styles.cancelSubscription}>
          <Text style={styles.cancelSubscriptionText}>Annuler mon abonnement</Text>
        </Pressable>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Modal modification profil */}
      <Modal visible={showEditProfile} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setShowEditProfile(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Modifier le profil</Text>
            <Text style={styles.modalHint}>Visible par tous</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Pseudo"
              placeholderTextColor="#8B92A8"
              value={editPseudo}
              onChangeText={setEditPseudo}
              maxLength={30}
            />
            <TextInput
              style={[styles.modalInput, styles.modalInputBio]}
              placeholder="Bio (optionnel)"
              placeholderTextColor="#8B92A8"
              value={editBio}
              onChangeText={setEditBio}
              multiline
              numberOfLines={3}
              maxLength={150}
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setShowEditProfile(false)}>
                <Text style={styles.modalCancelText}>Annuler</Text>
              </Pressable>
              <Pressable style={styles.modalSave} onPress={saveProfileEdit}>
                <Text style={styles.modalSaveText}>Enregistrer</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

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
  profileCard: {
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },
  profilePseudo: {
    color: '#F0F2F5',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  profileBio: {
    color: '#8B92A8',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 16,
  },
  profileEditBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.4)',
    borderRadius: 10,
  },
  profileEditBtnText: {
    color: '#00D4FF',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#8B92A8',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  section: {
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 212, 255, 0.08)',
  },
  rowLabel: { color: '#8B92A8', fontSize: 14 },
  rowValue: { color: '#F0F2F5', fontSize: 14, fontWeight: '500' },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuItemText: { color: '#F0F2F5', fontSize: 15, fontWeight: '500' },
  menuItemArrow: { color: '#8B92A8', fontSize: 18, fontWeight: '300' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 10,
  },
  statBox: {
    flex: 1,
    minWidth: '48%',
    minHeight: 60,
    backgroundColor: 'rgba(0, 212, 255, 0.06)',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.12)',
  },
  statValue: {
    color: '#00D4FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: '#8B92A8',
    fontSize: 11,
  },
  bottomSpacer: { height: 40 },
  cancelSubscription: {
    marginTop: 24,
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelSubscriptionText: {
    color: '#E53935',
    fontSize: 12,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#161C26',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  modalTitle: {
    color: '#F0F2F5',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  modalHint: {
    color: '#8B92A8',
    fontSize: 12,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: 'rgba(0, 212, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 10,
    padding: 12,
    color: '#F0F2F5',
    fontSize: 15,
    marginBottom: 12,
  },
  modalInputBio: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  modalCancel: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  modalCancelText: {
    color: '#8B92A8',
    fontSize: 15,
  },
  modalSave: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 10,
  },
  modalSaveText: {
    color: '#00D4FF',
    fontSize: 15,
    fontWeight: '600',
  },
});
