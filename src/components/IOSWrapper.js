/**
 * Wrapper iOS pour le navigateur web
 * Simule l'interface iOS avec barre de statut et conteneur iPhone
 */
import React from 'react';
import { View, StyleSheet, Platform, Dimensions } from 'react-native';
import StarryBackground from './StarryBackground';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

// Dimensions iPhone (ratio 9:19.5 pour iPhone moderne)
const IPHONE_WIDTH = 375;
const IPHONE_HEIGHT = 812;

export default function IOSWrapper({ children }) {
  if (!isWeb) {
    // Sur mobile natif, pas besoin de wrapper
    return children;
  }

  // Calculer le scale pour s'adapter à l'écran
  const scale = Math.min(
    (screenWidth - 40) / IPHONE_WIDTH,
    (screenHeight - 100) / IPHONE_HEIGHT
  );

  const containerWidth = IPHONE_WIDTH * scale;
  const containerHeight = IPHONE_HEIGHT * scale;

  return (
    <View style={styles.webContainer}>
      <StarryBackground />
      <View
        style={[
          styles.iphoneContainer,
          {
            width: containerWidth,
            height: containerHeight,
            transform: [{ scale: 1 }],
          },
        ]}
      >
        {/* Barre de statut iOS */}
        <View style={styles.statusBar}>
          <View style={styles.statusBarLeft}>
            <View style={styles.time}>9:41</View>
          </View>
          <View style={styles.statusBarRight}>
            <View style={styles.signalBars}>
              <View style={[styles.bar, styles.bar1]} />
              <View style={[styles.bar, styles.bar2]} />
              <View style={[styles.bar, styles.bar3]} />
              <View style={[styles.bar, styles.bar4]} />
            </View>
            <View style={styles.battery}>
              <View style={styles.batteryLevel} />
            </View>
          </View>
        </View>

        {/* Contenu de l'application */}
        <View style={styles.appContent}>{children}</View>

        {/* Barre de navigation iOS (home indicator) */}
        <View style={styles.homeIndicator} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    minHeight: '100vh',
  },
  iphoneContainer: {
    backgroundColor: '#0A0C10',
    borderRadius: 40,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 20,
    },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 20,
    borderWidth: 8,
    borderColor: '#1a1a1a',
  },
  statusBar: {
    height: 44,
    backgroundColor: '#0A0C10',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 5,
  },
  statusBarLeft: {
    flex: 1,
  },
  time: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  statusBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signalBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginRight: 8,
  },
  bar: {
    width: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 1,
    marginRight: 2,
  },
  bar1: {
    height: 4,
  },
  bar2: {
    height: 6,
  },
  bar3: {
    height: 8,
  },
  bar4: {
    height: 10,
  },
  battery: {
    width: 24,
    height: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: 2,
    padding: 1,
    marginLeft: 5,
  },
  batteryLevel: {
    flex: 1,
    backgroundColor: '#34C759',
    borderRadius: 1,
  },
  appContent: {
    flex: 1,
    overflow: 'hidden',
  },
  homeIndicator: {
    height: 5,
    width: 134,
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 8,
    opacity: 0.3,
  },
});
