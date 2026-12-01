import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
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
  withDelay,
  withTiming,
  type SharedValue,
  type WithTimingConfig,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CircleButton, CloseIcon, GlossyButton } from '@/components/brand/Controls';
import { BoxReflection } from '@/components/brand/BoxReflection';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { FloatingJewelry, useJewelryOrbit } from '@/components/holiday/FloatingJewelry';
import { Snowflakes } from '@/components/holiday/Snowflakes';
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
const STAGE_H = 276;
const ART_W = 200;
const ART_ASPECT = 594 / 727;

/** Load-in timeline helpers. `seg` maps the shared 0..1 timeline onto one piece's window. */
function seg(v: number, a: number, b: number) {
  'worklet';
  return Math.min(1, Math.max(0, (v - a) / (b - a)));
}
/** Ease out (cubic). */
function ease(t: number) {
  'worklet';
  return 1 - Math.pow(1 - t, 3);
}
/** Ease out with a small overshoot, so the box and buttons settle instead of stopping dead. */
function settle(t: number) {
  'worklet';
  const c = 1.45;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}
/** Fade in while rising a few points. */
function rise(t: number, dy: number) {
  'worklet';
  const e = ease(t);
  return { opacity: e, transform: [{ translateY: (1 - e) * dy }] };
}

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
      <Animated.View style={[styles.backdrop, { backgroundColor: 'transparent' }, backdropStyle]}>
        {/* A soft blur of the app behind the popover, then the dim on top of it. */}
        <BlurView intensity={30} tint="dark" pointerEvents="none" style={StyleSheet.absoluteFill} />
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim ?? velvet.scrim }]}
        />
        {theme.atmosphere ? (
          <LinearGradient
            colors={[...theme.atmosphere] as [string, string, ...string[]]}
            locations={[0, 0.5, 1]}
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <Pressable
          accessibilityLabel={dismiss.backdrop ? 'Dismiss popup' : undefined}
          accessibilityRole={dismiss.backdrop ? 'button' : undefined}
          onPress={dismiss.backdrop ? onClose : undefined}
          style={styles.fill}
          testID="popup-backdrop"
        />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View collapsable={false} style={[styles.card, { backgroundColor: theme.background }, theme.border ? { borderColor: theme.border } : null, cardStyle]} testID="popup-card">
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
  const artTop = (STAGE_H - artH) / 2 + 10;
  const artBottom = artTop + artH;
  const ring = { cx: CARD_W / 2, cy: artBottom - 34, rx: 116, ry: 47 };
  const orbit = useJewelryOrbit();

  // Load-in (Jen, Nov 28): when the popover first appears, its pieces arrive one after
  // another on their own timeline instead of all at once with the card. The light blooms
  // open, the box drops onto it and settles, the snow starts, then the title, the line
  // under it, the Claim button and finally the close button. About 1.8s in all.
  const intro = useSharedValue(0);
  useEffect(() => {
    intro.value = withDelay(60, withTiming(1, { duration: 1800, easing: Easing.linear }));
    return () => cancelAnimation(intro);
  }, [intro]);

  // The light starts as a point at the middle of the ring and grows outward to full size
  // (Jen, Nov 28). Scaled about the ring's center: the shift keeps that point fixed
  // without relying on transform-origin.
  const ringShift = ring.cy - STAGE_H / 2;
  const lightStyle = useAnimatedStyle(() => {
    const t = ease(seg(intro.value, 0, 0.42));
    const s = 0.02 + 0.98 * t;
    return {
      opacity: ease(seg(intro.value, 0, 0.12)),
      transform: [{ translateY: ringShift * (1 - s) }, { scale: s }],
    };
  });
  const artStyle = useAnimatedStyle(() => {
    const t = seg(intro.value, 0.2, 0.56);
    return {
      opacity: ease(seg(intro.value, 0.2, 0.36)),
      transform: [{ translateY: (1 - settle(t)) * -30 }, { scale: 0.9 + ease(t) * 0.1 }],
    };
  });
  const snowStyle = useAnimatedStyle(() => ({ opacity: ease(seg(intro.value, 0.34, 0.85)) }));
  const titleStyle = useAnimatedStyle(() => rise(seg(intro.value, 0.42, 0.68), 14));
  const bodyStyle = useAnimatedStyle(() => rise(seg(intro.value, 0.5, 0.76), 12));
  const ctaStyle = useAnimatedStyle(() => {
    const t = seg(intro.value, 0.58, 0.86);
    return { opacity: ease(t), transform: [{ translateY: (1 - ease(t)) * 16 }, { scale: 0.95 + settle(t) * 0.05 }] };
  });
  const closeStyle = useAnimatedStyle(() => {
    const t = seg(intro.value, 0.72, 0.95);
    return { opacity: ease(t), transform: [{ scale: 0.55 + settle(t) * 0.45 }] };
  });

  return (
    <>
      <View style={styles.stage}>
        <LinearGradient
          colors={
            (theme.stage
              ? [...theme.stage]
              : ['#0A0F1D', '#16233A', '#2C4166', '#1A2840', theme.background]) as [string, string, ...string[]]
          }
          locations={[0, 0.3, 0.62, 0.86, 1]}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, lightStyle]}
        >
          <VelvetHalo
            width={CARD_W}
            height={STAGE_H}
            cx={ring.cx}
            cy={ring.cy}
            rx={ring.rx}
            ry={ring.ry}
            rim={config.halo === 'festive' ? undefined : theme.accent}
            tone={config.halo ?? 'velvet'}
            orb={config.ambient === 'snow' ? undefined : { x: CARD_W / 2 + 12, y: artTop - 16, r: 24 }}
            sparkles={[
              { x: 30, y: 40, r: 1.4 },
              { x: 300, y: 54, r: 1.5 },
              { x: 312, y: 86, r: 1.1, opacity: 0.6 },
              { x: 44, y: 150, r: 1.2, opacity: 0.6 },
            ]}
          />
        </Animated.View>
        {/* Soft fade where the stage meets the copy, so the glow melts out instead of
            stopping at a hard line. */}
        <LinearGradient
          colors={['transparent', (theme.stage ? theme.stage[theme.stage.length - 1] : theme.background) as string]}
          pointerEvents="none"
          style={styles.stageFade}
        />
        {config.floatingJewelry ? <FloatingJewelry layer="back" orbit={orbit} progress={progress} ring={ring} /> : null}
        <Animated.View style={[styles.art, { top: artTop, width: ART_W, height: artH }, artStyle]}>
          {config.image && !imageFailed ? (
            <BoxReflection source={config.image.source} width={ART_W} height={artH} inset={artH * 0.018} />
          ) : null}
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
        {config.floatingJewelry ? <FloatingJewelry layer="front" orbit={orbit} progress={progress} ring={ring} /> : null}
        {dismiss.swipe ? <View style={styles.grabber} /> : null}
      </View>

      {/* Snow over the whole card. This layer sits behind the copy and the button,
          so flakes falling past the button disappear behind it. */}
      {config.ambient === 'snow' ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip, styles.snowBack, snowStyle]} testID="popup-snow-back">
          <Snowflakes count={30} />
        </Animated.View>
      ) : null}

      <View style={[styles.copy, styles.copyLayer]}>
        <Animated.View style={titleStyle}>
          {config.eyebrow ? (
            <View style={styles.eyebrow}>
              <Text style={styles.eyebrowText}>{config.eyebrow}</Text>
            </View>
          ) : null}
          <Text style={[styles.title, { color: theme.foreground }]}>{config.title}</Text>
        </Animated.View>
        <Animated.View style={bodyStyle}>
          <Text style={[styles.body, { color: theme.muted }]}>{config.body}</Text>
        </Animated.View>
        {config.cta ? (
          <Animated.View style={[styles.cta, ctaStyle]}>
            <GlossyButton
              label={config.cta.label}
              onPress={() => onCta?.(config.cta?.action ?? '')}
              height={52}
              tone={theme.ctaTone}
              testID="popup-cta"
            />
          </Animated.View>
        ) : null}
      </View>

      {/* A sparser front layer drifts over everything, so some flakes cross in front of the button. */}
      {config.ambient === 'snow' ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip, styles.snowFront, snowStyle]} testID="popup-snow-front">
          <Snowflakes count={9} seed={57} />
        </Animated.View>
      ) : null}

      {dismiss.closeButton ? (
        <Animated.View style={[styles.close, styles.closeLayer, closeStyle]}>
          <CircleButton
            label="Close"
            onPress={onClose}
            size={34}
            style={theme.ctaTone === 'festive' ? styles.closeFestive : null}
            testID="popup-close"
          >
            <CloseIcon color={theme.ctaTone === 'festive' ? '#FFE8E4' : undefined} />
          </CircleButton>
        </Animated.View>
      ) : null}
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
  stageFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 30,
  },
  clip: {
    overflow: 'hidden',
  },
  /** Layering inside the card: stage, back snow, copy + button, front snow, close. */
  snowBack: {
    zIndex: 1,
  },
  copyLayer: {
    zIndex: 2,
  },
  snowFront: {
    zIndex: 3,
  },
  closeLayer: {
    zIndex: 4,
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
  /** Red velvet close button for the holiday popover, matching the Claim button. */
  closeFestive: {
    backgroundColor: 'rgba(120, 18, 32, 0.82)',
    borderColor: 'rgba(255, 176, 170, 0.38)',
    shadowColor: '#E0303F',
    shadowOpacity: 0.45,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  copy: {
    paddingHorizontal: 22,
    paddingTop: 6,
    paddingBottom: 22,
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
