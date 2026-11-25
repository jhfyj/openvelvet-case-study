import { Pressable, StyleSheet, Text, View } from 'react-native';

import { sans } from '@/theme/type';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function monthName(month: number): string {
  return MONTHS[month - 1] ?? '';
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function leadingBlanks(year: number, month: number): number {
  return new Date(year, month - 1, 1).getDay();
}

export function CalendarPicker({
  year,
  month,
  day,
  onMonth,
  onDay,
}: {
  year: number;
  month: number;
  day: number | null;
  onMonth: (year: number, month: number) => void;
  onDay: (day: number) => void;
}) {
  const blanks = leadingBlanks(year, month);
  const count = daysInMonth(year, month);
  const cells: (number | null)[] = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: count }, (_, index) => index + 1),
  ];

  const shift = (delta: number) => {
    const next = new Date(year, month - 1 + delta, 1);
    onMonth(next.getFullYear(), next.getMonth() + 1);
  };

  return (
    <View>
      <View style={styles.monthRow}>
        <Pressable accessibilityLabel="Previous month" onPress={() => shift(-1)} style={styles.monthButton}>
          <Text style={styles.monthChevron}>‹</Text>
        </Pressable>
        <Text style={styles.monthLabel}>
          {monthName(month)} {year}
        </Text>
        <Pressable accessibilityLabel="Next month" onPress={() => shift(1)} style={styles.monthButton}>
          <Text style={styles.monthChevron}>›</Text>
        </Pressable>
      </View>
      <View style={styles.week}>
        {WEEKDAYS.map((label, index) => (
          <Text key={`${label}-${index}`} style={styles.weekday}>
            {label}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((value, index) => {
          const selected = value != null && value === day;
          return (
            <Pressable
              key={index}
              disabled={value == null}
              onPress={() => value != null && onDay(value)}
              style={[styles.cell, selected && styles.cellSelected]}
            >
              <Text style={[styles.cellText, selected && styles.cellTextSelected]}>{value ?? ''}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  monthButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthChevron: {
    color: '#F6F1EA',
    fontSize: 24,
  },
  monthLabel: {
    ...sans('medium', 16),
    color: '#FFFFFF',
  },
  week: {
    flexDirection: 'row',
  },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    ...sans('medium', 12),
    color: '#8EA0BE',
    marginBottom: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  cellSelected: {
    backgroundColor: '#8E2436',
  },
  cellText: {
    ...sans('regular', 14),
    color: '#F6F1EA',
  },
  cellTextSelected: {
    color: '#FFFFFF',
  },
});
