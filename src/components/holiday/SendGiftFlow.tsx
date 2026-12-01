import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { PixelRatio, Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, interpolateColor, runOnJS, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import { BackIcon, CircleButton, CloseIcon, GlossyButton } from '@/components/brand/Controls';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { BoxReflection } from '@/components/brand/BoxReflection';
import { Snowflakes } from '@/components/holiday/Snowflakes';
import type { BoxTier } from '@/content/tiers';
import { scheduleChip } from '@/components/holiday/ScheduleSendSheet';
import { useGiftFlow, type GiftSchedule, type Paper } from '@/gift/GiftFlowContext';
import { sans, serif } from '@/theme/type';

/**
 * The app's existing send flow (Your gift is ready > Choose a recipient > Gift sent), brought into
 * the holiday Choose a gift flow and restyled in the same red room. Steps, copy and rules follow
 * the live app: pick how long they have to claim it, pick a person or send a link, and the
 * reveal belongs to the recipient. "Send later" opens the same Schedule send sheet as Choose a gift.
 */

const FRAME = 393;
export const RULE = '#5A131F'; // every divider in the holiday gift flow uses this one solid red
/** Exactly one or two whole screen pixels, so no divider lands between pixels and draws thicker or brighter than the rest. */
export const RULE_H = Math.max(1, Math.round(PixelRatio.get())) / PixelRatio.get();
const BLUSH = '#FFF4F2';
const MUTED = '#C99BA0';
const ROOM = ['#0E0408', '#14050A', '#22070E', '#3A0C15', '#5E1520', '#2A0A12', '#0D0407', '#0B0306'] as const;
const ROOM_AT = [0, 0.1, 0.16, 0.24, 0.34, 0.46, 0.56, 1] as const;

export type ClaimWindow = 1 | 7 | 30;
export type Recipient = { handle: string; name: string; relation: string; tint: [string, string] };
export type SendResult = { kind: 'person'; to: Recipient } | { kind: 'link' };

/** Dummy people for the case study. */
export const PEOPLE: Recipient[] = [
  { handle: 'maria.lin', name: 'Maria Lin', relation: 'You follow each other', tint: ['#E6A9A1', '#9C4A52'] },
  { handle: 'theo', name: 'Theo Park', relation: 'You follow them', tint: ['#A7B8D6', '#4E6390'] },
  { handle: 'avery.k', name: 'Avery Kim', relation: 'You follow each other', tint: ['#D9C29A', '#8C6A3A'] },
  { handle: 'sasha', name: 'Sasha Ivanova', relation: 'Follows you', tint: ['#B9D1C0', '#4D7A62'] },
  { handle: 'jun.w', name: 'Jun Wei', relation: 'You follow each other', tint: ['#C9B2D9', '#6D4E8C'] },
];

// ---------------------------------------------------------------- pages over Choose a gift

/**
 * Time limit picker that lives in the Choose a gift row (Jen, Dec 1: "Your gift is ready" is folded
 * into Choose a gift, so the 1 / 7 / 30 day claim window sits on the line where Schedule send was).
 */
const SEG_W = 66; // every option is the same width so the thumb can glide between them
const SEG_PAD = 3;
const SEG_DAYS = [1, 7, 30] as const;

export function ClaimSegment({ value, onChange }: { value: ClaimWindow | null; onChange: (w: ClaimWindow) => void }) {
  const idx = value == null ? -1 : SEG_DAYS.indexOf(value);
  // Thumb position in segments (0, 1, 2). It glides on a soft spring and stretches a touch while moving.
  const pos = useSharedValue(Math.max(idx, 0));
  const shown = useSharedValue(idx < 0 ? 0 : 1);
  const stretch = useSharedValue(1);
  useEffect(() => {
    if (idx < 0) {
      shown.value = withTiming(0, { duration: 160 });
      return;
    }
    if (shown.value === 0) {
      pos.value = idx; // first pick: appear in place rather than sliding in from the left
      shown.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
      return;
    }
    const jump = Math.abs(idx - pos.value);
    if (jump > 0.01) {
      stretch.value = withSequence(
        withTiming(1 + 0.1 * jump, { duration: 110, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 16, stiffness: 260 }),
      );
    }
    pos.value = withSpring(idx, { damping: 22, stiffness: 240, mass: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const thumbStyle = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateX: pos.value * SEG_W }, { scaleX: stretch.value }, { scale: 0.92 + 0.08 * shown.value }],
  }));

  return (
    <View style={styles.rowSegment}>
      {/* Recessed track: a little darker at the top, like a groove cut into the velvet. */}
      <LinearGradient
        colors={['rgba(0,0,0,0.38)', 'rgba(0,0,0,0.12)', 'rgba(255,220,214,0.04)']}
        locations={[0, 0.45, 1]}
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderRadius: 18 }]}
      />
      <Animated.View pointerEvents="none" style={[styles.segThumb, thumbStyle]}>
        <LinearGradient colors={['#C9404E', '#9E1E2E', '#7A1422', '#8E1B2B']} locations={[0, 0.45, 0.8, 1]} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={['rgba(255,236,232,0.42)', 'rgba(255,236,232,0)']}
          locations={[0, 0.55]}
          style={[StyleSheet.absoluteFill, { bottom: '45%' }]}
        />
      </Animated.View>
      {SEG_DAYS.map((d, i) => (
        <SegOption d={d} i={i} key={d} onPress={() => onChange(d)} pos={pos} selected={value === d} shown={shown} />
      ))}
    </View>
  );
}

