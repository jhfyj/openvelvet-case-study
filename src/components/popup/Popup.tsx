import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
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
  type SharedValue,
  type WithTimingConfig,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CircleButton, CloseIcon, GlossyButton } from '@/components/brand/Controls';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { Snow } from '@/components/holiday/Snow';
import { sans, serif } from '@/theme/type';
import { popupThemes, spacing } from '@/theme/tokens';
import { velvet } from '@/theme/velvet';

import type { PopupConfig, PopupDismissOptions, PopupTheme } from './types';

const OPEN: WithTimingConfig = {
  duration: 420,
  easing: Easing.bezier(0.2, 0.9, 0.25, 1),
};

const CLOSE: WithTimingConfig = {
  duration: 220,
  easing: Easing.in(Easing.cubic),
};

const DEFAULT_DISMISS: PopupDismissOptions = {
  backdrop: true,
  closeButton: true,
  swipe: true,
};

const SWIPE_DISTANCE = 120;
const SWIPE_VELOCITY = 900;

/** Art stage inside the card. The box sits on the same lit platform as the home screen. */
const CARD_W = 340;
const STAGE_H = 232;
const ART_W = 196;
const ART_ASPECT = 554 / 727;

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
 * Config-driven popup.
 * Opens with the card rising and the box settling onto its light a beat later.
 * Closes from the backdrop, the round close button, a downward swipe, or Escape on web,
 * each one switchable per campaign.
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
    opacity: progress.value * (1 - Math.min(dragY.value / 400, 0.5)),
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.4, 1], [0, 1, 1]),
    transform: [
      { translateY: (1 - progress.value) * 44 + dragY.value },
      { scale: 0.94 + progress.value * 0.06 },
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

  const theme: PopupTheme = { ...popupThemes.midnight, ...config.theme };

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
        <Animated.View collapsable={false} style={[styles.card, { backgroundColor: theme.background }, cardStyle]} testID="popup-card">
          {config.variant === 'campaign' ? (
            <CampaignBody
              config={config}
              dismiss={dismiss}
              imageFailed={imageFailed}
              onClose={onClose}
              onCta={onCta}
              onImageError={() => setFailedId(config.id)}
              progress={progress}
              theme={theme}
            />
          ) : (
            <StandardBody config={config} dismiss={dismiss} onClose={onClose} onCta={onCta} theme={theme} />
          )}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

function CampaignBody({
  config,
  theme,
  dismiss,
  imageFailed,
  progress,
  onClose,
  onCta,
  onImageError,
}: {
  config: PopupConfig;
  theme: PopupTheme;
  dismiss: PopupDismissOptions;
  imageFailed: boolean;
  progress: SharedValue<number>;
  onClose: () => void;
  onCta?: (action: string) => void;
  onImageError: () => void;
}) {
  const artH = ART_W * ART_ASPECT;
  const artTop = (STAGE_H - artH) / 2 + 6;
  const artBottom = artTop + artH;

  // The box drops onto its light a beat after the card arrives.
  const artStyle = useAnimatedStyle(() => {
    const t = interpolate(progress.value, [0.25, 1], [0, 1], 'clamp');
    return {
      opacity: t,
      transform: [{ translateY: (1 - t) * -18 }, { scale: 0.9 + t * 0.1 }],
    };
  });
  const lightStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.1, 0.8], [0, 1], 'clamp'),
  }));

  return (
    <>
      <View style={styles.stage}>
        <LinearGradient
          colors={['#0A0F1D', '#16233A', '#2C4166', '#1A2840', theme.background]}
          locations={[0, 0.3, 0.62, 0.86, 1]}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, lightStyle]}>
          <VelvetHalo
            width={CARD_W}
            height={STAGE_H}
            cx={CARD_W / 2}
            cy={artBottom - 33}
            rx={114}
            ry={46}
            rim={theme.accent}
            orb={config.ambient === 'snow' ? undefined : { x: CARD_W / 2 + 12, y: artTop - 16, r: 24 }}
            sparkles={[
              { x: 30, y: 40, r: 1.4 },
              { x: 300, y: 54, r: 1.5 },
              { x: 312, y: 86, r: 1.1, opacity: 0.6 },
              { x: 44, y: 150, r: 1.2, opacity: 0.6 },
            ]}
          />
        </Animated.View>
        {config.ambient === 'snow' ? (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
            <Snow count={18} />
          </View>
        ) : null}
        <Animated.View style={[styles.art, { top: artTop, width: ART_W, height: artH }, artStyle]}>
          {config.image && !imageFailed ? (
            <Image
              accessibilityLabel={config.image.alt}
              contentFit="contain"
              onError={onImageError}
              source={config.image.source}
              style={StyleSheet.absoluteFill}
            />
          ) : config.image ? (
            <Text style={styles.fallback}>{config.image.alt}</Text>
          ) : null}
        </Animated.View>
        {dismiss.swipe ? <View style={styles.grabber} /> : null}
        {dismiss.closeButton ? (
          <CircleButton label="Close" onPress={onClose} size={32} style={styles.close} testID="popup-close">
            <CloseIcon />
          </CircleButton>
        ) : null}
      </View>

      <View style={styles.copy}>
        {config.eyebrow ? (
          <View style={styles.eyebrow}>
            <Text style={styles.eyebrowText}>{config.eyebrow}</Text>
          </View>
        ) : null}
        <Text style={[styles.title, { color: theme.foreground }]}>{config.title}</Text>
        <Text style={[styles.body, { color: theme.muted }]}>{config.body}</Text>
        {config.cta ? (
          <GlossyButton
            label={config.cta.label}
            onPress={() => onCta?.(config.cta?.action ?? '')}
            height={52}
            style={styles.cta}
            testID="popup-cta"
          />
        ) : null}
        {!dismiss.closeButton && !dismiss.backdrop && !dismiss.swipe ? null : (
          <Text style={styles.hint}>{dismiss.swipe ? 'Swipe down to close' : 'Tap outside to close'}</Text>
        )}
      </View>
    </>
  );
}

