/**
 * Onboarding - 5 questions + diapo explicative + CTA abonnement (style futuriste)
 * Affiché uniquement à la première ouverture
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import StarryBackground from '../components/StarryBackground';
import ShootingStarOverlay from '../components/ShootingStarOverlay';
import { setOnboardingDone, saveAccount } from '../services/storage';

const EXPLANATION_SLIDES = [
  { id: '1', title: 'Bienvenue sur Streak', desc: 'L\'app qui compte tes pas et t\'aide à garder le rythme au quotidien.' },
  { id: '2', title: 'Tes pas, automatiquement', desc: 'Ton téléphone compte tes pas. Ouvre l\'app et tes données sont là.' },
  { id: '3', title: 'La Streak 🔥', desc: 'Marche chaque jour pour garder ta série. Un jour sans marche = streak à zéro.' },
  { id: '4', title: 'Tes stats en un coup d\'œil', desc: 'Streak, pas du jour, Pulse, objectifs… Tout est sur ton écran d\'accueil.' },
  { id: '5', title: 'Le classement', desc: 'Compare-toi aux autres, débloque des Pulse et reste motivé.' },
  { id: '6', title: 'C\'est parti !', desc: 'Tu es prêt. Lance-toi et construis ta routine.' },
];

const ONBOARDING_STEPS = [
  {
    id: 'howFound',
    title: 'Comment nous avez-vous trouvé ?',
    options: [
      { label: 'App Store', value: 'store' },
      { label: 'Bouche-à-oreille / Proche', value: 'proche' },
      { label: 'Réseaux sociaux', value: 'reseaux' },
      { label: 'Publicité', value: 'pub' },
      { label: 'Autre', value: 'autre' },
    ],
  },
  {
    id: 'why',
    title: 'Pourquoi veux-tu marcher plus ?',
    options: [
      { label: 'Avoir plus d\'énergie ⚡', value: 'energie' },
      { label: 'Me sentir mieux au quotidien 🙂', value: 'mieux' },
      { label: 'Créer une vraie discipline 💪', value: 'discipline' },
      { label: 'Juste bouger un peu plus', value: 'bouger' },
    ],
  },
  {
    id: 'motivation',
    title: "Qu'est-ce qui te motive le plus ?",
    options: [
      { label: 'Voir mes progrès chaque jour 📈', value: 'progres' },
      { label: 'Garder une série sans la casser 🔥', value: 'serie' },
      { label: 'Me challenger moi-même 🧠', value: 'challenge' },
      { label: 'Améliorer ma santé ❤️', value: 'sante' },
    ],
  },
  {
    id: 'rythme',
    title: 'Quel type de rythme te correspond ?',
    options: [
      { label: 'Doucement mais sûrement', value: 'doux' },
      { label: 'Régulier et constant', value: 'regulier' },
      { label: 'Challenge quotidien', value: 'challenge' },
      { label: 'Intensité maximale', value: 'intense' },
    ],
  },
  {
    id: 'ready',
    title: 'Prêt à commencer ?',
    options: [
      { label: 'Oui, on démarre 🔥', value: 'go' },
      { label: 'J\'ai besoin de voir mes stats', value: 'stats' },
      { label: 'Explique-moi comment ça marche', value: 'explication' },
      { label: 'Allons-y tranquillement', value: 'tranquille' },
    ],
  },
];

const DIRECT_TO_PAYWALL = ['go', 'tranquille'];

export default function OnboardingScreen({ onComplete }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [slideIndex, setSlideIndex] = useState(0);
  const [accountCreated, setAccountCreated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountError, setAccountError] = useState('');

  const isSubscriptionStep = step === 'paywall';
  const isSlideshowStep = step === 'slideshow';
  const isQuestionStep = typeof step === 'number';
  const currentQuestion = isQuestionStep ? ONBOARDING_STEPS[step] : null;

  const handleSelect = (option) => {
    const nextAnswers = { ...answers, [currentQuestion.id]: option.value };
    setAnswers(nextAnswers);

    const lastQuestionIndex = ONBOARDING_STEPS.length - 1;
    if (step < lastQuestionIndex) {
      setStep(step + 1);
    } else {
      if (DIRECT_TO_PAYWALL.includes(option.value)) {
        setStep('paywall');
      } else {
        setStep('slideshow');
      }
    }
  };

  const handleCreateAccount = async () => {
    setAccountError('');
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setAccountError('Entre ton email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAccountError('Email invalide.');
      return;
    }
    if (!password || password.length < 6) {
      setAccountError('Le mot de passe doit faire au moins 6 caractères.');
      return;
    }
    if (password !== confirmPassword) {
      setAccountError('Les mots de passe ne correspondent pas.');
      return;
    }
    await saveAccount({ email: trimmedEmail, createdAt: new Date().toISOString() });
    setAccountCreated(true);
  };

  const handleSubscribe = async () => {
    await setOnboardingDone();
    onComplete();
  };

  const handleSlideNext = () => {
    if (slideIndex < EXPLANATION_SLIDES.length - 1) {
      setSlideIndex(slideIndex + 1);
    } else {
      setStep('paywall');
    }
  };

  const handleSlidePrev = () => {
    if (slideIndex > 0) setSlideIndex(slideIndex - 1);
  };

  const currentSlide = EXPLANATION_SLIDES[slideIndex];

  return (
    <View style={styles.container}>
      <StarryBackground />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isSlideshowStep ? (
          /* Diapo explicative */
          <View style={styles.slideshowContainer}>
            <View style={styles.slide}>
              <Text style={styles.slideTitle}>{currentSlide.title}</Text>
              <Text style={styles.slideDesc}>{currentSlide.desc}</Text>
            </View>
            <View style={styles.slideDots}>
              {EXPLANATION_SLIDES.map((_, i) => (
                <View
                  key={i}
                  style={[styles.slideDot, i === slideIndex && styles.slideDotActive]}
                />
              ))}
            </View>
            <View style={styles.slideActions}>
              {slideIndex > 0 && (
                <Pressable style={styles.slideBtnSecondary} onPress={handleSlidePrev}>
                  <Text style={styles.slideBtnSecondaryText}>← Précédent</Text>
                </Pressable>
              )}
              <Pressable
                style={[styles.slideBtnPrimary, slideIndex > 0 && { flex: 1 }]}
                onPress={handleSlideNext}
              >
                <Text style={styles.slideBtnPrimaryText}>
                  {slideIndex === EXPLANATION_SLIDES.length - 1 ? 'Voir l\'offre →' : 'Suivant →'}
                </Text>
              </Pressable>
            </View>
            <Pressable style={styles.backBtn} onPress={() => { setStep(ONBOARDING_STEPS.length - 1); setSlideIndex(0); }}>
              <Text style={styles.backText}>← Retour aux questions</Text>
            </Pressable>
          </View>
        ) : isQuestionStep ? (
          <>
            {/* Indicateur de progression */}
            <View style={styles.progressRow}>
              {ONBOARDING_STEPS.map((_, i) => (
                <View
                  key={i}
                  style={[styles.progressDot, i <= step && styles.progressDotActive]}
                />
              ))}
            </View>
            <Text style={styles.stepLabel}>Question {step + 1} / {ONBOARDING_STEPS.length}</Text>
            <Text style={styles.questionTitle}>{currentQuestion.title}</Text>
            <View style={styles.options}>
              {currentQuestion.options.map((opt) => (
                <Pressable
                  key={opt.value}
                  style={({ pressed }) => [
                    styles.optionBtn,
                    answers[currentQuestion.id] === opt.value && styles.optionBtnSelected,
                    pressed && styles.optionBtnPressed,
                  ]}
                  onPress={() => handleSelect(opt)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      answers[currentQuestion.id] === opt.value && styles.optionTextSelected,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            {step > 0 && (
              <Pressable style={styles.backBtn} onPress={() => setStep(step - 1)}>
                <Text style={styles.backText}>← Retour</Text>
              </Pressable>
            )}
          </>
        ) : (
          /* Écran abonnement : créer un compte puis offre */
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.subscriptionCard}
          >
            {!accountCreated ? (
              <>
                <Text style={styles.accountTitle}>Crée ton compte</Text>
                <Text style={styles.accountSubtitle}>Pour continuer, enregistre-toi avec ton email.</Text>
                <TextInput
                  style={styles.accountInput}
                  placeholder="Email"
                  placeholderTextColor="#8B92A8"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TextInput
                  style={styles.accountInput}
                  placeholder="Mot de passe (6 caractères min.)"
                  placeholderTextColor="#8B92A8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
                <TextInput
                  style={styles.accountInput}
                  placeholder="Confirmer le mot de passe"
                  placeholderTextColor="#8B92A8"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
                {accountError ? <Text style={styles.accountError}>{accountError}</Text> : null}
                <Pressable
                  style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaBtnPressed]}
                  onPress={handleCreateAccount}
                >
                  <Text style={styles.ctaBtnText}>Créer mon compte</Text>
                </Pressable>
              </>
            ) : (
              <>
                <View style={styles.paywallHeader}>
                  <Text style={styles.subscriptionBadge}>OFFRE DE LANCEMENT</Text>
                  <Text style={styles.subscriptionTitle}>
                    Ne perds plus jamais ta streak 🔥
                  </Text>
                  <Text style={styles.socialProof}>
                    Rejoins 50 000+ marcheurs qui gardent le rythme
                  </Text>
                </View>
                <View style={styles.priceCard}>
                  <Text style={styles.priceValue}>4,99 €</Text>
                  <Text style={styles.pricePeriod}>/ mois</Text>
                </View>
                <View style={styles.trialBanner}>
                  <Text style={styles.trialText}>✨ 7 jours d'essai à 1 €, puis 4,99 €/mois</Text>
                  <Text style={styles.trialSubtext}>Annulable en 1 clic • Sans engagement</Text>
                </View>
                <View style={styles.features}>
                  <Text style={styles.feature}>✓ Stats avancées et tendances</Text>
                  <Text style={styles.feature}>✓ Classement mondial illimité</Text>
                  <Text style={styles.feature}>✓ Rappels pour ne jamais oublier</Text>
                  <Text style={styles.feature}>✓ Défis hebdomadaires exclusifs</Text>
                </View>
                <Pressable
                  style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaBtnPressed]}
                  onPress={handleSubscribe}
                >
                  <Text style={styles.ctaBtnText}>Essayer 7 jours à 1 €</Text>
                </Pressable>
                <Text style={styles.trustLine}>
                  Paiement sécurisé • Annulable à tout moment
                </Text>
              </>
            )}
            <Pressable style={styles.backBtnSubscription} onPress={() => { setStep(ONBOARDING_STEPS.length - 1); setSlideIndex(0); if (accountCreated) setAccountCreated(false); }}>
              <Text style={styles.backText}>← Modifier mes réponses</Text>
            </Pressable>
          </KeyboardAvoidingView>
        )}
      </ScrollView>
      <ShootingStarOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'web' ? 48 : 60,
    paddingBottom: 48,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  progressDot: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 2,
  },
  progressDotActive: {
    backgroundColor: '#00D4FF',
  },
  stepLabel: {
    color: '#8B92A8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  questionTitle: {
    color: '#F0F2F5',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    marginBottom: 28,
  },
  options: { gap: 12 },
  optionBtn: {
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  optionBtnSelected: {
    borderColor: '#00D4FF',
    backgroundColor: 'rgba(0, 212, 255, 0.08)',
  },
  optionBtnPressed: { opacity: 0.8 },
  optionText: {
    color: '#F0F2F5',
    fontSize: 16,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#00D4FF',
    fontWeight: '600',
  },
  backBtn: {
    marginTop: 32,
    alignSelf: 'flex-start',
  },
  backText: { color: '#00D4FF', fontSize: 14, fontWeight: '600' },
  /* Slideshow */
  slideshowContainer: {
    paddingVertical: 20,
  },
  slide: {
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  slideTitle: {
    color: '#F0F2F5',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
  },
  slideDesc: {
    color: '#8B92A8',
    fontSize: 16,
    lineHeight: 24,
  },
  slideDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  slideDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 212, 255, 0.3)',
  },
  slideDotActive: {
    backgroundColor: '#00D4FF',
    width: 24,
  },
  slideActions: {
    flexDirection: 'row',
    gap: 12,
  },
  slideBtnSecondary: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.4)',
    borderRadius: 12,
  },
  slideBtnSecondaryText: {
    color: '#00D4FF',
    fontSize: 15,
    fontWeight: '600',
  },
  slideBtnPrimary: {
    flex: 1,
    backgroundColor: '#00D4FF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  slideBtnPrimaryText: {
    color: '#050810',
    fontSize: 15,
    fontWeight: '700',
  },
  /* Subscription - optimisé conversion */
  subscriptionCard: {
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.25)',
    borderRadius: 16,
    padding: 24,
  },
  accountTitle: {
    color: '#F0F2F5',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  accountSubtitle: {
    color: '#8B92A8',
    fontSize: 14,
    marginBottom: 20,
  },
  accountInput: {
    backgroundColor: '#0D1117',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: '#F0F2F5',
    fontSize: 16,
    marginBottom: 12,
  },
  accountError: {
    color: '#FF6B6B',
    fontSize: 13,
    marginBottom: 12,
  },
  paywallHeader: { marginBottom: 20 },
  subscriptionBadge: {
    alignSelf: 'flex-start',
    color: '#00E676',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  subscriptionTitle: {
    color: '#F0F2F5',
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 8,
  },
  socialProof: {
    color: '#8B92A8',
    fontSize: 14,
  },
  priceCard: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  priceValue: {
    color: '#00D4FF',
    fontSize: 32,
    fontWeight: '800',
  },
  pricePeriod: {
    color: '#8B92A8',
    fontSize: 16,
    marginTop: 4,
  },
  trialBanner: {
    backgroundColor: 'rgba(0, 230, 118, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    alignItems: 'center',
  },
  trialText: {
    color: '#00E676',
    fontSize: 15,
    fontWeight: '700',
  },
  trialSubtext: {
    color: '#8B92A8',
    fontSize: 12,
    marginTop: 4,
  },
  features: { marginBottom: 20, gap: 10 },
  feature: {
    color: '#F0F2F5',
    fontSize: 15,
  },
  trustLine: {
    color: '#8B92A8',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 16,
  },
  ctaBtn: {
    backgroundColor: '#00D4FF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  ctaBtnPressed: { opacity: 0.9 },
  ctaBtnText: {
    color: '#050810',
    fontSize: 16,
    fontWeight: '700',
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  skipText: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '400',
  },
  backBtnSubscription: {
    marginTop: 16,
    alignItems: 'center',
  },
});
