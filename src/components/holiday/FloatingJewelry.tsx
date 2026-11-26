import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

/**
 * Jewelry that orbits the holiday box along the lit ring under it, lifted a little
 * above the ring and bobbing gently. Pieces on the far side of the ring pass behind
 * the box and pieces on the near side pass in front, so the popup renders this twice:
 * layer "back" under the box art and layer "front" over it. Both layers read the same
 * orbit clock from useJewelryOrbit, so a piece hands off between them with no jump.
 *
 * Drawn to match the "What's inside" product shots (Tiffany, Swarovski, Pandora) plus
 * a few classic pieces. Swap any for real product cutouts by replacing its art below.
 */

type PieceKind =
  | 'goldChain'
  | 'solitaire'
  | 'medallion'
  | 'pearlDrop'
  | 'hardwear'
  | 'hoop'
  | 'heart'
  | 'tennis';

type Piece = {
  kind: PieceKind;
  /** Size in points at the front of the ring. */
  size: number;
  /** Resting tilt in degrees. */
  rotate: number;
  /** Bobs per lap. Whole numbers so the motion loops without a seam. */
  bobs: number;
};

/** Evenly spaced around the ring, alternating gold and silver. */
const PIECES: Piece[] = [
  { kind: 'goldChain', size: 62, rotate: -14, bobs: 5 },
  { kind: 'tennis', size: 62, rotate: 8, bobs: 4 },
  { kind: 'medallion', size: 54, rotate: 12, bobs: 6 },
  { kind: 'hardwear', size: 62, rotate: 10, bobs: 5 },
  { kind: 'solitaire', size: 52, rotate: -10, bobs: 4 },
  { kind: 'heart', size: 66, rotate: -9, bobs: 6 },
  { kind: 'hoop', size: 50, rotate: 6, bobs: 5 },
  { kind: 'pearlDrop', size: 52, rotate: -6, bobs: 4 },
];

/** One lap of the ring, in milliseconds. */
const LAP_MS = 18000;
/** How far above the ring the pieces ride. */
const LIFT = 16;
/** How far each piece bobs up and down. */
const BOB = 4;

export type Ring = { cx: number; cy: number; rx: number; ry: number };

/** The shared orbit clock. Call once in the popup and pass it to both layers. */
export function useJewelryOrbit() {
  const orbit = useSharedValue(0);
  useEffect(() => {
    orbit.value = withRepeat(withTiming(1, { duration: LAP_MS, easing: Easing.linear }), -1, false);
  }, [orbit]);
  return orbit;
}

export function FloatingJewelry({
  progress,
  orbit,
  ring,
  layer,
}: {
  progress: SharedValue<number>;
  orbit: SharedValue<number>;
  ring: Ring;
  layer: 'back' | 'front';
}) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {PIECES.map((piece, i) => (
        <OrbitingPiece
          key={`${layer}-${piece.kind}`}
          piece={piece}
          index={i}
          count={PIECES.length}
          progress={progress}
          orbit={orbit}
          ring={ring}
          layer={layer}
        />
      ))}
    </View>
  );
}

function OrbitingPiece({
  piece,
  index,
  count,
  progress,
  orbit,
  ring,
  layer,
}: {
  piece: Piece;
  index: number;
  count: number;
  progress: SharedValue<number>;
  orbit: SharedValue<number>;
  ring: Ring;
  layer: 'back' | 'front';
}) {
  const phase = index / count;

  const style = useAnimatedStyle(() => {
    // Negative so pieces sweep left to right across the front of the ring.
    const angle = -2 * Math.PI * (orbit.value + phase);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // 0 at the far side of the ring, 1 at the near side.
    const depth = (sin + 1) / 2;
    // Hand off between layers out at the sides, where the box never covers a piece.
    const front = Math.min(Math.max((sin + 0.18) / 0.36, 0), 1);
    const layerWeight = layer === 'front' ? front : 1 - front;

    const bob = Math.sin(2 * Math.PI * (orbit.value * piece.bobs + phase * 3)) * BOB;
    const tilt = Math.sin(2 * Math.PI * (orbit.value * piece.bobs + phase)) * 4;
    const scale = 0.68 + depth * 0.42;

    // Fade in one after another once the box has landed.
    const start = 0.4 + (index / count) * 0.4;
    const appear = interpolate(progress.value, [start, Math.min(start + 0.3, 1)], [0, 1], 'clamp');

    const x = ring.cx + ring.rx * cos - piece.size / 2;
    const y = ring.cy - LIFT + ring.ry * sin + bob - piece.size / 2;

    return {
      opacity: appear * layerWeight * (0.7 + depth * 0.3),
      transform: [
        { translateX: x },
        { translateY: y + (1 - appear) * 10 },
        { rotate: `${piece.rotate + tilt}deg` },
        { scale: scale * (0.85 + appear * 0.15) },
      ],
    };
  });

  return (
    <Animated.View style={[styles.piece, { width: piece.size, height: piece.size }, style]}>
      <PieceArt kind={piece.kind} size={piece.size} />
    </Animated.View>
  );
}

