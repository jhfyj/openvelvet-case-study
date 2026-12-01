import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line, Path } from 'react-native-svg';

import { GlossyButton } from '@/components/brand/Controls';
import { sans, serif } from '@/theme/type';

/**
 * "Draft custom note": a sheet that slides up from the bottom, laid out like Jen's Figma
 * (Case Study > Flow > Frame 5). Two holiday cards fanned at the top (the one you picked in
 * front, the next design peeking behind), four dots to pick the card, a "To" line, and the note.
 *
 * Measurements are taken from the 393 x 852 frame (sheet top at 63) and scale with width.
 */

export type CardDesign = {
  /** Same ids as the gift flow's paper choice. */
  id: 'blush' | 'sage' | 'midnight' | 'ivory';
  /** Dot color. */
  swatch: string;
  /** Card face, top-left to bottom-right. Always white paper; only the envelope and ink change. */
  face: readonly [string, string, ...string[]];
  ink: string;
  foil: string;
  greeting: string;
  /** Envelope behind the letter: body gradient (light to dark), flap gradient, seal, trim. */
  envelope: { body: [string, string, string]; flap: [string, string]; seal: [string, string]; trim: string };
};

/** The letter paper, the same for every design. */
const PAPER = ['#FFFFFF', '#FCFBF9', '#F3F0EB'] as const;

export const cardDesigns: CardDesign[] = [
  {
    id: 'blush',
    swatch: '#9A1626',
    face: PAPER,
    ink: '#8E1322',
    foil: '#B8892F',
    greeting: 'Happy Holidays',
    envelope: { body: ['#A61C2C', '#82101F', '#5C0914'], flap: ['#B52434', '#8C1222'], seal: ['#7A0A16', '#3E0309'], trim: '#E3C07A' },
  },
  {
    id: 'sage',
    swatch: '#1C4A31',
    face: PAPER,
    ink: '#1E5236',
    foil: '#B8892F',
    greeting: 'Season’s Greetings',
    envelope: { body: ['#2B6343', '#1C4A31', '#0F2C1C'], flap: ['#337050', '#1F5136'], seal: ['#7A0A16', '#3E0309'], trim: '#E3C07A' },
  },
  {
    id: 'midnight',
    swatch: '#22355F',
    face: PAPER,
    ink: '#22355F',
    foil: '#8A9BBE',
    greeting: 'Merry & Bright',
    envelope: { body: ['#33497A', '#22355F', '#141F3B'], flap: ['#3B5386', '#263B68'], seal: ['#C9D3E6', '#8A9BBE'], trim: '#D5DEEE' },
  },
  {
    id: 'ivory',
    swatch: '#EFE6D6',
    face: PAPER,
    ink: '#7A5A26',
    foil: '#B8892F',
    greeting: 'With Love',
    envelope: { body: ['#F6EFE2', '#EADFCB', '#D8C8AC'], flap: ['#FBF5EA', '#E8DCC6'], seal: ['#9A1626', '#5C0914'], trim: '#B8892F' },
  },
];

export type GiftNote = { design: CardDesign['id']; to: string; message: string };

const FRAME = 393;
const SHEET_TOP = 63;
/** Height of the envelope + card area at the top of the sheet (393-wide frame). */
const CARDS_H = 290;