function SegOption({
  d,
  i,
  pos,
  shown,
  selected,
  onPress,
}: {
  d: ClaimWindow;
  i: number;
  pos: SharedValue<number>;
  shown: SharedValue<number>;
  selected: boolean;
  onPress: () => void;
}) {
  const press = useSharedValue(1);
  // The label brightens as the thumb arrives under it, so the colour change rides along with the slide.
  const textStyle = useAnimatedStyle(() => {
    const near = Math.max(0, 1 - Math.abs(pos.value - i)) * shown.value;
    return {
      color: interpolateColor(near, [0, 1], ['#C99BA0', '#FFF6F4']),
      transform: [{ scale: press.value }],
    };
  });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      onPressIn={() => {
        press.value = withTiming(0.94, { duration: 90 });
      }}
      onPressOut={() => {
        press.value = withSpring(1, { damping: 14, stiffness: 320 });
      }}
      style={styles.rowSegBtn}
      testID={`claim-${d}`}
    >
      <Animated.Text style={[styles.rowSegText, selected && styles.rowSegTextOn, textStyle]}>{d === 1 ? '1 day' : `${d} days`}</Animated.Text>
    </Pressable>
  );
}

export function SendPages({
  step,
  box,
  schedule,
  result,
  onDone,
}: {
  step: 'choose' | 'sent';
  box: BoxTier;
  schedule: GiftSchedule | null;
  result: SendResult | null;
  onDone: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { paper, note } = useGiftFlow();
  // The envelope only comes along when they actually wrote a note (Jen, Dec 1).
  const hasNote = note.trim().length > 0;
  const { width: ww } = useWindowDimensions();
  const fw = Math.min(ww, FRAME);
  const topBand = insets.top > 0 ? insets.top : 54;

  // Gift sent fades up straight over Choose a gift (the old "Your gift is ready" page is folded in).
  const done = useSharedValue(step === 'sent' ? 1 : 0);
  const [shown, setShown] = useState(step !== 'choose');
  useEffect(() => {
    if (step === 'choose') {
      done.value = withTiming(0, { duration: 260 }, (f) => {
        if (f) runOnJS(setShown)(false);
      });
    } else {
      setShown(true);
      done.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const pageStyle = useAnimatedStyle(() => ({ opacity: done.value }));
  const sentStyle = useAnimatedStyle(() => ({ opacity: done.value, transform: [{ translateY: (1 - done.value) * 18 }] }));
  const sentBox = useAnimatedStyle(() => ({ transform: [{ scale: 0.92 + 0.08 * done.value }, { translateY: (1 - done.value) * 10 }] }));

  if (!shown) return null;

  const boxW = 210 * (fw / FRAME);
  const boxH = boxW * (594 / 727);
  const STAGE = 290;
  // Gift sent: the envelope lies off to the left with the box on its corner, so the box steps
  // right and the pair (box + envelope) reads as one centered group. The ring follows the box.
  // With no note there's no envelope, so the box stays dead center (Jen, Dec 1).
  const sentShift = step === 'sent' && hasNote ? boxW * 0.2 : 0;
  const halo = (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <VelvetHalo cx={fw / 2 + sentShift} cy={STAGE / 2 + boxH / 2 - 42} height={STAGE} rx={128} ry={48} tone="festive" width={fw} />
    </View>
  );
  const sentTo = result?.kind === 'person' ? result.to.handle : null;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.page, pageStyle]} testID="send-pages">
      <LinearGradient colors={[...ROOM]} locations={[...ROOM_AT]} style={StyleSheet.absoluteFill} />
      <Snowflakes count={26} seed={71} />

      {/* Gift sent */}
      {step === 'sent' && result ? (
        <Animated.View style={[StyleSheet.absoluteFill, sentStyle]} testID="gift-sent">
          <View style={{ height: topBand }} />
          <View style={styles.header}>
            <View style={{ width: 34 }} />
            <Text style={styles.headerTitle}>{result.kind === 'link' ? 'Gift link ready' : schedule ? 'Gift scheduled' : 'Gift sent'}</Text>
            <View style={{ width: 34 }} />
          </View>
          <View style={[styles.stage, { height: STAGE + 20 }]}>
            {halo}
            <Animated.View style={[sentBox, { marginLeft: sentShift * 2 }]}>
              {/* The sealed note travels with the gift: the closed envelope, in the card color they
                  picked, lying on the floor to the left with the box resting on one corner. */}
              {/* Floor reflections (Jen, Dec 1): the box mirrors under its base like on the home
                  screen, and the envelope mirrors under its front edges. Both sit under the paper. */}
              <BoxReflection height={boxH} inset={boxH * 0.018} source={box.image} strength={0.4} width={boxW} />
              {hasNote ? (
                <>
                  <SentEnvelope boxW={boxW} boxH={boxH} paper={paper} reflection />
                  <SentEnvelope boxW={boxW} boxH={boxH} paper={paper} />
                </>
              ) : null}
              <Image contentFit="contain" source={box.image} style={{ width: boxW, height: boxH, marginBottom: 30 }} />
            </Animated.View>
          </View>
          {result.kind === 'person' ? (
            <View style={styles.avatars}>
              <Avatar size={52} tint={['#E5333F', '#5A101A']} />
              <View style={{ marginLeft: -12 }}>
                <Avatar letter={result.to.name[0]} size={52} tint={result.to.tint} />
              </View>
            </View>
          ) : (
            <View style={styles.linkBadge}>
              <LinkIcon size={22} />
            </View>
          )}
          <View style={styles.copy}>
            <Text style={styles.big}>{sentTo ? (schedule ? `Set for ${sentTo}` : `On its way to ${sentTo}`) : 'Share your link'}</Text>
            <Text style={styles.sub}>
              {sentTo
                ? schedule
                  ? `It goes out ${schedule.label}. The reveal belongs to them, you’ll see what they got once they open it.`
                  : `We’ve let ${sentTo} know. The reveal belongs to them, you’ll see what they got once they open it.`
                : 'Anyone with the link can claim this gift. The first to claim it receives it.'}
            </Text>
          </View>
          <View style={{ flex: 1 }} />
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 18), gap: 12 }]}>
            {sentTo ? (
              <>
                <GlossyButton height={55} label="Done" onPress={onDone} testID="sent-done" tone="festive" />
                <QuietButton label={`View ${sentTo}’s profile`} onPress={() => {}} testID="view-profile" />
              </>
            ) : (
              <>
                <CopyLinkButton />
                <QuietButton label="Done" onPress={onDone} testID="sent-done" />
              </>
            )}
          </View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

/** Same matte paper envelopes as the note sheet (closed flap, seen from the back). */
const SENT_ENVELOPES: Record<Paper, number> = {
  blush: require('../../../assets/holiday/envelope-blush.png'),
  sage: require('../../../assets/holiday/envelope-sage.png'),
  midnight: require('../../../assets/holiday/envelope-midnight.png'),
  ivory: require('../../../assets/holiday/envelope-ivory.png'),
};

function SentEnvelope({ boxW, boxH, paper, reflection = false }: { boxW: number; boxH: number; paper: Paper; reflection?: boolean }) {
  // Lying flat on the floor, off to the left, with the box sitting on its upper-right corner
  // (Jen's Dec 1 sketch). Turned 45deg so its edges run parallel to the octagon's corner facets,
  // and squashed as much as the box's base is foreshortened, so both sit on one floor.
  const FLOOR = 0.56; // box art: the base's corner facets drop ~0.56px per px across
  // Turned less than a full 45deg (Jen, Dec 1) so the front edge runs closer to parallel with the
  // bottom of the box, while the floor foreshortening stays the same.
  const TURN = 32;
  const t = (TURN * Math.PI) / 180;
  const span = boxW * 1.1; // width of the envelope on screen
  const w = span / (Math.cos(t) + (591 / 756) * Math.sin(t));
  const h = w * (591 / 756);
  const cx = boxW * 0.5 - boxW * 0.4;
  const cy = boxH * 0.93;
  if (reflection) {
    // A flat letter on a glossy floor mirrors straight down into itself, so all that shows is a
    // thin glint riding just under its two front edges (Jen, Dec 1). Copies of the envelope sit
    // behind it, nudged down a few px, each fainter than the last, then softened, so the sliver
    // hugs the edge and fades out downward instead of hanging off as a second diamond.
    const layers = [
      { dy: 2.5, alpha: 0.38 },
      { dy: 5, alpha: 0.2 },
      { dy: 8, alpha: 0.09 },
    ];
    return (
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, edgeSoften()]} testID="sent-envelope-reflection">
        {layers.map(({ dy, alpha }) => (
          <View
            key={dy}
            style={{
              position: 'absolute',
              width: w,
              height: h,
              left: cx - w / 2,
              top: cy - h / 2,
              borderRadius: 4,
              overflow: 'hidden',
              opacity: alpha,
              transform: [{ translateY: dy }, { scaleY: FLOOR }, { rotate: `${-TURN}deg` }],
            }}
          >
            <Image contentFit="fill" source={SENT_ENVELOPES[paper] ?? SENT_ENVELOPES.blush} style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(60,8,16,0.3)' }]} />
          </View>
        ))}
      </View>
    );
  }
  // Box shadow on the paper, in screen space: a pool centered under the box's footprint, a bit
  // wider than the base so its soft edge spills onto the envelope's covered corner.
  const SW = boxW * 2.6;
  const SH = boxH * 2.2;
  const shX = boxW * 0.47 - cx + SW / 2;
  const shY = boxH * 0.88 - cy + SH / 2;
  const shRx = boxW * 0.72;
  const shRy = boxH * 0.27;
  return (
    <View
      pointerEvents="none"
      style={[
        styles.sentEnvelope,
        {
          width: w,
          height: h,
          left: cx - w / 2,
          top: cy - h / 2,
          transform: [{ scaleY: FLOOR }, { rotate: `${-TURN}deg` }],
        },
      ]}
      testID="sent-envelope"
    >
      <Image contentFit="fill" source={SENT_ENVELOPES[paper] ?? SENT_ENVELOPES.blush} style={StyleSheet.absoluteFill} />
      {/* Floor light: the far corner falls into shadow so it reads as lying down, not standing up. */}
      <LinearGradient
        colors={['rgba(20,2,6,0.35)', 'rgba(20,2,6,0)', 'rgba(20,2,6,0.1)']}
        end={{ x: 0, y: 1 }}
        locations={[0, 0.55, 1]}
        start={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      {/* The box's shadow falling onto the paper (Jen, Dec 1). Drawn in screen space (this layer
          undoes the envelope's floor squash and turn), clipped to the envelope, so it is a soft
          dark pool around the box's base that only shows where it lands on the letter. */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: w / 2 - SW / 2,
          top: h / 2 - SH / 2,
          width: SW,
          height: SH,
          transform: [{ rotate: `${TURN}deg` }, { scaleY: 1 / FLOOR }],
        }}
      >
        <Svg height={SH} width={SW}>
          <Defs>
            {/* Sized to the ellipse itself (bounding-box units), so the fade reaches zero exactly at its rim on web too. */}
            <RadialGradient cx="50%" cy="50%" fx="50%" fy="50%" id="box-shadow-on-envelope" r="50%">
              {/* Blended out (Jen, Dec 1): darkest under the base, then a long smooth falloff with no plateau or rim. */}
              <Stop offset="0" stopColor="#2A0509" stopOpacity={0.55} />
              <Stop offset="0.5" stopColor="#2A0509" stopOpacity={0.42} />
              <Stop offset="0.68" stopColor="#2A0509" stopOpacity={0.26} />
              <Stop offset="0.82" stopColor="#2A0509" stopOpacity={0.12} />
              <Stop offset="0.93" stopColor="#2A0509" stopOpacity={0.04} />
              <Stop offset="1" stopColor="#2A0509" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={shX} cy={shY} fill="url(#box-shadow-on-envelope)" rx={shRx} ry={shRy} />
        </Svg>
      </View>
    </View>
  );
}

