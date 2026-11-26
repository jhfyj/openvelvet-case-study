import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { Hairline } from '@/components/brand/Controls';
import { advent, type AdventItem } from '@/content/advent';
import { formatDollars } from '@/content/tiers';
import { sans, serif } from '@/theme/type';
import { velvet } from '@/theme/velvet';

import { Jewel } from './Jewel';
import { VelvetFill, material } from './Materials';
import { PageDots, RarityPill } from './Parts';

export const CARD_W = 292;
export const CARD_H = 372;
const SWIPE = 80;

/**
 * The reveal: a stack of cards, one piece per card, with page dots.
 * Swipe left for the next piece, right for the one before, or tap a dot.
 */
export function CardStack({
  items,
  initialIndex = 0,
  onIndex,
}: {
  items: AdventItem[];
  initialIndex?: number;
  onIndex?: (index: number) => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const at = useSharedValue(initialIndex);
  const dragX = useSharedValue(0);
  const enter = useSharedValue(0);

  useEffect(() => {
    enter.value = 0;
    enter.value = withDelay(80, withTiming(1, { duration: 520, easing: Easing.bezier(0.2, 0.9, 0.25, 1) }));
  }, [enter]);

  const commit = (next: number) => {
    at.value = next;
    setIndex(next);
    onIndex?.(next);
    dragX.value = 0;
  };

  const go = (next: number) => {
    if (next < 0 || next >= items.length || next === index) return;
    const dir = next > index ? -1 : 1;
    dragX.value = withTiming(dir * 420, { duration: 240, easing: Easing.in(Easing.quad) }, (done) => {
      if (done) runOnJS(commit)(next);
    });
  };

  const last = items.length - 1;
  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-24, 24],
    onUpdate: (event) => {
      'worklet';
      const current = at.value;
      const atEdge = (event.translationX < 0 && current >= last) || (event.translationX > 0 && current <= 0);
      dragX.value = atEdge ? event.translationX * 0.25 : event.translationX;
    },
    onDeactivate: (event) => {
      'worklet';
      const forward = event.translationX < -SWIPE || event.velocityX < -800;
      const back = event.translationX > SWIPE || event.velocityX > 800;
      const current = at.value;
      if (forward && current < last) {
        dragX.value = withTiming(-420, { duration: 220 }, (done) => {
          if (done) runOnJS(commit)(current + 1);
        });
      } else if (back && current > 0) {
        dragX.value = withTiming(420, { duration: 220 }, (done) => {
          if (done) runOnJS(commit)(current - 1);
        });
      } else {
        dragX.value = withTiming(0, { duration: 180 });
      }
    },
  });

  const topStyle = useAnimatedStyle(() => ({
    opacity: interpolate(enter.value, [0, 0.3, 1], [0, 1, 1]),
    transform: [
      { translateY: (1 - enter.value) * 90 },
      { translateX: dragX.value },
      { rotate: `${dragX.value / 26}deg` },
      { scale: 0.9 + enter.value * 0.1 },
    ],
  }));

  const second = useBehindStyle(1, dragX, enter);
  const third = useBehindStyle(2, dragX, enter);

  const remaining = items.length - 1 - index;
  const item = items[index] ?? items[0];

  return (
    <View style={styles.wrap}>
      <View style={styles.stack}>
        {items.length > 2 || remaining > 1 ? <Animated.View style={[styles.card, third]}><CardBack /></Animated.View> : null}
        {items.length > 1 ? <Animated.View style={[styles.card, second]}><CardBack /></Animated.View> : null}
        <GestureDetector gesture={pan}>
          <Animated.View collapsable={false} style={[styles.card, topStyle]} testID="reveal-card">
            <CardFace item={item} />
          </Animated.View>
        </GestureDetector>
      </View>
      {items.length > 1 ? (
        <View style={styles.dotsRow}>
          <PageDots count={items.length} index={index} onSelect={go} />
        </View>
      ) : null}
    </View>
  );
}

/** Cards behind come forward as the top card is dragged away. */
function useBehindStyle(depth: number, dragX: SharedValue<number>, enter: SharedValue<number>) {
  return useAnimatedStyle(() => {
    const pull = Math.min(1, Math.abs(dragX.value) / 220);
    const d = depth - pull;
    return {
      opacity: enter.value * (depth === 2 ? 0.75 : 1),
      transform: [{ translateY: d * 20 + (1 - enter.value) * 60 }, { scale: 1 - d * 0.06 }],
    };
  });
}

export function CardFace({ item }: { item: AdventItem }) {
  return (
    <View style={styles.face}>
      <LinearGradient colors={['#1E2B4C', '#141E37', '#0E1628']} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.art}>
        <LinearGradient colors={['#0F1729', '#1A2943', '#2C4166', '#18253D']} locations={[0, 0.45, 0.78, 1]} style={StyleSheet.absoluteFill} />
        <VelvetHalo cx={CARD_W / 2} cy={172} height={214} rx={92} ry={30} sparkles={[{ x: 30, y: 36, r: 1.3 }, { x: 258, y: 58, r: 1.4 }, { x: 246, y: 150, r: 1.1, opacity: 0.6 }]} width={CARD_W} />
        <View style={styles.jewel}>
          <Jewel gem={item.gem} kind={item.kind} metal={item.metal} size={150} />
        </View>
        <View style={styles.tags}>
          <RarityPill rarity={item.rarity} />
          <Text style={styles.day}>
            {advent.month} {item.day}
          </Text>
        </View>
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.name}>
          {item.name}
        </Text>
        <Text style={styles.designer}>{item.designer}</Text>
        <Hairline style={styles.hair} />
        <View style={styles.valueRow}>
          <Text style={styles.valueLabel}>Value</Text>
          <Text style={styles.value}>{formatDollars(item.value)}</Text>
        </View>
      </View>
    </View>
  );
}

function CardBack() {
  return (
    <View style={styles.face}>
      <VelvetFill colors={material.velvet} grainOpacity={0.3} />
      <View style={styles.backRim} />
      <View style={styles.backCenter}>
        <Text style={styles.backMark}>OV</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  stack: {
    width: CARD_W,
    height: CARD_H + 40,
  },
  card: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CARD_W,
    height: CARD_H,
    shadowColor: '#000000',
    shadowOpacity: 0.5,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 14 },
    borderRadius: 26,
  },
  face: {
    flex: 1,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: velvet.chipBorder,
  },
  art: {
    height: 214,
    overflow: 'hidden',
  },
  jewel: {
    position: 'absolute',
    top: 38,
    alignSelf: 'center',
  },
  tags: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  day: {
    ...sans('regular', 13),
    color: velvet.label,
  },
  copy: {
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  name: {
    ...serif(27, 'regular'),
    color: velvet.text,
    lineHeight: 32,
  },
  designer: {
    ...sans('regular', 14),
    color: velvet.label,
    marginTop: 2,
  },
  hair: {
    marginTop: 16,
    backgroundColor: velvet.surfaceBorder,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  valueLabel: {
    ...sans('regular', 13.5),
    color: velvet.label,
  },
  value: {
    ...serif(26, 'regular'),
    color: velvet.text,
    textShadowColor: 'rgba(255,255,255,0.25)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  backRim: {
    ...StyleSheet.absoluteFill,
    margin: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(188,214,252,0.22)',
  },
  backCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backMark: {
    ...serif(44, 'regular'),
    color: 'rgba(211,223,239,0.55)',
  },
  dotsRow: {
    marginTop: 6,
  },
});
