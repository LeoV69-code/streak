/**
 * Graphique en courbe des pas - style StepsApp
 */
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

const { width: screenWidth } = Dimensions.get('window');
// Largeur max pour ne pas dépasser le container (section maxWidth 340 - padding)
const chartWidth = Math.min(screenWidth - 80, 280);
const chartHeight = 60;
const padding = { left: 0, right: 0, top: 6, bottom: 0 };
const svgHeightConst = chartHeight + padding.top + padding.bottom;

export default function StepsChart({ weekData, goal = 5000 }) {
  const dataMax = Math.max(0, ...weekData.map((d) => d.steps));
  // Marge pour que les points > objectif apparaissent clairement au-dessus de la ligne
  const maxSteps = Math.max(goal * 1.15, dataMax * 1.1, 1);
  const chartInnerWidth = chartWidth - padding.left - padding.right;
  const stepX = weekData.length > 1 ? chartInnerWidth / (weekData.length - 1) : chartInnerWidth;

  const points = weekData.map((d, i) => ({
    x: padding.left + i * stepX,
    y: padding.top + chartHeight - (d.steps / maxSteps) * chartHeight,
  }));

  // Courbe lissée (cubic bezier)
  const createSmoothPath = (pts) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const cp1x = p0.x + (p1.x - p0.x) / 3;
      const cp2x = p1.x - (p1.x - p0.x) / 3;
      d += ` C ${cp1x} ${p0.y}, ${cp2x} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = createSmoothPath(points);
  const fillPath = linePath + ` L ${points[points.length - 1].x} ${chartHeight + padding.top} L ${points[0].x} ${chartHeight + padding.top} Z`;

  return (
    <View style={styles.container}>
      <View style={styles.chartWrapper}>
        {/* Ligne de l'objectif */}
        <View style={styles.goalLineContainer}>
          <View
            style={[
              styles.goalLine,
              { top: padding.top + chartHeight - (goal / maxSteps) * chartHeight },
            ]}
          />
          <Text style={styles.goalLabel}>{goal.toLocaleString()}</Text>
        </View>

        {/* Courbe */}
        <View style={styles.chartContainer}>
          <Svg
            width="100%"
            height={svgHeightConst}
            viewBox={`0 0 ${chartWidth} ${svgHeightConst}`}
            preserveAspectRatio="xMidYMid meet"
          >
          <Defs>
            <LinearGradient id="fillGradient" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor="#00D4FF" stopOpacity="0.3" />
              <Stop offset="1" stopColor="#00D4FF" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Path
            d={fillPath}
            fill="url(#fillGradient)"
            opacity={0.8}
          />
          <Path
            d={linePath}
            fill="none"
            stroke="#00D4FF"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          </Svg>
        </View>

        {/* Labels des jours */}
        <View style={[styles.labelsRow, { width: '100%' }]}>
        {weekData.map((day, i) => (
          <View key={i} style={styles.labelWrapper}>
            <Text style={[styles.dayLabel, day.isToday && styles.dayLabelToday]}>
              {day.label}
            </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#161C26',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.12)',
    borderRadius: 12,
    padding: 16,
    paddingTop: 12,
    alignItems: 'center',
    overflow: 'hidden',
  },
  chartWrapper: {
    width: '100%',
    maxWidth: chartWidth,
    alignItems: 'center',
  },
  goalLineContainer: {
    position: 'relative',
    width: '100%',
    height: svgHeightConst,
    zIndex: 0,
  },
  goalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
  },
  goalLabel: {
    position: 'absolute',
    right: 0,
    top: -6,
    color: 'rgba(0, 212, 255, 0.5)',
    fontSize: 10,
  },
  chartContainer: {
    width: '100%',
    zIndex: 1,
    marginTop: -svgHeightConst,
    marginBottom: 4,
  },
  labelsRow: {
    flexDirection: 'row',
    width: '100%',
  },
  labelWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  dayLabel: {
    color: 'rgba(139, 146, 168, 0.9)',
    fontSize: 10,
    fontWeight: '500',
  },
  dayLabelToday: {
    color: '#00D4FF',
    fontWeight: '700',
  },
});