/** Web: soften the envelope's edge glint so its stepped copies melt into one fading sliver. */
function edgeSoften() {
  if (Platform.OS !== 'web') return null;
  return { filter: 'blur(1.4px)' } as object;
}

function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  return (
    <GlossyButton
      height={55}
      label={copied ? 'Link copied' : 'Copy link'}
      onPress={() => {
        if (Platform.OS === 'web' && typeof navigator !== 'undefined') navigator.clipboard?.writeText('https://openvelvet.app/gift/demo-holiday-box').catch(() => {});
        setCopied(true);
      }}
      testID="copy-link"
      tone="festive"
    />
  );
}

// ---------------------------------------------------------------- Choose a recipient sheet

export function RecipientSheet({
  visible,
  suggested,
  scheduled,
  onClose,
  onSend,
}: {
  visible: boolean;
  /** The "To" name from the note, if any: that person starts selected. */
  suggested: string;
  scheduled: boolean;
  onClose: () => void;
  onSend: (result: SendResult) => void;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const sheetW = Math.min(width, FRAME);
  const top = insets.top > 0 ? insets.top : 54;
  const sheetH = height - top - 24;

  const [mounted, setMounted] = useState(visible);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      const first = suggested.trim().toLowerCase().split(/\s+/)[0];
      const match = first ? PEOPLE.find((p) => p.name.toLowerCase().startsWith(first) || p.handle.startsWith(first)) : undefined;
      setPicked((cur) => cur ?? match?.handle ?? null);
      setQuery('');
      setMounted(true);
      progress.value = withSpring(1, { damping: 26, stiffness: 210, mass: 0.9 });
    } else if (mounted) {
      progress.value = withTiming(0, { duration: 280, easing: Easing.in(Easing.cubic) }, (f) => {
        if (f) runOnJS(setMounted)(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? PEOPLE.filter((p) => p.name.toLowerCase().includes(q) || p.handle.includes(q)) : PEOPLE;
  }, [query]);

  const backdrop = useAnimatedStyle(() => ({ opacity: Math.min(1, progress.value) }));
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.value) * (sheetH + 40) }] }));

  if (!mounted) return null;
  const person = PEOPLE.find((p) => p.handle === picked) ?? null;

  return (
    <View pointerEvents="box-none" style={styles.overlay} testID="recipient-sheet">
      <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
        <BlurView intensity={14} pointerEvents="none" style={StyleSheet.absoluteFill} tint="dark" />
        <Pressable accessibilityLabel="Close" accessibilityRole="button" onPress={onClose} style={styles.scrim} />
      </Animated.View>
      <Animated.View style={[styles.sheet, { width: sheetW, height: sheetH }, sheet]}>
        <LinearGradient colors={['#2A0A12', '#1E070D', '#16050A', '#120409']} locations={[0, 0.3, 0.65, 1]} style={StyleSheet.absoluteFill} />
        <View style={styles.grabber} />
        <View style={styles.sheetHead}>
          <Text style={styles.sheetTitle}>Choose a recipient</Text>
          <CircleButton label="Close" onPress={onClose} size={36} style={styles.back} testID="recipient-close">
            <CloseIcon color={BLUSH} />
          </CircleButton>
        </View>
        <View style={styles.search}>
          <SearchIcon />
          <TextInput
            onChangeText={setQuery}
            placeholder="Search name or username"
            placeholderTextColor="#9E7178"
            style={[styles.searchInput, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null]}
            testID="recipient-search"
            value={query}
          />
        </View>
        <View style={styles.list}>
          {list.map((p, i) => {
            const on = p.handle === picked;
            return (
              <View key={p.handle}>
                {i > 0 ? <View style={styles.listRule} /> : null}
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setPicked(on ? null : p.handle)}
                  style={({ pressed }) => [styles.person, pressed && { opacity: 0.75 }]}
                  testID={`person-${p.handle}`}
                >
                  <Avatar letter={p.name[0]} size={48} tint={p.tint} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.personHandle}>{p.handle}</Text>
                    <Text style={styles.personRel}>{p.relation}</Text>
                  </View>
                  <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
                </Pressable>
              </View>
            );
          })}
          {list.length === 0 ? <Text style={styles.empty}>No one by that name yet.</Text> : null}
        </View>
        <View style={{ flex: 1 }} />
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 18) }]}>
          <GlossyButton
            disabled={!person}
            height={55}
            label={person ? `${scheduled ? 'Schedule for' : 'Send to'} ${person.handle}` : 'Select a recipient'}
            onPress={() => person && onSend({ kind: 'person', to: person })}
            testID="send-to-person"
            tone="festive"
          />
          <OrRule />
          <QuietButton icon={<LinkIcon size={18} />} label="Send as a link" onPress={() => onSend({ kind: 'link' })} testID="send-link" />
          <Text style={styles.fine}>Anyone with the link can claim this gift. The first to claim it receives it.</Text>
        </View>
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------- small parts

