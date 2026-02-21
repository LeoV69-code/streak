/**
 * Calendrier du mois : une grille de jours avec un petit cercle par jour.
 * Cercle complet si objectif atteint, incomplet (arc) sinon.
 * Clic sur un jour → détail (pas, objectif).
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable, Modal } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const { width: screenWidth } = Dimensions.get('window');
const maxSectionWidth = 340;
const padding = 24;
const availableWidth = Math.min(screenWidth, maxSectionWidth) - padding * 2;
const cellSize = Math.floor(availableWidth / 7);
const dotRadius = Math.min(12, (cellSize - 4) / 2);
const circumference = 2 * Math.PI * dotRadius;

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function DayDot({ steps, goal, isToday, isFuture }) {
  const pct = isFuture || !goal ? 0 : Math.min(steps / goal, 1);
  const strokeDashoffset = circumference * (1 - pct);

  if (isFuture) {
    return (
      <View style={styles.dotWrap}>
        <Svg width={dotRadius * 2} height={dotRadius * 2} style={styles.dotSvg}>
          <Circle
            cx={dotRadius}
            cy={dotRadius}
            r={dotRadius - 2}
            stroke="rgba(240, 242, 245, 0.15)"
            strokeWidth={2}
            fill="transparent"
          />
        </Svg>
      </View>
    );
  }

  return (
    <View style={styles.dotWrap}>
      <Svg width={dotRadius * 2} height={dotRadius * 2} style={styles.dotSvg}>
        {/* Cercle de fond (contour gris) */}
        <Circle
          cx={dotRadius}
          cy={dotRadius}
          r={dotRadius - 2}
          stroke="rgba(240, 242, 245, 0.2)"
          strokeWidth={2}
          fill="transparent"
        />
        {/* Arc de progression (cyan) - part du haut, sens horaire */}
        <Circle
          cx={dotRadius}
          cy={dotRadius}
          r={dotRadius - 2}
          stroke={pct >= 1 ? '#00D4FF' : 'rgba(0, 212, 255, 0.7)'}
          strokeWidth={2}
          fill="transparent"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${dotRadius} ${dotRadius})`}
        />
      </Svg>
    </View>
  );
}

const MONTH_NAMES = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const WEEKDAY_NAMES = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export default function MonthCalendar({ history = {}, stepsToday, goal = 5000 }) {
  const [selectedDay, setSelectedDay] = useState(null);

  const today = new Date();
  const todayStr = today.toDateString();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1);
  const startWeekday = (firstDay.getDay() + 6) % 7; // 0 = lundi
  const leadingBlanks = startWeekday;

  const days = [];
  for (let i = 0; i < leadingBlanks; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dateStr = date.toDateString();
    const isFuture = date > today;
    const steps = dateStr === todayStr ? stepsToday : (history[dateStr] ?? 0);
    days.push({ day: d, dateStr, date, steps, isToday: dateStr === todayStr, isFuture });
  }

  const totalCells = days.length;
  const trailingBlanks = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let i = 0; i < trailingBlanks; i++) days.push(null);

  const totalWidth = cellSize * 7;

  const formatDayLabel = (cell) => {
    if (!cell) return '';
    const d = cell.date;
    const weekday = WEEKDAY_NAMES[d.getDay()];
    const day = d.getDate();
    const monthName = MONTH_NAMES[d.getMonth()];
    return `${weekday} ${day} ${monthName}`;
  };

  return (
    <View style={[styles.container, { width: totalWidth }]}>
      <View style={[styles.weekdayRow, { width: totalWidth }]}>
        {WEEKDAYS.map((label) => (
          <View key={label} style={styles.weekdayCell}>
            <Text style={styles.weekdayLabel} numberOfLines={1}>
              {label}
            </Text>
          </View>
        ))}
      </View>
      <View style={[styles.grid, { width: totalWidth }]}>
        {days.map((cell, i) => (
          <View key={i} style={[styles.cell, { width: cellSize, height: cellSize + 14 }]}>
            {cell ? (
              <Pressable
                style={styles.cellPressable}
                onPress={() => setSelectedDay(cell)}
              >
                <DayDot
                  steps={cell.steps}
                  goal={goal}
                  isToday={cell.isToday}
                  isFuture={cell.isFuture}
                />
                <Text style={[styles.dayNumText, cell.isToday && styles.dayNumTextToday]} numberOfLines={1}>
                  {cell.day}
                </Text>
              </Pressable>
            ) : (
              <View style={[styles.emptyCell, { width: cellSize, height: cellSize + 14 }]} />
            )}
          </View>
        ))}
      </View>

      <Modal visible={!!selectedDay} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedDay(null)}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            {selectedDay && (
              <>
                <Text style={styles.modalTitle}>{formatDayLabel(selectedDay)}</Text>
                {selectedDay.isFuture ? (
                  <Text style={styles.modalFuture}>Jour à venir</Text>
                ) : (
                  <>
                    <Text style={styles.modalSteps}>
                      {Number(selectedDay.steps).toLocaleString('fr-FR')} pas
                    </Text>
                    <Text style={styles.modalGoal}>Objectif : {Number(goal).toLocaleString('fr-FR')} pas</Text>
                    <View style={styles.modalProgressBar}>
                      <View
                        style={[
                          styles.modalProgressFill,
                          {
                            width: `${goal ? Math.min((selectedDay.steps / goal) * 100, 100) : 0}%`,
                          },
                        ]}
                      />
                    </View>
                    {selectedDay.steps >= goal ? (
                      <Text style={styles.modalReached}>✓ Objectif atteint</Text>
                    ) : (
                      <Text style={styles.modalRemaining}>
                        {Number(Math.max(0, goal - selectedDay.steps)).toLocaleString('fr-FR')} pas restants
                      </Text>
                    )}
                  </>
                )}
                <Pressable style={styles.modalClose} onPress={() => setSelectedDay(null)}>
                  <Text style={styles.modalCloseText}>Fermer</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    marginBottom: 16,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekdayCell: {
    width: cellSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayLabel: {
    textAlign: 'center',
    color: 'rgba(240, 242, 245, 0.6)',
    fontSize: 11,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  cellPressable: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
  },
  emptyCell: {},
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#161C26',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 280,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  modalTitle: {
    color: '#00D4FF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalFuture: {
    color: '#8B92A8',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  modalSteps: {
    color: '#F0F2F5',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  modalGoal: {
    color: '#8B92A8',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalProgressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0d1117',
    overflow: 'hidden',
    marginBottom: 12,
  },
  modalProgressFill: {
    height: '100%',
    backgroundColor: '#00D4FF',
    borderRadius: 4,
  },
  modalReached: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalRemaining: {
    color: '#8B92A8',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
  },
  modalClose: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.4)',
    borderRadius: 10,
    alignSelf: 'center',
  },
  modalCloseText: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
  },
  dotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  dotSvg: {
    margin: 0,
  },
  dayNumText: {
    fontSize: 10,
    color: 'rgba(240, 242, 245, 0.8)',
    fontWeight: '500',
  },
  dayNumTextToday: {
    color: '#00D4FF',
    fontWeight: '700',
  },
});