/** Gradient ids must be unique per drawing, since every piece is drawn in both layers. */
function useUid(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}

function PieceArt({ kind, size }: { kind: PieceKind; size: number }) {
  switch (kind) {
    case 'goldChain':
      return <GoldDiamondChain size={size} />;
    case 'hardwear':
      return <HardWearLinks size={size} />;
    case 'heart':
      return <HeartBracelet size={size} />;
    case 'medallion':
      return <SunMoonMedallion size={size} />;
    case 'solitaire':
      return <SolitaireRing size={size} />;
    case 'pearlDrop':
      return <PearlDrop size={size} />;
    case 'hoop':
      return <GoldHoop size={size} />;
    case 'tennis':
      return <TennisBracelet size={size} />;
  }
}

/** Gold band seen at an angle with a raised round diamond. */
function SolitaireRing({ size }: { size: number }) {
  const p = useUid('fj-sol');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Glow id={`${p}-glow`} cy={60} />
      <Defs>
        <LinearGradient id={`${p}-metal`} x1="0" y1="0" x2="1" y2="1">
          {goldStops()}
        </LinearGradient>
      </Defs>
      <Ellipse cx="50" cy="64" rx="30" ry="18" fill="none" stroke={`url(#${p}-metal)`} strokeWidth={6} />
      <Ellipse cx="50" cy="64" rx="30" ry="18" fill="none" stroke="#FFF4D2" strokeWidth={1} opacity={0.6} />
      {/* Prongs */}
      <Path d="M42 48 L46 34 M58 48 L54 34 M50 47 L50 32" stroke={`url(#${p}-metal)`} strokeWidth={2.4} strokeLinecap="round" />
      <Diamond cx={50} cy={32} r={8} prefix={p} />
    </Svg>
  );
}

/** Gold hook earring with a single round pearl. */
function PearlDrop({ size }: { size: number }) {
  const p = useUid('fj-pearl');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Glow id={`${p}-glow`} cy={62} />
      <Defs>
        <LinearGradient id={`${p}-metal`} x1="0" y1="0" x2="1" y2="1">
          {goldStops()}
        </LinearGradient>
        <RadialGradient id={`${p}-pearl`} cx="38%" cy="32%" r="72%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.45" stopColor="#F6EFE6" />
          <Stop offset="0.8" stopColor="#D9CFC6" />
          <Stop offset="1" stopColor="#B8AEB0" />
        </RadialGradient>
      </Defs>
      <Path
        d="M58 12 C44 10 40 24 50 30 L50 42"
        fill="none"
        stroke={`url(#${p}-metal)`}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Circle cx="50" cy="44" r="4" fill={`url(#${p}-metal)`} />
      <Circle cx="50" cy="66" r="20" fill={`url(#${p}-pearl)`} />
      <Ellipse cx="43" cy="58" rx="5" ry="3.4" fill="#FFFFFF" opacity={0.7} />
    </Svg>
  );
}

/** Chunky polished gold hoop earring. */
function GoldHoop({ size }: { size: number }) {
  const p = useUid('fj-hoop');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Glow id={`${p}-glow`} />
      <Defs>
        <LinearGradient id={`${p}-metal`} x1="0" y1="0" x2="1" y2="1">
          {goldStops()}
        </LinearGradient>
      </Defs>
      <Circle cx="50" cy="54" r="30" fill="none" stroke={`url(#${p}-metal)`} strokeWidth={9} />
      <Path d="M30 34 A30 30 0 0 1 64 27" fill="none" stroke="#FFF6DA" strokeWidth={2} strokeLinecap="round" opacity={0.75} />
      <Path d="M50 24 L50 14" stroke={`url(#${p}-metal)`} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

/** Silver tennis bracelet: a loop of small set diamonds. */
function TennisBracelet({ size }: { size: number }) {
  const p = useUid('fj-tennis');
  const stones = 18;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Glow id={`${p}-glow`} />
      <Defs>
        <LinearGradient id={`${p}-metal`} x1="0" y1="0" x2="1" y2="1">
          {silverStops()}
        </LinearGradient>
      </Defs>
      <Ellipse cx="50" cy="54" rx="36" ry="24" fill="none" stroke={`url(#${p}-metal)`} strokeWidth={6} />
      {Array.from({ length: stones }, (_, i) => {
        const a = (i / stones) * Math.PI * 2;
        return (
          <Circle
            key={i}
            cx={50 + Math.cos(a) * 36}
            cy={54 + Math.sin(a) * 24}
            r={2.4}
            fill="#FFFFFF"
            opacity={Math.sin(a) > 0 ? 1 : 0.7}
          />
        );
      })}
    </Svg>
  );
}