export function OrRule() {
  return (
    <View style={styles.or}>
      <View style={styles.orLine} />
      <Text style={styles.orText}>or</Text>
      <View style={styles.orLine} />
    </View>
  );
}

export function QuietButton({
  label,
  onPress,
  icon,
  testID,
  disabled,
}: {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  testID?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.quiet, disabled && { opacity: 0.45 }, pressed && { opacity: 0.75 }]}
      testID={testID}
    >
      <LinearGradient colors={['rgba(120,26,40,0.75)', 'rgba(74,14,24,0.75)']} style={[StyleSheet.absoluteFill, { borderRadius: 27.5 }]} />
      <View style={styles.quietInner}>
        {icon}
        <Text numberOfLines={1} style={styles.quietText}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

function Avatar({ size, tint, letter }: { size: number; tint: [string, string]; letter?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 1.5, borderColor: '#1A0609' }}>
      <LinearGradient colors={tint} end={{ x: 0.8, y: 1 }} start={{ x: 0.2, y: 0 }} style={StyleSheet.absoluteFill} />
      {letter ? (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ ...serif(size * 0.44), color: '#FFFFFF' }}>{letter}</Text>
        </View>
      ) : null}
    </View>
  );
}

function SearchIcon() {
  return (
    <Svg height={18} viewBox="0 0 18 18" width={18}>
      <Circle cx={7.8} cy={7.8} fill="none" r={5.6} stroke={MUTED} strokeWidth={1.6} />
      <Path d="M12 12 L16 16" stroke={MUTED} strokeLinecap="round" strokeWidth={1.6} />
    </Svg>
  );
}

function LinkIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg height={size} viewBox="0 0 20 20" width={size}>
      <Path d="M8.6 11.4 a3.2 3.2 0 0 0 4.5 0 l3 -3 a3.2 3.2 0 0 0 -4.5 -4.5 l-1.2 1.2" fill="none" stroke={BLUSH} strokeLinecap="round" strokeWidth={1.8} />
      <Path d="M11.4 8.6 a3.2 3.2 0 0 0 -4.5 0 l-3 3 a3.2 3.2 0 0 0 4.5 4.5 l1.2 -1.2" fill="none" stroke={BLUSH} strokeLinecap="round" strokeWidth={1.8} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  page: { zIndex: 20, overflow: 'hidden', backgroundColor: '#0B0306' },
  header: { height: 44, marginTop: 6, marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { ...serif(22), color: BLUSH, textAlign: 'center' },
  back: { backgroundColor: 'rgba(90,20,32,0.7)', borderColor: 'rgba(255,194,188,0.25)' },
  stage: { alignItems: 'center', justifyContent: 'center' },
  copy: { paddingHorizontal: 24, alignItems: 'center' },
  big: { ...serif(36), color: BLUSH, textAlign: 'center' },
  sub: { ...sans('regular', 15), color: '#E2BDB9', textAlign: 'center', marginTop: 8, lineHeight: 21 },
  segment: {
    alignSelf: 'center',
    marginTop: 20,
    flexDirection: 'row',
    height: 50,
    borderRadius: 25,
    padding: 4,
    backgroundColor: 'rgba(255,244,242,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.16)',
  },
  segBtn: { width: 92, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  segBtnOn: { backgroundColor: '#8C1222', borderWidth: 1, borderColor: 'rgba(255,200,192,0.45)' },
  segText: { ...sans('regular', 16), color: '#E2BDB9' },
  segTextOn: { color: '#FFFFFF' },
  rowSegment: {
    flexDirection: 'row',
    height: 36,
    borderRadius: 18,
    padding: SEG_PAD,
    backgroundColor: 'rgba(20,3,8,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.13)',
  },
  segThumb: {
    position: 'absolute',
    top: SEG_PAD - 1,
    bottom: SEG_PAD - 1,
    left: SEG_PAD - 1,
    width: SEG_W,
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,206,200,0.42)',
    shadowColor: '#E0303F',
    shadowOpacity: 0.45,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  rowSegBtn: { width: SEG_W, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  rowSegText: { ...sans('regular', 14), color: '#C99BA0', letterSpacing: 0.1 },
  rowSegTextOn: { color: '#FFF6F4' },
  footer: { paddingHorizontal: 18 },
  or: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 12 },
  orLine: { flex: 1, height: RULE_H, backgroundColor: RULE },
  orText: { ...sans('regular', 14), color: MUTED },
  quiet: {
    height: 55,
    borderRadius: 27.5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.22)',
    justifyContent: 'center',
  },
  quietInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 20 },
  quietText: { ...sans('medium', 17), color: BLUSH },
  fine: { ...sans('regular', 12.5), color: '#A7787E', textAlign: 'center', marginTop: 12, lineHeight: 18, paddingHorizontal: 8 },
  avatars: { flexDirection: 'row', justifyContent: 'center', marginTop: -6, marginBottom: 14 },
  sentEnvelope: {
    position: 'absolute',
    borderRadius: 4,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  linkBadge: {
    alignSelf: 'center',
    width: 52,
    height: 52,
    borderRadius: 26,
    marginTop: -6,
    marginBottom: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(140,18,34,0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255,200,192,0.45)',
  },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'flex-end', zIndex: 60 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(4, 2, 6, 0.6)' },
  sheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#4A1620',
    shadowColor: '#000000',
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: -6 },
  },
  grabber: { alignSelf: 'center', marginTop: 8, width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,230,226,0.25)' },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 14 },
  sheetTitle: { ...serif(28), color: BLUSH },
  search: {
    marginHorizontal: 18,
    marginTop: 18,
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,244,242,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.22)',
  },
  searchInput: { flex: 1, ...sans('regular', 16), color: BLUSH, height: 48 },
  list: { marginTop: 10, paddingHorizontal: 18 },
  listRule: { height: RULE_H, backgroundColor: RULE, marginLeft: 62 },
  person: { height: 72, flexDirection: 'row', alignItems: 'center', gap: 14 },
  personHandle: { ...sans('medium', 16.5), color: BLUSH },
  personRel: { ...sans('regular', 14), color: MUTED, marginTop: 3 },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: 'rgba(255,194,188,0.3)', backgroundColor: 'rgba(255,244,242,0.05)', alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: '#8C1222', borderColor: 'rgba(255,200,192,0.6)' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFFFFF' },
  empty: { ...sans('regular', 14.5), color: MUTED, textAlign: 'center', marginTop: 24 },
});
