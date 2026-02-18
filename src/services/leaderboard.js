/**
 * Service Leaderboard - connecté à tous les utilisateurs
 * Remplacez LEADERBOARD_API_URL par votre backend pour la prod
 */
const LEADERBOARD_API_URL = process.env.EXPO_PUBLIC_LEADERBOARD_URL || null;

// Noms pour générer 100 entrées mock
const MOCK_NAMES = [
  'Marie', 'Lucas', 'Emma', 'Thomas', 'Léa', 'Hugo', 'Chloé', 'Nathan', 'Manon', 'Louis',
  'Julie', 'Raphaël', 'Camille', 'Arthur', 'Sarah', 'Gabriel', 'Emma', 'Adam', 'Inès', 'Paul',
  'Jade', 'Noah', 'Zoé', 'Léo', 'Romane', 'Enzo', 'Lina', 'Jules', 'Mia', 'Théo',
  'Clara', 'Lucas', 'Anna', 'Romain', 'Léa', 'Hugo', 'Laura', 'Victor', 'Mathilde', 'Alexandre',
  'Charlotte', 'Maxime', 'Margot', 'Antoine', 'Alice', 'Nicolas', 'Juliette', 'Pierre', 'Lucie', 'Simon',
];

// Stats complètes par mode pour le mock (chaque utilisateur a des records)
const rand = (min, max, seed) => Math.round(min + (max - min) * ((seed * 9301 + 49297) % 233280) / 233280);
const generateMockLeaderboard = (mode, baseScores) => {
  const entries = [];
  const count = 100;
  const userRank = 58;
  for (let i = 0; i < count; i++) {
    const rank = i + 1;
    const name = i === userRank - 1 ? 'Toi' : `${MOCK_NAMES[i % MOCK_NAMES.length]}${i > MOCK_NAMES.length ? (i % 10) : ''}`;
    const score = i === userRank - 1 ? 0 : Math.round(baseScores.max - (baseScores.max - baseScores.min) * (i / count));
    const entry = { rank, name, score };
    if (i === userRank - 1) {
      entry.isCurrentUser = true;
      entry.streak = 0; // sera remplacé par myStreak dans la bulle
    } else {
      entry.totalPulse = rand(10, 500, i);
      entry.maxStreak = rand(0, 45, i + 1);
      entry.streak = entry.maxStreak;
      entry.recordJournalier = rand(500, 15000, i + 2);
      entry.recordHebdomadaire = rand(5000, 70000, i + 3);
      entry.recordMensuel = rand(20000, 200000, i + 4);
    }
    if (mode === 'journalier') Object.assign(entry, { steps: score });
    if (mode === 'hebdomadaire') Object.assign(entry, { weeklySteps: score });
    if (mode === 'mensuel') Object.assign(entry, { monthlySteps: score });
    if (mode === 'pulse') Object.assign(entry, { pulse: score });
    if (mode === 'streak') Object.assign(entry, { streak: score });
    entries.push(entry);
  }
  return entries;
};

const MOCK_BY_MODE = {
  journalier: generateMockLeaderboard('journalier', { max: 15000, min: 500 }),
  hebdomadaire: generateMockLeaderboard('hebdomadaire', { max: 70000, min: 5000 }),
  mensuel: generateMockLeaderboard('mensuel', { max: 200000, min: 20000 }),
  pulse: generateMockLeaderboard('pulse', { max: 500, min: 10 }),
  streak: generateMockLeaderboard('streak', { max: 45, min: 0 }),
};

/**
 * Récupère le classement selon le mode (journalier, hebdomadaire, mensuel, pulse)
 */
export const fetchLeaderboard = async (mode = 'journalier') => {
  if (LEADERBOARD_API_URL) {
    try {
      const res = await fetch(`${LEADERBOARD_API_URL}/leaderboard?mode=${mode}`);
      if (!res.ok) throw new Error('Leaderboard fetch failed');
      const data = await res.json();
      return data;
    } catch (err) {
      console.warn('Leaderboard API erreur, utilisation des données mock:', err);
    }
  }
  return MOCK_BY_MODE[mode] || MOCK_BY_MODE.journalier;
};

/**
 * Envoie le score de l'utilisateur pour mise à jour du classement
 */
export const submitScore = async ({ userId, name, steps, streak, pulse }) => {
  if (LEADERBOARD_API_URL) {
    try {
      const res = await fetch(`${LEADERBOARD_API_URL}/leaderboard/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, name, steps, streak, pulse }),
      });
      if (!res.ok) throw new Error('Submit failed');
      return await res.json();
    } catch (err) {
      console.warn('Submit score erreur:', err);
      return null;
    }
  }
  return null;
};
