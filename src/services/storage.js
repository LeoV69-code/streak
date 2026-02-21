/**
 * Service de stockage local pour la streak
 * Utilise AsyncStorage pour persister les données localement
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  ONBOARDING_DONE: '@streak:onboardingDone',
  ACCOUNT: '@streak:account',
  FLOORS_DATA: '@streak:floorsData',
  STREAK: '@streak:current',
  MAX_STREAK: '@streak:maxStreak',
  LAST_UPDATE: '@streak:lastUpdate',
  GOAL: '@streak:goal',
  MONTHLY_GOAL: '@streak:monthlyGoal',
  HISTORY: '@streak:history',
  PULSE: '@streak:pulse',
  PULSE_AWARDED: '@streak:pulseAwarded',
  PROFILE: '@streak:profile',
};

/**
 * Récupère le compte (email) créé au paywall
 * { email, createdAt }
 */
export const getAccount = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.ACCOUNT);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Erreur récupération account:', error);
    return null;
  }
};

/**
 * Sauvegarde le compte créé au paywall
 */
export const saveAccount = async (data) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(data));
  } catch (error) {
    console.error('Erreur sauvegarde account:', error);
  }
};

/**
 * Récupère les données étages (dénivelé GPS)
 * { lastAltitude, floorsToday, date }
 */
export const getFloorsData = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.FLOORS_DATA);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Erreur récupération floorsData:', error);
    return null;
  }
};

/**
 * Sauvegarde les données étages
 */
export const saveFloorsData = async (data) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.FLOORS_DATA, JSON.stringify(data));
  } catch (error) {
    console.error('Erreur sauvegarde floorsData:', error);
  }
};

/**
 * Vérifie si l'onboarding a été complété
 */
export const getOnboardingDone = async () => {
  try {
    const v = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE);
    return v === 'true';
  } catch (error) {
    return false;
  }
};

/**
 * Marque l'onboarding comme complété
 */
export const setOnboardingDone = async () => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
  } catch (error) {
    console.error('Erreur sauvegarde onboarding:', error);
  }
};

/**
 * Réinitialise l'onboarding (pour revoir l'écran de bienvenue)
 */
export const clearOnboardingDone = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDING_DONE);
  } catch (error) {
    console.error('Erreur reset onboarding:', error);
  }
};

/**
 * Récupère la streak actuelle depuis le stockage local
 */
export const getStreak = async () => {
  try {
    const streakData = await AsyncStorage.getItem(STORAGE_KEYS.STREAK);
    return streakData ? JSON.parse(streakData) : { days: 0, lastDate: null };
  } catch (error) {
    console.error('Erreur lors de la récupération de la streak:', error);
    return { days: 0, lastDate: null };
  }
};

/**
 * Sauvegarde la streak dans le stockage local
 */
export const saveStreak = async (streakData) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(streakData));
  } catch (error) {
    console.error('Erreur lors de la sauvegarde de la streak:', error);
  }
};

/**
 * Récupère la streak max (record)
 */
export const getMaxStreak = async () => {
  try {
    const v = await AsyncStorage.getItem(STORAGE_KEYS.MAX_STREAK);
    return v ? parseInt(v, 10) : 0;
  } catch (error) {
    console.error('Erreur récupération maxStreak:', error);
    return 0;
  }
};

/**
 * Sauvegarde la streak max
 */
export const saveMaxStreak = async (days) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.MAX_STREAK, days.toString());
  } catch (error) {
    console.error('Erreur sauvegarde maxStreak:', error);
  }
};

/**
 * Récupère la date de dernière mise à jour
 */
export const getLastUpdate = async () => {
  try {
    const lastUpdate = await AsyncStorage.getItem(STORAGE_KEYS.LAST_UPDATE);
    return lastUpdate ? new Date(lastUpdate) : null;
  } catch (error) {
    console.error('Erreur lors de la récupération de la dernière mise à jour:', error);
    return null;
  }
};

/**
 * Sauvegarde la date de dernière mise à jour
 */
export const saveLastUpdate = async (date) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.LAST_UPDATE, date.toISOString());
  } catch (error) {
    console.error('Erreur lors de la sauvegarde de la dernière mise à jour:', error);
  }
};

/**
 * Récupère l'objectif de pas quotidien
 */
const DEFAULT_GOAL = 5000;