/* Shared metal finishes. Ids are prefixed per piece so the web build keeps them apart. */

function goldStops() {
  return [
    <Stop key="a" offset="0" stopColor="#FFF1C4" />,
    <Stop key="b" offset="0.35" stopColor="#E2B85C" />,
    <Stop key="c" offset="0.65" stopColor="#A87C2C" />,
    <Stop key="d" offset="1" stopColor="#F3D58E" />,
  ];
}

function silverStops() {
  return [
    <Stop key="a" offset="0" stopColor="#FFFFFF" />,
    <Stop key="b" offset="0.4" stopColor="#CDD5DF" />,
    <Stop key="c" offset="0.7" stopColor="#8A95A6" />,
    <Stop key="d" offset="1" stopColor="#EEF2F6" />,
  ];
}

function Glow({ id, cy = 54 }: { id: string; cy?: number }) {
  return (
    <>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#9DB6E0" stopOpacity="0.18" />
          <Stop offset="1" stopColor="#9DB6E0" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="50" cy={cy} rx="48" ry="46" fill={`url(#${id})`} />
    </>
  );
}

function Diamond({ cx, cy, r, prefix }: { cx: number; cy: number; r: number; prefix: string }) {
  return (
    <>
      <Defs>
        <RadialGradient id={`${prefix}-stone`} cx="40%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.55" stopColor="#E4ECF7" />
          <Stop offset="1" stopColor="#9FB0C8" />
        </RadialGradient>
      </Defs>
      <Circle cx={cx} cy={cy} r={r} fill={`url(#${prefix}-stone)`} />
      <Path
        d={`M${cx} ${cy - r * 1.9} L${cx + r * 0.35} ${cy - r * 0.35} L${cx + r * 1.9} ${cy} L${cx + r * 0.35} ${cy + r * 0.35} L${cx} ${cy + r * 1.9} L${cx - r * 0.35} ${cy + r * 0.35} L${cx - r * 1.9} ${cy} L${cx - r * 0.35} ${cy - r * 0.35} Z`}
        fill="#FFFFFF"
        opacity={0.85}
      />
    </>
  );
}

/** Tiffany Diamonds by the Yard style: fine gold chain, round clasp, one bezel diamond. */
function GoldDiamondChain({ size }: { size: number }) {
  const p = useUid('fj-gold');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Glow id={`${p}-glow`} />
      <Defs>
        <LinearGradient id={`${p}-metal`} x1="0" y1="0" x2="1" y2="1">
          {goldStops()}
        </LinearGradient>
      </Defs>
      <Ellipse cx="50" cy="54" rx="34" ry="36" fill="none" stroke={`url(#${p}-metal)`} strokeWidth={2.2} />
      <Ellipse
        cx="50"
        cy="54"
        rx="34"
        ry="36"
        fill="none"
        stroke="#FFF4D2"
        strokeWidth={0.9}
        strokeDasharray="1.4 1.6"
        opacity={0.7}
      />
      {/* Spring ring clasp */}
      <Circle cx="50" cy="18" r="4.2" fill="none" stroke={`url(#${p}-metal)`} strokeWidth={2} />
      <Circle cx="57" cy="20" r="2" fill={`url(#${p}-metal)`} />
      {/* Bezel set stone */}
      <Circle cx="50" cy="90" r="5.6" fill={`url(#${p}-metal)`} />
      <Diamond cx={50} cy={90} r={3.6} prefix={p} />
    </Svg>
  );
}

/** Tiffany HardWear style: chunky rounded links alternating with ball links, in silver. */
function HardWearLinks({ size }: { size: number }) {
  const p = useUid('fj-hw');
  const links = 14;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Glow id={`${p}-glow`} />
      <Defs>
        <LinearGradient id={`${p}-metal`} x1="0" y1="0" x2="1" y2="1">
          {silverStops()}
        </LinearGradient>
        <RadialGradient id={`${p}-ball`} cx="35%" cy="30%" r="70%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.6" stopColor="#B9C2CE" />
          <Stop offset="1" stopColor="#6E7888" />
        </RadialGradient>
      </Defs>
      {Array.from({ length: links }, (_, i) => {
        const a = (i / links) * Math.PI * 2 - Math.PI / 2;
        const cx = 50 + Math.cos(a) * 34;
        const cy = 52 + Math.sin(a) * 34;
        const deg = (a * 180) / Math.PI + 90;
        return i % 2 === 0 ? (
          <G key={i} transform={`rotate(${deg} ${cx} ${cy})`}>
            <Ellipse cx={cx} cy={cy} rx={7.4} ry={4.4} fill="none" stroke={`url(#${p}-metal)`} strokeWidth={2.6} />
          </G>
        ) : (
          <Circle key={i} cx={cx} cy={cy} r={3.4} fill={`url(#${p}-ball)`} />
        );
      })}
    </Svg>
  );
}

