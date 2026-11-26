import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAdvent } from '@/advent/AdventContext';
import { CircleButton, CloseIcon, GlossyButton } from '@/components/brand/Controls';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { advent, remainingPrice } from '@/content/advent';
import { formatDollars } from '@/content/tiers';
import { sans, serif } from '@/theme/type';
import { velvet } from '@/theme/velvet';

import { DropRates } from './Parts';
import { TiltedCalendar } from './TiltedCalendar';

const STAGE_H = 400;

/**
 * Launch popup for the advent drop. A full-height sheet: the calendar settles onto its light,
 * then the copy, drop rates and the two ways to buy. Closes from the round button,
 * a swipe down, the dimmed strip above it, or Escape on web.
 */
export function AdventTakeover({
  visible,
  onClose,
  onExited,
  onOpenToday,
  onOpenAll,
}: {
  visible: boolean;
  onClose: () => void;
  onExited: () => void;
  onOpenToday: () => void;
  onOpenAll: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const sheetW = Math.min(width, 393);
  const { opened, isOpened, today } = useAdvent();
  const progress = useSharedValue(0);
  const dragY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      progress.value = withTiming(1, { duration: 620, easing: Easing.bezier(0.16, 1, 0.3, 1) });
    } else {
      progress.value = withTiming(0, { duration: 260, easing: Easing.in(Easing.cubic) }, (done) => {
        if (done) runOnJS(onExited)();
      });
    }
    return () => cancelAnimation(progress);
  }, [visible, onExited, progress]);

  useEffect(() => {
    if (!visible || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);

  const pan = usePanGesture({
    activeOffsetY: 12,
    failOffsetX: [-24, 24],
    onUpdate: (event) => {
      'worklet';
      dragY.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      'worklet';
      if (!event.canceled && (event.translationY > 130 || event.velocityY > 900)) {
        runOnJS(onClose)();
        return;
      }
      dragY.value = withTiming(0, { duration: 200 });
    },
  });

  const backdrop = useAnimatedStyle(() => ({
    opacity: progress.value * (1 - Math.min(dragY.value / 500, 0.6)),
  }));
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * 860 + dragY.value }],
  }));
  // The calendar drops onto its light a beat after the sheet lands.
  const art = useAnimatedStyle(() => {
    const t = interpolate(progress.value, [0.45, 1], [0, 1], 'clamp');
    return { opacity: t, transform: [{ translateY: (1 - t) * -26 }, { scale: 0.92 + t * 0.08 }] };
  });
  const light = useAnimatedStyle(() => ({ opacity: interpolate(progress.value, [0.3, 0.9], [0, 1], 'clamp') }));
  const copy = useAnimatedStyle(() => {
    const t = interpolate(progress.value, [0.6, 1], [0, 1], 'clamp');
    return { opacity: t, transform: [{ translateY: (1 - t) * 14 }] };
  });

  const todayDone = isOpened(today);
  const allDone = opened.size >= 24;
  const rest = remainingPrice(opened.size);

  return (
    <View accessibilityViewIsModal pointerEvents="box-none" style={styles.overlay} testID="advent-popup">
      <Animated.View style={[styles.backdrop, backdrop]}>
        <Pressable accessibilityLabel="Dismiss popup" accessibilityRole="button" onPress={onClose} style={styles.fill} />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View collapsable={false} style={[styles.sheet, { width: sheetW, marginTop: insets.top + 34 }, sheet]}>
          <LinearGradient
            colors={['#0A0F1D', '#121C31', '#22355A', '#2C4473', '#16223A', '#0B1122', '#080C16']}
            locations={[0, 0.14, 0.27, 0.36, 0.45, 0.6, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.stage}>
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, light]}>
              <VelvetHalo
                cx={sheetW / 2}
                cy={STAGE_H - 76}
                height={STAGE_H}
                orb={{ x: sheetW / 2 + 70, y: 60, r: 26 }}
                rx={142}
                ry={52}
                sparkles={[
                  { x: 34, y: 58, r: 1.5 },
                  { x: sheetW - 40, y: 92, r: 1.4 },
                  { x: sheetW - 56, y: 132, r: 1.1, opacity: 0.6 },
                  { x: 52, y: 196, r: 1.2, opacity: 0.6 },
                ]}
                width={sheetW}
              />
            </Animated.View>
            <Animated.View style={[styles.art, art]}>
              <TiltedCalendar boxHeight={STAGE_H - 76 - 22 + 6} maxHeight={268} width={260} />
            </Animated.View>
            <View style={styles.grabber} />
            <CircleButton label="Close" onPress={onClose} size={32} style={styles.close} testID="advent-popup-close">
              <CloseIcon />
            </CircleButton>
          </View>

          <Animated.View style={[styles.copy, copy, { paddingBottom: Math.max(insets.bottom, 18) }]}>
            <View style={styles.eyebrow}>
              <Text style={styles.eyebrowText}>Holiday drop · Dec 1 to 24</Text>
            </View>
            <Text style={styles.title}>The {advent.name}</Text>
            <Text style={styles.body}>24 drawers. A designer piece behind every one.</Text>

            <DropRates compact />

            <View style={styles.buttonRow}>
              <GlossyButton
                detail={todayDone ? undefined : formatDollars(advent.pricePerDay)}
                disabled={allDone}
                height={56}
                label={todayDone ? 'See today’s' : 'Open Today’s'}
                onPress={onOpenToday}
                style={styles.half}
                testID="open-today"
              />
              <Pressable
                accessibilityRole="button"
                onPress={onOpenAll}
                style={({ pressed }) => [styles.secondary, styles.half, pressed && styles.pressed]}
                testID="open-all"
              >
                <Text numberOfLines={1} style={styles.secondaryText}>{allDone ? 'See all 24' : 'Open all 24'}</Text>
                {allDone ? null : <Text style={styles.secondaryPrice}>{formatDollars(rest)}</Text>}
              </Pressable>
            </View>
            <Text style={styles.hint}>
              {formatDollars(advent.pricePerDay)} a drawer, or {formatDollars(advent.priceAllPerDay)} each when you open the rest at once
            </Text>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: velvet.scrim,
  },
  fill: {
    flex: 1,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: velvet.surfaceBorder,
  },
  stage: {
    height: STAGE_H,
  },
  art: {
    position: 'absolute',
    top: 22,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  grabber: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  close: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  copy: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'flex-end',
  },
  eyebrow: {
    alignSelf: 'center',
    height: 26,
    paddingHorizontal: 12,
    borderRadius: 13,
    backgroundColor: velvet.surface,
    borderWidth: 1,
    borderColor: velvet.surfaceBorder,
    justifyContent: 'center',
  },
  eyebrowText: {
    ...sans('regular', 13),
    color: velvet.label,
  },
  title: {
    ...serif(36, 'regular'),
    color: velvet.text,
    textAlign: 'center',
    lineHeight: 42,
    marginTop: 10,
  },
  body: {
    ...sans('regular', 15.5),
    color: velvet.label,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  half: {
    flex: 1,
    alignSelf: 'auto',
  },
  secondary: {
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: velvet.chipBorderStrong,
    backgroundColor: velvet.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    ...sans('medium', 16),
    lineHeight: 19,
    color: velvet.text,
  },
  secondaryPrice: {
    ...sans('regular', 13),
    lineHeight: 16,
    color: velvet.accent,
  },
  hint: {
    ...sans('regular', 12),
    color: velvet.muted,
    textAlign: 'center',
    marginTop: 10,
  },
  pressed: {
    opacity: 0.72,
  },
});
