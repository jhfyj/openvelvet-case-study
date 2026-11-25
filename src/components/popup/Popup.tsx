import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type WithTimingConfig,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, popupThemes, radii, spacing, typography } from '@/theme/tokens';

import type { PopupConfig, PopupDismissOptions, PopupTheme } from './types';

const OPEN: WithTimingConfig = {
  duration: 280,
  easing: Easing.out(Easing.cubic),
};

const CLOSE: WithTimingConfig = {
  duration: 200,
  easing: Easing.in(Easing.cubic),
};

const DEFAULT_DISMISS: PopupDismissOptions = {
  backdrop: true,
  closeButton: true,
  swipe: true,
};

const SWIPE_DISTANCE = 120;
const SWIPE_VELOCITY = 900;

export type PopupProps = {
  config: PopupConfig;
  visible: boolean;
  /**
   * Id of this open. The exit callback sends it back so a newer open
   * is not cleared by an older close animation.
   */
  exitTicket: number;
  onClose: () => void;
  onExited: (exitTicket: number) => void;
  /** Called with the CTA action id. The popup stays open. */
  onCta?: (action: string) => void;
};

/**
 * Config-driven popup stub.
 * Open and close are animated, and the card can be dismissed from the backdrop,
 * a Close control, or a downward swipe. The visual design is unfinished on purpose.
 */
export function Popup({ config, visible, exitTicket, onClose, onExited, onCta }: PopupProps) {
  const insets = useSafeAreaInsets();
  const [failedId, setFailedId] = useState<string | null>(null);
  const imageFailed = failedId === config.id;

  const dismiss: PopupDismissOptions = {
    ...DEFAULT_DISMISS,
    ...config.dismiss,
  };

  const progress = useSharedValue(0);
  const dragY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      progress.value = withTiming(1, OPEN);
    } else {
      progress.value = withTiming(0, CLOSE, (finished) => {
        if (finished) runOnJS(onExited)(exitTicket);
      });
    }

    return () => cancelAnimation(progress);
  }, [visible, exitTicket, onExited, progress]);

  const pan = usePanGesture({
    enabled: dismiss.swipe,
    activeOffsetY: 12,
    failOffsetX: [-24, 24],
    onUpdate: (event) => {
      'worklet';
      dragY.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      'worklet';
      const shouldClose =
        !event.canceled &&
        (event.translationY > SWIPE_DISTANCE || event.velocityY > SWIPE_VELOCITY);
      if (shouldClose) {
        runOnJS(onClose)();
        return;
      }
      dragY.value = withTiming(0, { duration: 180 });
    },
  });

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { translateY: (1 - progress.value) * 28 + dragY.value },
      { scale: 0.96 + progress.value * 0.04 },
    ],
  }));

  useEffect(() => {
    if (!visible || typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return;
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);

  const theme: PopupTheme = { ...popupThemes.ivory, ...config.theme };
  const cta = config.cta;

  return (
    <View
      accessibilityViewIsModal
      pointerEvents="box-none"
      style={[
        styles.overlay,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
        },
      ]}
      testID="popup"
    >
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable
          accessibilityLabel={dismiss.backdrop ? 'Dismiss popup' : undefined}
          accessibilityRole={dismiss.backdrop ? 'button' : undefined}
          onPress={dismiss.backdrop ? onClose : undefined}
          style={styles.fill}
          testID="popup-backdrop"
        />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View
          collapsable={false}
          style={[styles.card, { backgroundColor: theme.background }, cardStyle]}
          testID="popup-card"
        >
          <LinearGradient
            colors={[theme.accent, theme.ctaBackground]}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.accent}
          />

          {dismiss.swipe ? <View style={[styles.grabber, { backgroundColor: theme.muted }]} /> : null}

          <View style={styles.headerRow}>
            <Text style={[styles.kicker, { color: theme.muted }]}>OpenVelvet</Text>
            {dismiss.closeButton ? (
              <Pressable
                accessibilityLabel="Close"
                accessibilityRole="button"
                hitSlop={12}
                onPress={onClose}
                testID="popup-close"
              >
                <Text style={[styles.closeLabel, { color: theme.accent }]}>Close</Text>
              </Pressable>
            ) : null}
          </View>

          {config.image ? (
            <View style={styles.imageFrame}>
              {imageFailed ? (
                <View style={styles.imageFallback}>
                  <Text style={styles.imageFallbackText}>{config.image.alt}</Text>
                </View>
              ) : (
                <Image
                  accessibilityLabel={config.image.alt}
                  contentFit="cover"
                  onError={() => setFailedId(config.id)}
                  source={config.image.source}
                  style={styles.image}
                />
              )}
            </View>
          ) : null}

          <Text style={[styles.title, { color: theme.foreground }]}>{config.title}</Text>
          <Text style={[styles.body, { color: theme.foreground }]}>{config.body}</Text>

          {cta ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onCta?.(cta.action)}
              style={({ pressed }) => [
                styles.cta,
                { backgroundColor: theme.ctaBackground },
                pressed && styles.pressed,
              ]}
              testID="popup-cta"
            >
              <Text style={[styles.ctaLabel, { color: theme.ctaForeground }]}>{cta.label}</Text>
            </Pressable>
          ) : null}

          <Text style={[styles.hint, { color: theme.muted }]}>
            {dismiss.swipe ? 'Swipe down to close' : 'Swipe to close is off for this one'}
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
  },
  fill: {
    flex: 1,
  },
  card: {
    borderRadius: radii.lg,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  accent: {
    height: 6,
    borderRadius: radii.pill,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.pill,
    opacity: 0.7,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  closeLabel: {
    fontSize: typography.size.label,
    lineHeight: typography.lineHeight.label,
  },
  imageFrame: {
    height: 168,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.line,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  imageFallbackText: {
    color: colors.muted,
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
    textAlign: 'center',
  },
  title: {
    fontFamily: typography.family.display,
    fontSize: typography.size.title,
    lineHeight: typography.lineHeight.title,
  },
  body: {
    fontSize: typography.size.body,
    lineHeight: typography.lineHeight.body,
  },
  cta: {
    borderRadius: radii.pill,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  ctaLabel: {
    fontSize: typography.size.label,
    lineHeight: typography.lineHeight.label,
  },
  pressed: {
    opacity: 0.8,
  },
  hint: {
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
    textAlign: 'center',
  },
});