/** Swarovski style: fine silver chain loop, slider bead and a crystal heart at the front. */
function HeartBracelet({ size }: { size: number }) {
  const p = useUid('fj-heart');
  const heart = 'M50 76 C38 67 31 60 31 52 C31 46 36 42 41 42 C45 42 48 44 50 47 C52 44 55 42 59 42 C64 42 69 46 69 52 C69 60 62 67 50 76 Z';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Glow id={`${p}-glow`} cy={56} />
      <Defs>
        <LinearGradient id={`${p}-metal`} x1="0" y1="0" x2="1" y2="1">
          {silverStops()}
        </LinearGradient>
      </Defs>
      {/* Back and front of the chain loop */}
      <Path d="M8 52 C18 30 82 30 92 52" fill="none" stroke={`url(#${p}-metal)`} strokeWidth={1.3} opacity={0.75} />
      <Path d="M8 52 C14 62 26 66 34 64" fill="none" stroke={`url(#${p}-metal)`} strokeWidth={1.5} />
      <Path d="M66 64 C74 66 86 62 92 52" fill="none" stroke={`url(#${p}-metal)`} strokeWidth={1.5} />
      {/* Slider bead and tail beads */}
      <Circle cx="24" cy="38" r="3.4" fill={`url(#${p}-metal)`} />
      <Path d="M92 52 L96 62" stroke={`url(#${p}-metal)`} strokeWidth={1.1} />
      <Circle cx="96.5" cy="63.5" r="1.9" fill={`url(#${p}-metal)`} />
      {/* Heart with pave crystals along the outline */}
      <Path d={heart} fill="none" stroke={`url(#${p}-metal)`} strokeWidth={4.2} />
      <Path d={heart} fill="none" stroke="#FFFFFF" strokeWidth={1.4} strokeDasharray="0.1 3.2" strokeLinecap="round" />
      <Diamond cx={60} cy={47} r={1.6} prefix={p} />
    </Svg>
  );
}

/** Pandora style medallion: gold sun half, silver moon half, stars, gold bail. */
function SunMoonMedallion({ size }: { size: number }) {
  const p = useUid('fj-med');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Glow id={`${p}-glow`} cy={58} />
      <Defs>
        <LinearGradient id={`${p}-gold`} x1="0" y1="0" x2="1" y2="1">
          {goldStops()}
        </LinearGradient>
        <LinearGradient id={`${p}-silver`} x1="0" y1="0" x2="1" y2="1">
          {silverStops()}
        </LinearGradient>
      </Defs>
      {/* Bail */}
      <Path
        d="M45 10 C45 6 55 6 55 10 L55 26 L45 26 Z"
        fill="none"
        stroke={`url(#${p}-gold)`}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Body: silver disc with the gold sun half laid over it */}
      <Circle cx="50" cy="60" r="32" fill={`url(#${p}-silver)`} />
      <Path
        d="M50 28 A32 32 0 0 0 50 92 C42 80 58 72 50 60 C42 48 58 40 50 28 Z"
        transform="rotate(-35 50 60)"
        fill={`url(#${p}-gold)`}
      />
      <Circle cx="50" cy="60" r="32" fill="none" stroke="#7D6A45" strokeWidth={1} opacity={0.5} />
      {/* Sun */}
      <G opacity={0.9}>
        <Circle cx="36" cy="50" r="6" fill="#F7DE9A" stroke="#A47A2B" strokeWidth={0.8} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <Path
              key={i}
              d={`M${36 + Math.cos(a) * 7.5} ${50 + Math.sin(a) * 7.5} L${36 + Math.cos(a) * 11} ${50 + Math.sin(a) * 11}`}
              stroke="#A47A2B"
              strokeWidth={1.1}
              strokeLinecap="round"
            />
          );
        })}
      </G>
      {/* Moon and stars */}
      <Path d="M66 64 A9 9 0 1 1 58 76 A7 7 0 1 0 66 64 Z" fill="#E8EDF3" stroke="#7C8796" strokeWidth={0.8} />
      <Circle cx="70" cy="50" r="1.3" fill="#FFFFFF" />
      <Circle cx="56" cy="84" r="1.1" fill="#FFFFFF" />
      <Circle cx="74" cy="80" r="1" fill="#FFFFFF" />
      <Circle cx="44" cy="78" r="1.1" fill="#FFF4D2" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
