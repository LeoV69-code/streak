/**
 * Thème futuriste et pro
 */
export const colors = {
  background: '#0A0C10',
  surface: '#12161E',
  card: '#161C26',
  cardBorder: 'rgba(0, 212, 255, 0.12)',
  accent: '#00D4FF',
  accentDim: 'rgba(0, 212, 255, 0.5)',
  accentGlow: 'rgba(0, 212, 255, 0.25)',
  text: '#F0F2F5',
  textMuted: '#8B92A8',
  textDim: 'rgba(240, 242, 245, 0.7)',
  success: '#00E676',
  warning: '#FFAB00',
};

export const shadows = {
  glow: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
};
