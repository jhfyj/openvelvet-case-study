import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { dropRates, type Rarity } from '@/content/advent';
import { sans, serif } from '@/theme/type';
import { velvet } from '@/theme/velvet';

import { material } from './Materials';

/** "Exclusive drop rates": the advent odds next to a regular box. */
export function DropRates({ compact }: { compact?: boolean }) {
  return (
    <View style={[styles.rates, compact && styles.ratesCompact]} testID="drop-rates">
      <View style={styles.ratesHead}>
        <Text style={styles.ratesTitle}>Exclusive drop rates</Text>
        <Text style={styles.ratesNote}>4x the Exclusive odds</Text>
      </View>
      <View style={styles.ratesRow}>
        {dropRates.map((rate) => (
          <View key={rate.rarity} style={styles.rateCell}>
            <Text style={styles.rateLabel}>{rate.rarity}</Text>
            <Text style={[styles.rateValue, rate.rarity === 'Grail' && styles.rateGrail]}>{rate.advent}</Text>
            <Text style={styles.rateRegular}>vs {rate.regular}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Rarity tag on reveal cards. Higher tiers get brighter, more metallic fills. */
export function RarityPill({ rarity }: { rarity: Rarity }) {
  if (rarity === 'Exclusive' || rarity === 'Grail') {
    return (
      <View style={[styles.pill, rarity === 'Grail' && styles.pillGrail]}>
        <LinearGradient
          colors={rarity === 'Grail' ? ['#FFFFFF', '#CFE0FF', '#9EB8EC'] : [...material.foil]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <Text style={[styles.pillText, styles.pillTextDark]}>{rarity}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.pill, rarity === 'Rare' ? styles.pillRare : styles.pillCore]}>
      <Text style={[styles.pillText, rarity === 'Rare' && styles.pillTextDark]}>{rarity}</Text>
    </View>
  );
}

/** Page dots in the home screen style. Long sets show a sliding window. */
export function PageDots({
  count,
  index,
  onSelect,
  max = 9,
}: {
  count: number;
  index: number;
  onSelect?: (index: number) => void;
  max?: number;
}) {
  const start = count <= max ? 0 : Math.max(0, Math.min(count - max, index - Math.floor(max / 2)));
  const end = Math.min(count, start + max);
  const dots = [];
  for (let i = start; i < end; i++) {
    const edge = count > max && ((i === start && start > 0) || (i === end - 1 && end < count));
    dots.push(
      <Pressable
        accessibilityLabel={`Card ${i + 1} of ${count}`}
        accessibilityRole="button"
        hitSlop={6}
        key={i}
        onPress={() => onSelect?.(i)}
        style={[
          styles.dot,
          i === index ? styles.dotActive : styles.dotIdle,
          edge && styles.dotEdge,
        ]}
      />,
    );
  }
  return <View style={styles.dots}>{dots}</View>;
}

const styles = StyleSheet.create({
  rates: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: velvet.surfaceBorder,
    backgroundColor: 'rgba(23,33,59,0.72)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  ratesCompact: {
    paddingVertical: 10,
  },
  ratesHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  ratesTitle: {
    ...serif(18, 'regular'),
    color: velvet.text,
  },
  ratesNote: {
    ...sans('regular', 12),
    color: velvet.accent,
  },
  ratesRow: {
    flexDirection: 'row',
  },
  rateCell: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  rateLabel: {
    ...sans('regular', 11.5),
    color: velvet.label,
  },
  rateValue: {
    ...serif(22, 'regular'),
    color: velvet.text,
  },
  rateGrail: {
    color: '#E4EFFF',
    textShadowColor: 'rgba(188,214,252,0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  rateRegular: {
    ...sans('regular', 11),
    color: velvet.muted,
  },
  pill: {
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 12,
    justifyContent: 'center',
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
  pillCore: {
    backgroundColor: velvet.chip,
    borderWidth: 1,
    borderColor: velvet.chipBorderStrong,
  },
  pillRare: {
    backgroundColor: velvet.accent,
  },
  pillGrail: {
    shadowColor: '#BCD6FC',
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  pillText: {
    ...sans('medium', 12.5),
    color: velvet.text,
  },
  pillTextDark: {
    color: '#16223F',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 12,
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
  },
  dotActive: {
    width: 16,
    backgroundColor: velvet.text,
  },
  dotIdle: {
    width: 5,
    backgroundColor: velvet.dotIdle,
  },
  dotEdge: {
    transform: [{ scale: 0.6 }],
  },
});