export function GiftNoteSheet({
  visible,
  onClose,
  onSave,
  initial,
}: {
  visible: boolean;
  onClose: () => void;
  onSave?: (note: GiftNote) => void;
  initial?: Partial<GiftNote>;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const sheetW = Math.min(width, FRAME);
  const k = sheetW / FRAME;
  const top = (insets.top > 0 ? insets.top + 9 : SHEET_TOP) * 1;

  const [mounted, setMounted] = useState(visible);
  const [pick, setPick] = useState(Math.max(0, cardDesigns.findIndex((d) => d.id === initial?.design)));
  const [to, setTo] = useState(initial?.to ?? '');
  const [message, setMessage] = useState(initial?.message ?? '');

  const progress = useSharedValue(0);
  const dragY = useSharedValue(0);
  const swap = useSharedValue(1);
  // The design being faded out. The paper never moves: only the ink, foil and envelope cross-fade (Jen, Dec 1).
  const [prev, setPrev] = useState(pick);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      dragY.value = 0;
      progress.value = withSpring(1, { damping: 26, stiffness: 210, mass: 0.9 });
    } else if (mounted) {
      progress.value = withTiming(0, { duration: 280, easing: Easing.in(Easing.cubic) }, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
    return () => cancelAnimation(progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);

  const choose = (index: number) => {
    if (index === pick) return;
    setPrev(pick);
    setPick(index);
    swap.value = 0;
    swap.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.quad) });
  };

  const pan = usePanGesture({
    activeOffsetY: 10,
    failOffsetX: [-24, 24],
    onUpdate: (event) => {
      'worklet';
      dragY.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      'worklet';
      if (!event.canceled && (event.translationY > 140 || event.velocityY > 900)) {
        runOnJS(onClose)();
        return;
      }
      dragY.value = withSpring(0, { damping: 24, stiffness: 260 });
    },
  });

  // The sheet hugs its content instead of filling the screen, so more of the gift page shows above it.
  // Fit (Jen, Nov 28): on a short window the sheet used to grow up over the page header
  // and run off the bottom. It now always leaves the header (back arrow, title, balance)
  // showing, and if space is tight the note box and then the card art shrink to fit.
  const HEADER_KEEP = top + 72;
  const avail = Math.max(320, height - HEADER_KEEP);
  const fixedH =
    12 + // grabber
    30 + // dots
    40 + // To
    12 + // gap
    20 + 52 + Math.max(insets.bottom, 22); // button
  const flexH = (CARDS_H + 32 + 24) * k;
  const NOTE_H = Math.max(84, Math.min(130, avail - fixedH - flexH));
  const kc = Math.max(0.55 * k, Math.min(k, (avail - fixedH - NOTE_H) / (CARDS_H + 32 + 24)));
  const cardScale = kc / k;
  const contentH = fixedH + NOTE_H + (CARDS_H + 32 + 24) * kc;
  const sheetH = Math.min(avail, Math.round(contentH));
  const backdrop = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.value) * (1 - Math.min(dragY.value / 600, 0.6)),
  }));
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * (sheetH + 40) + dragY.value }],
  }));
  // The cards settle a beat after the sheet, fanning out from a stack.
  const cardsIn = useAnimatedStyle(() => {
    const t = interpolate(progress.value, [0.55, 1], [0, 1], 'clamp');
    return { opacity: t, transform: [{ translateY: (1 - t) * 24 }] };
  });

  if (!mounted) return null;

  const front = cardDesigns[pick];
  const back = cardDesigns[prev] ?? front;

  return (
    <View pointerEvents="box-none" style={styles.overlay} testID="gift-note-sheet">
      <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
        <BlurView intensity={14} pointerEvents="none" style={StyleSheet.absoluteFill} tint="dark" />
        <Pressable accessibilityLabel="Close note" accessibilityRole="button" onPress={onClose} style={styles.scrim} />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View collapsable={false} style={[styles.sheet, { width: sheetW, bottom: 0, height: sheetH }, sheet]}>
          <LinearGradient
            colors={['#2A0A12', '#1E070D', '#16050A', '#120409']}
            locations={[0, 0.3, 0.65, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.grabber} />

          {/* Cards, fanned like the Figma frame: back card up and left, the picked one in front. */}
          <Animated.View style={[{ height: CARDS_H * kc }, cardsIn]}>
            <View
              style={{
                height: CARDS_H * k,
                transform: [{ translateY: (-CARDS_H * k * (1 - cardScale)) / 2 }, { scale: cardScale }],
              }}
            >
            {/* Envelope: the old color stays underneath while the new one fades in on top. */}
            <View style={{ position: 'absolute', left: 45 * k, top: 40 * k, width: 252 * k, height: 197 * k }}>
              <Envelope design={back} style={StyleSheet.absoluteFill} tilt={-4} />
              <FadeIn swap={swap}>
                <Envelope design={front} style={StyleSheet.absoluteFill} tilt={-4} />
              </FadeIn>
            </View>
            {/* Card: the white paper holds still. The old ink sits under, the new ink fades over it. */}
            <View style={{ position: 'absolute', left: 116 * k, top: 87 * k, width: 259 * k, height: 200 * k }}>
              <CardFace design={back} message={message} style={StyleSheet.absoluteFill} tilt={4} to={to} />
              <FadeIn swap={swap}>
                <CardFace design={front} message={message} style={StyleSheet.absoluteFill} tilt={4} to={to} />
              </FadeIn>
            </View>
            </View>
          </Animated.View>

          <View style={[styles.dots, { marginTop: 32 * kc }]}>
            {cardDesigns.map((d, i) => (
              <Pressable
                accessibilityLabel={`${d.greeting} card`}
                accessibilityRole="button"
                accessibilityState={{ selected: i === pick }}
                hitSlop={6}
                key={d.id}
                onPress={() => choose(i)}
                style={[styles.dotRing, i === pick && styles.dotRingOn]}
                testID={`card-${d.id}`}
              >
                <View style={[styles.dot, { backgroundColor: d.swatch }]} />
              </Pressable>
            ))}
          </View>

          <View style={[styles.fields, { paddingHorizontal: 52 * k, marginTop: 24 * kc }]}>
            <View style={[styles.field, { height: 40 }]}>
              <Text style={styles.fieldLabel}>To</Text>
              <TextInput
                onChangeText={setTo}
                placeholder="Their name"
                placeholderTextColor="#9E7178"
                style={styles.toInput}
                testID="note-to"
                value={to}
              />
            </View>
            <View style={[styles.field, styles.noteField, { height: NOTE_H, marginTop: 12 }]}>
              <TextInput
                maxLength={280}
                multiline
                onChangeText={setMessage}
                placeholder="Write your note…"
                placeholderTextColor="#9E7178"
                style={styles.noteInput}
                testID="note-message"
                textAlignVertical="top"
                value={message}
              />
              <Text style={styles.count}>{message.length}/280</Text>
            </View>
          </View>

          <View style={[styles.footer, { paddingHorizontal: 52 * k, paddingBottom: Math.max(insets.bottom, 22) }]}>
            <GlossyButton
              height={52}
              label="Save note"
              onPress={() => {
                onSave?.({ design: front.id, to: to.trim(), message: message.trim() });
                onClose();
              }}
              testID="note-save"
              tone="festive"
            />
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/** Cross-fades a layer in when a new design is picked. Nothing slides or rotates, so the paper stays put. */
function FadeIn({ swap, children }: { swap: { value: number }; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => ({ opacity: swap.value }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

/** One holiday card: velvet-toned face, a thin foil frame, a serif greeting, and the wordmark. */
function CardFace({
  design,
  style,
  tilt,
  dim,
  to = '',
  message = '',
}: {
  design: CardDesign;
  style: object;
  tilt: number;
  dim?: boolean;
  to?: string;
  message?: string;
}) {
  const name = to.trim();
  const body = message.trim();
  const writing = name.length > 0 || body.length > 0;
  // Longer notes get smaller type so all 280 characters still fit on the card.
  const bodySize = body.length < 50 ? 15 : body.length < 110 ? 13 : body.length < 190 ? 11.5 : 10.5;
  return (
    <View style={[styles.card, style, { transform: [{ rotate: `${tilt}deg` }] }]}>
      <LinearGradient colors={[...design.face]} end={{ x: 1, y: 1 }} start={{ x: 0, y: 0 }} style={StyleSheet.absoluteFill} />
      {/* Soft sheen across the card stock. */}
      <LinearGradient
        colors={['rgba(255,255,255,0.5)', 'rgba(255,255,255,0)', 'rgba(120,100,80,0.05)']}
        end={{ x: 1, y: 1 }}
        locations={[0, 0.45, 1]}
        start={{ x: 0, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.foilFrame, { borderColor: design.foil }]} />
      {writing ? (
        <View style={styles.letterCopy} testID="card-letter">
          <Text style={[styles.letterGreeting, { color: design.foil }]}>{design.greeting}</Text>
          {name ? <Text style={[styles.letterTo, { color: design.ink }]}>Dear {name},</Text> : null}
          {body ? (
            <Text
              numberOfLines={9}
              style={[styles.letterBody, { color: design.ink, fontSize: bodySize, lineHeight: bodySize * 1.32 }]}
            >
              {body}
            </Text>
          ) : null}
        </View>
      ) : (
        <>
          <CardMotif design={design} />
          <View style={styles.cardCopy}>
            <Text style={[styles.greeting, { color: design.ink }]}>{design.greeting}</Text>
          </View>
        </>
      )}
      <Text style={[styles.wordmark, { color: design.foil }]}>OpenVelvet</Text>
      {dim ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,2,5,0.28)' }]} /> : null}
    </View>
  );
}

/**
 * Back of a matte paper envelope in the picked color (assets/holiday/envelope-*.png): real paper
 * grain and fibers, folds that read from soft shadows. No drawn outlines, trim or seal.
 */
const ENVELOPES = {
  blush: require('../../../assets/holiday/envelope-blush.png'),
  sage: require('../../../assets/holiday/envelope-sage.png'),
  midnight: require('../../../assets/holiday/envelope-midnight.png'),
  ivory: require('../../../assets/holiday/envelope-ivory.png'),
} as const;

function Envelope({ design, style, tilt }: { design: CardDesign; style: object; tilt: number }) {
  return (
    <View style={[styles.card, styles.envelope, style, { transform: [{ rotate: `${tilt}deg` }] }]} testID="note-envelope">
      <Image contentFit="fill" source={ENVELOPES[design.id]} style={StyleSheet.absoluteFill} />
    </View>
  );
}

/** A small foil sprig or snowflake above the greeting, different per design. */
function CardMotif({ design }: { design: CardDesign }) {
  const c = design.foil;
  return (
    <View style={styles.motif}>
      <Svg height={30} viewBox="0 0 40 30" width={40}>
        {design.id === 'midnight' ? (
          <>
            {[0, 60, 120].map((a) => (
              <Line
                key={a}
                stroke={c}
                strokeLinecap="round"
                strokeWidth={1.3}
                transform={`rotate(${a} 20 15)`}
                x1={20}
                x2={20}
                y1={3}
                y2={27}
              />
            ))}
          </>
        ) : (
          <>
            <Path d="M4 22 C 12 18, 26 18, 36 10" fill="none" stroke={c} strokeLinecap="round" strokeWidth={1.3} />
            {[8, 13, 18, 23, 28, 32].map((x, i) => {
              const y = 22 - (x - 4) * 0.36;
              return (
                <Path
                  d={`M${x} ${y} l -3 ${i % 2 ? -4 : 4} M${x} ${y} l 3 ${i % 2 ? -4 : 4}`}
                  key={x}
                  stroke={c}
                  strokeLinecap="round"
                  strokeWidth={1}
                />
              );
            })}
            <Path d="M30 17 a2 2 0 1 0 0.1 0 M34 19 a1.8 1.8 0 1 0 0.1 0" fill={'#B3202F'} />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    zIndex: 50,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(4, 2, 6, 0.6)',
  },
  sheet: {
    position: 'absolute',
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
  grabber: {
    alignSelf: 'center',
    marginTop: 8,
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,230,226,0.25)',
  },
  card: {
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
  },
  foilFrame: {
    position: 'absolute',
    top: 9,
    left: 9,
    right: 9,
    bottom: 9,
    borderWidth: 1,
    borderRadius: 5,
    opacity: 0.85,
  },
  motif: {
    position: 'absolute',
    top: '24%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  cardCopy: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 30,
  },
  greeting: {
    ...serif(26, 'regular'),
    textAlign: 'center',
  },
  wordmark: {
    ...serif(11, 'regular'),
    letterSpacing: 1.2,
    position: 'absolute',
    bottom: 18,
    alignSelf: 'center',
  },
  envelope: {
    borderRadius: 4,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
  },
  letterCopy: {
    ...StyleSheet.absoluteFill,
    paddingTop: 24,
    paddingBottom: 38,
    paddingHorizontal: 26,
  },
  letterGreeting: {
    ...serif(11, 'regular'),
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 10,
  },
  letterTo: {
    fontFamily: 'Newsreader_400Regular_Italic',
    fontSize: 16,
    marginBottom: 4,
  },
  letterBody: {
    fontFamily: 'Newsreader_400Regular',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  dotRing: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  dotRingOn: {
    borderColor: '#FFE3DE',
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  fields: {
    alignSelf: 'stretch',
  },
  field: {
    borderRadius: 12,
    backgroundColor: 'rgba(255,236,232,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,200,192,0.16)',
  },
  fieldLabel: {
    ...sans('regular', 14),
    color: '#C99BA0',
    position: 'absolute',
    left: 14,
    top: 11,
  },
  toInput: {
    ...sans('regular', 15.5),
    color: '#FFF4F2',
    flex: 1,
    paddingLeft: 42,
    paddingRight: 14,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  noteField: {
    padding: 14,
  },
  noteInput: {
    ...sans('regular', 15.5),
    color: '#FFF4F2',
    flex: 1,
    lineHeight: 22,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  count: {
    ...sans('regular', 12),
    color: '#9E7178',
    alignSelf: 'flex-end',
  },
  footer: {
    marginTop: 'auto',
    alignSelf: 'stretch',
  },
});