function StandardBody({
  config,
  theme,
  dismiss,
  onClose,
  onCta,
}: {
  config: PopupConfig;
  theme: PopupTheme;
  dismiss: PopupDismissOptions;
  onClose: () => void;
  onCta?: (action: string) => void;
}) {
  return (
    <View style={styles.standard}>
      <View style={styles.standardHeader}>
        <Text style={styles.kicker}>OpenVelvet</Text>
        {dismiss.closeButton ? (
          <CircleButton label="Close" onPress={onClose} size={30} testID="popup-close">
            <CloseIcon size={11} />
          </CircleButton>
        ) : null}
      </View>
      <Text style={[styles.title, styles.left, { color: theme.foreground }]}>{config.title}</Text>
      <Text style={[styles.body, styles.left, { color: theme.muted }]}>{config.body}</Text>
      {config.cta ? (
        <GlossyButton label={config.cta.label} onPress={() => onCta?.(config.cta?.action ?? '')} height={52} testID="popup-cta" />
      ) : null}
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
    backgroundColor: velvet.scrim,
  },
  fill: {
    flex: 1,
  },
  card: {
    width: '100%',
    maxWidth: CARD_W,
    alignSelf: 'center',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: velvet.surfaceBorder,
    shadowColor: '#000000',
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 18 },
  },
  stage: {
    height: STAGE_H,
    overflow: 'hidden',
  },
  clip: {
    overflow: 'hidden',
  },
  art: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    ...sans('regular', 13),
    color: velvet.label,
    textAlign: 'center',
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
    top: 14,
    right: 14,
  },
  copy: {
    paddingHorizontal: 22,
    paddingTop: 4,
    paddingBottom: 18,
    alignItems: 'stretch',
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
    marginBottom: 12,
  },
  eyebrowText: {
    ...sans('regular', 13),
    color: velvet.label,
  },
  title: {
    ...serif(28, 'regular'),
    lineHeight: 33,
    textAlign: 'center',
  },
  body: {
    ...sans('regular', 15.5),
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
  },
  cta: {
    marginTop: 22,
  },
  hint: {
    ...sans('regular', 12),
    color: velvet.muted,
    textAlign: 'center',
    marginTop: 12,
  },
  left: {
    textAlign: 'left',
  },
  standard: {
    padding: 22,
    gap: 4,
  },
  standardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  kicker: {
    ...serif(18, 'regular'),
    color: velvet.label,
  },
});