export const getGoal = async () => {
  try {
    const goal = await AsyncStorage.getItem(STORAGE_KEYS.GOAL);
    const parsed = goal ? parseInt(goal, 10) : DEFAULT_GOAL;
    // Migration : 3000 → 5000 (ancien objectif)
    const value = (parsed === 3000 || !parsed || parsed <= 0 || parsed >= 100000)
      ? DEFAULT_GOAL
      : parsed;
    if (parsed === 3000) {
      await AsyncStorage.setItem(STORAGE_KEYS.GOAL, String(DEFAULT_GOAL));
    }
    return value;
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'objectif:', error);
    return DEFAULT_GOAL;
  }
};

/**
 * Sauvegarde l'objectif de pas quotidien
 */
export const saveGoal = async (goal) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.GOAL, goal.toString());
  } catch (error) {
    console.error('Erreur lors de la sauvegarde de l\'objectif:', error);
  }
};

/**
 * Récupère l'historique des jours
 */
export const getHistory = async () => {
  try {
    const history = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    return history ? JSON.parse(history) : {};
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'historique:', error);
    return {};
  }
};

/**
 * Sauvegarde l'historique des jours (dateString -> steps)
 */
export const saveHistory = async (history) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch (error) {
    console.error('Erreur lors de la sauvegarde de l\'historique:', error);
  }
};

/** Valeurs de démo pour la semaine en cours (lun-dim) */
const SEED_WEEK_STEPS = [4200, 2800, 5100, 3500, 4800, 2200, 3800];

/**
 * Remplit l'historique avec des valeurs de démo pour la semaine en cours
 * Ne modifie pas les jours déjà présents dans history
 */
export const seedWeekDemoData = (history = {}) => {
  const today = new Date();
  const dayOfWeek = (today.getDay() + 6) % 7; // 0 = lundi
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - dayOfWeek);
  const result = { ...history };
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const dateStr = d.toDateString();
    if (!result[dateStr]) {
      result[dateStr] = SEED_WEEK_STEPS[i];
    }
  }
  return result;
};

/**
 * Récupère l'objectif mensuel (pas)
 */
export const getMonthlyGoal = async () => {
  try {
    const goal = await AsyncStorage.getItem(STORAGE_KEYS.MONTHLY_GOAL);
    return goal ? parseInt(goal, 10) : 150000; // 30 jours × 5000 pas
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'objectif mensuel:', error);
    return 150000;
  }
};

/**
 * Sauvegarde l'objectif mensuel
 */
export const saveMonthlyGoal = async (goal) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.MONTHLY_GOAL, goal.toString());
  } catch (error) {
    console.error('Erreur lors de la sauvegarde de l\'objectif mensuel:', error);
  }
};

/**
 * Récupère le total de Pulse
 */
export const getPulse = async () => {
  try {
    const p = await AsyncStorage.getItem(STORAGE_KEYS.PULSE);
    return p ? parseInt(p, 10) : 0;
  } catch (error) {
    console.error('Erreur lors de la récupération des Pulse:', error);
    return 0;
  }
};

/**
 * Sauvegarde le total de Pulse
 */
export const savePulse = async (total) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.PULSE, total.toString());
  } catch (error) {
    console.error('Erreur lors de la sauvegarde des Pulse:', error);
  }
};

/**
 * Récupère les périodes pour lesquelles Pulse a déjà été attribué
 * { daily: '2025-02-07', weekly: '2025-W06', monthly: '2025-02' }
 */
export const getPulseAwarded = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PULSE_AWARDED);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Erreur récupération pulseAwarded:', error);
    return {};
  }
};

/**
 * Sauvegarde les périodes pour lesquelles Pulse a été attribué
 */
export const savePulseAwarded = async (data) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.PULSE_AWARDED, JSON.stringify(data));
  } catch (error) {
    console.error('Erreur sauvegarde pulseAwarded:', error);
  }
};

/**
 * Récupère le profil public (pseudo, bio) visible par tous
 */
export const getProfile = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
    return data ? JSON.parse(data) : { pseudo: '', bio: '', avatarUri: '' };
  } catch (error) {
    console.error('Erreur récupération profil:', error);
    return { pseudo: '', bio: '', avatarUri: '' };
  }
};

/**
 * Sauvegarde le profil public
 */
export const saveProfile = async (profile) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch (error) {
    console.error('Erreur sauvegarde profil:', error);
  }
};
