import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { StreakProvider } from './src/context/StreakContext';
import { HealthProvider } from './src/context/HealthContext';
import { LeaderboardProvider } from './src/context/LeaderboardContext';
import { NotificationProvider } from './src/context/NotificationContext';
import IOSWrapper from './src/components/IOSWrapper';
import OnboardingScreen from './src/screens/OnboardingScreen';
import MainScreen from './src/screens/MainScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import AccountScreen from './src/screens/AccountScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import HelpScreen from './src/screens/HelpScreen';
import PrivacyScreen from './src/screens/PrivacyScreen';
import { getOnboardingDone } from './src/services/storage';

export default function App() {
  const [screen, setScreen] = useState('main');
  const [showOnboarding, setShowOnboarding] = useState(null);

  useEffect(() => {
    const forceOnboarding = typeof window !== 'undefined' &&
      new URLSearchParams(window.location?.search || '').get('onboarding') === '1';
    if (forceOnboarding) {
      setShowOnboarding(true);
      return;
    }
    getOnboardingDone().then((done) => setShowOnboarding(!done));
  }, []);

  if (showOnboarding === null) {
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color="#00D4FF" />
      </View>
    );
  }

  if (showOnboarding) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <IOSWrapper>
          <OnboardingScreen onComplete={() => setShowOnboarding(false)} />
        </IOSWrapper>
      </View>
    );
  }

  return (
    <StreakProvider>
      <HealthProvider>
        <LeaderboardProvider>
          <NotificationProvider>
            <View style={styles.container}>
              <StatusBar style="light" />
              <IOSWrapper>
                {screen === 'main' && (
                  <MainScreen
                    onNavigateToLeaderboard={() => setScreen('leaderboard')}
                    onNavigateToAccount={() => setScreen('account')}
                  />
                )}
                {screen === 'leaderboard' && (
                  <LeaderboardScreen onBack={() => setScreen('main')} />
                )}
                {screen === 'account' && (
                  <AccountScreen
                    onBack={() => setScreen('main')}
                    onNavigateToSettings={() => setScreen('settings')}
                    onNavigateToHelp={() => setScreen('help')}
                    onNavigateToPrivacy={() => setScreen('privacy')}
                  />
                )}
                {screen === 'settings' && (
                  <SettingsScreen onBack={() => setScreen('account')} />
                )}
                {screen === 'help' && (
                  <HelpScreen onBack={() => setScreen('account')} />
                )}
                {screen === 'privacy' && (
                  <PrivacyScreen onBack={() => setScreen('account')} />
                )}
              </IOSWrapper>
            </View>
          </NotificationProvider>
        </LeaderboardProvider>
      </HealthProvider>
    </StreakProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050810',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
