/**
 * Calendrier style Apple
 * Aujourd'hui : cercle plein, jours atteints : point indicateur
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']; // Lundi en premier (France)
const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export default function StreakCalendar({ achievedDates, compact = false }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = MONTHS[month];

  // Lundi = première colonne
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const goPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1));
  };

  const goNextMonth = () => {
    setCurrentDate(new Date(year, month + 1));
  };

  const isAchieved = (day) => {
    const dateStr = new Date(year, month, day).toDateString();
    return achievedDates.includes(dateStr);
  };

  const isToday = (day) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const cellSize = compact ? 36 : 40;

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      {/* En-tête mois - style Apple */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goPrevMonth} style={styles.arrowBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.arrow}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.monthTitle, compact && styles.monthTitleCompact]}>
          {monthName} {year}
        </Text>
        <TouchableOpacity onPress={goNextMonth} style={styles.arrowBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Jours de la semaine */}
      <View style={styles.weekdaysRow}>
        {WEEKDAYS.map((d, i) => (
          <View key={i} style={[styles.weekdayCell, { width: cellSize }]}>
            <Text style={styles.weekdayText}>{d}</Text>
          </View>
        ))}
      </View>

      {/* Grille des jours - style Apple */}
      <View style={styles.grid}>
        {Array.from({ length: totalCells }).map((_, i) => {
          const day = i - startOffset + 1;
          const isEmpty = day < 1 || day > daysInMonth;
          const achieved = !isEmpty && isAchieved(day);
          const today = !isEmpty && isToday(day);

          return (
            <View
              key={i}
              style={[
                styles.cell,
                { width: cellSize, height: cellSize },
                isEmpty && styles.cellEmpty,
              ]}
            >
              {!isEmpty && (
                <View style={styles.dayWrapper}>
                  {/* Aujourd'hui : cercle plein comme Apple */}
                  <View
                    style={[
                      styles.dayInner,
                      today && styles.dayInnerToday,
                      achieved && !today && styles.dayInnerAchieved,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        today && styles.dayTextToday,
                        achieved && !today && styles.dayTextAchieved,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                  {/* Point indicateur pour objectif atteint (comme les points d'événements Apple) */}
                  {achieved && (
                    <View style={styles.dot} />
                  )}
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#161C26',
    borderRadius: 12,
    padding: 20,
  },
  containerCompact: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  arrowBtn: {
    padding: 4,
  },
  arrow: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 28,
    fontWeight: '300',
  },
  monthTitle: {
    color: '#F0F2F5',
    fontSize: 17,
    fontWeight: '600',
  },
  monthTitleCompact: {
    fontSize: 15,
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayCell: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 20,
  },
  weekdayText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellEmpty: {
    backgroundColor: 'transparent',
  },
  dayWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayInnerToday: {
    backgroundColor: '#00D4FF',
  },
  dayInnerAchieved: {
    backgroundColor: 'rgba(78, 205, 196, 0.3)',
  },
  dayText: {
    color: '#F0F2F5',
    fontSize: 16,
    fontWeight: '400',
  },
  dayTextToday: {
    color: '#F0F2F5',
    fontWeight: '600',
  },
  dayTextAchieved: {
    color: '#00D4FF',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#00D4FF',
    marginTop: 2,
  },
});
