import { useEffect, useId, useMemo, useState } from 'react';
import { Platform, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Line, Polygon, RadialGradient, Stop } from 'react-native-svg';

/**
 * Semi realistic falling snow. Three depths, like a camera with shallow focus:
 *  - far: tiny soft out-of-focus specks, slow and faint
 *  - mid: small six-armed crystals, slowly turning
 *  - near: a few larger crystals, softer edges, drifting more
 * Each crystal has true six-fold symmetry with side branches, a faint icy glow, and a
 * slight tumble (it narrows and widens as it turns in the air) instead of a flat spin.
 */

type Crystal = 'dendrite' | 'fern' | 'plate';
type Depth = 'far' | 'mid' | 'near';

type FlakeSpec = {
  id: number;
  depth: Depth;
  crystal: Crystal;
  /** 0 to 1 across the width. */
  x: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  spin: number;
  opacity: number;
};

/** Small deterministic random so the layout is stable between renders. */
function rand(seed: number) {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

const CRYSTALS: Crystal[] = ['dendrite', 'fern', 'plate'];

function buildFlakes(count: number, seed = 0): FlakeSpec[] {
  const far = Math.round(count * 0.6);
  const near = Math.max(2, Math.round(count * 0.15));
  const mid = Math.max(0, count - far - near);
  const out: FlakeSpec[] = [];
  let id = 0;
  const push = (depth: Depth, n: number) => {
    for (let i = 0; i < n; i++, id++) {
      const r1 = rand(id + 1 + seed);
      const r2 = rand(id + 101 + seed);
      const r3 = rand(id + 211 + seed);
      const r4 = rand(id + 307 + seed);
      out.push({
        id,
        depth,
        crystal: CRYSTALS[Math.floor(r3 * CRYSTALS.length) % CRYSTALS.length],
        x: (i + r1 * 0.8) / n,
        size: depth === 'far' ? 2 + r2 * 3.5 : depth === 'mid' ? 8 + r2 * 4 : 14 + r2 * 5,
        duration: depth === 'far' ? 10500 + r4 * 3500 : depth === 'mid' ? 7600 + r4 * 2200 : 5600 + r4 * 1400,
        delay: Math.round(r2 * (depth === 'far' ? 9000 : 7000)),
        sway: (r1 > 0.5 ? 1 : -1) * (depth === 'far' ? 4 + r3 * 4 : depth === 'mid' ? 8 + r3 * 8 : 14 + r3 * 10),
        spin: (r4 > 0.5 ? 1 : -1) * (depth === 'far' ? 0 : 50 + r1 * 90),
        opacity: depth === 'far' ? 0.4 + r3 * 0.35 : depth === 'mid' ? 0.7 + r3 * 0.2 : 0.85 + r3 * 0.15,
      });
    }
  };
  push('far', far);
  push('mid', mid);
  push('near', near);
  return out;
}

export function Snowflakes({ count = 20, seed = 0 }: { count?: number; seed?: number }) {
  const flakes = useMemo(() => buildFlakes(count, seed), [count, seed]);
  const [box, setBox] = useState({ width: 0, height: 0 });

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== box.width || height !== box.height) setBox({ width, height });
  };

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout}>
      {box.height > 0
        ? flakes.map((flake) => <Flake key={flake.id} flake={flake} width={box.width} height={box.height} />)
        : null}
    </View>
  );
}

function Flake({ flake, width, height }: { flake: FlakeSpec; width: number; height: number }) {
  const fall = useSharedValue(0);

  useEffect(() => {
    // Start each flake part way through its fall so the stage is already snowing on open.
    const start = (flake.delay % flake.duration) / flake.duration;
    const linear = Easing.linear;
    fall.value = start;
    fall.value = withSequence(
      withTiming(1, { duration: flake.duration * (1 - start), easing: linear }),
      withRepeat(
        withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: flake.duration, easing: linear })),
        -1,
        false,
      ),
    );
  }, [fall, flake.delay, flake.duration]);

  const travel = height + flake.size * 2 + 12;

  const style = useAnimatedStyle(() => {
    const t = fall.value;
    const angle = t * Math.PI * 2;
    return {
      transform: [
        { translateY: -flake.size - 6 + t * travel },
        { translateX: Math.sin(angle * 1.3) * flake.sway },
        { rotate: `${t * flake.spin}deg` },
        // Tumble: the flake narrows as it tips edge-on, then opens up again.
        { scaleX: flake.depth === 'far' ? 1 : 0.72 + 0.28 * Math.abs(Math.cos(angle * 1.7)) },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.flake,
        {
          left: flake.x * width - flake.size / 2,
          width: flake.size,
          height: flake.size,
          opacity: flake.opacity,
        },
        depthBlur(flake),
        style,
      ]}
    >
      {flake.depth === 'far' ? (
        <Speck size={flake.size} />
      ) : (
        <CrystalArt crystal={flake.crystal} size={flake.size} soft={flake.depth === 'near'} />
      )}
    </Animated.View>
  );
}

/**
 * Shallow depth of field on web: far specks and the closest crystals go a touch soft,
 * the middle layer stays sharp. Native keeps the soft edges drawn into the art.
 */
function depthBlur(flake: FlakeSpec) {
  if (Platform.OS !== 'web') return null;
  const px = flake.depth === 'far' ? 0.4 + (flake.size > 5 ? 0.8 : 0) : flake.depth === 'near' ? 0.7 : 0;
  return px ? ({ filter: `blur(${px}px)` } as object) : null;
}

/** An out-of-focus flake far away: a soft round glow, no hard edge. */
function Speck({ size }: { size: number }) {
  const id = `speck${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <Stop offset="0.45" stopColor="#F2F6FF" stopOpacity="0.7" />
          <Stop offset="1" stopColor="#E6EEFF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="5" cy="5" r="5" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Side branches per arm: [distance from center, branch length]. */
const BRANCHES: Record<Crystal, [number, number][]> = {
  dendrite: [
    [17, 13],
    [28, 10],
    [37, 6],
  ],
  fern: [
    [12, 6],
    [18, 9],
    [24, 9],
    [30, 7],
    [36, 5],
    [41, 3],
  ],
  plate: [[30, 5]],
};

const ARM_LENGTH: Record<Crystal, number> = { dendrite: 46, fern: 46, plate: 38 };

function hexPoints(r: number, rot = 0) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 + rot) * Math.PI) / 180;
    return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
  }).join(' ');
}

/** One ice crystal with six identical arms. Drawn in a 100 x 100 box centered on 0,0. */
function CrystalArt({ crystal, size, soft }: { crystal: Crystal; size: number; soft: boolean }) {
  const id = `ice${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const arm = ARM_LENGTH[crystal];
  const branches = BRANCHES[crystal];
  // Thin bright core over a wider faint stroke reads as translucent ice, not a cartoon outline.
  const halo = soft ? 7 : 5.5;
  const core = soft ? 2.6 : 2.2;

  const armShape = (
    <G>
      <Line x1="0" y1="0" x2="0" y2={-arm} stroke="#DCE8FF" strokeOpacity={0.35} strokeWidth={halo} strokeLinecap="round" />
      <Line x1="0" y1="0" x2="0" y2={-arm} stroke="#FFFFFF" strokeWidth={core} strokeLinecap="round" />
      {branches.map(([d, len], i) => {
        const dx = Math.sin(Math.PI / 3) * len;
        const dy = Math.cos(Math.PI / 3) * len;
        return (
          <G key={i}>
            <Line x1="0" y1={-d} x2={dx} y2={-d - dy} stroke="#DCE8FF" strokeOpacity={0.3} strokeWidth={halo * 0.75} strokeLinecap="round" />
            <Line x1="0" y1={-d} x2={-dx} y2={-d - dy} stroke="#DCE8FF" strokeOpacity={0.3} strokeWidth={halo * 0.75} strokeLinecap="round" />
            <Line x1="0" y1={-d} x2={dx} y2={-d - dy} stroke="#FFFFFF" strokeWidth={core * 0.75} strokeLinecap="round" />
            <Line x1="0" y1={-d} x2={-dx} y2={-d - dy} stroke="#FFFFFF" strokeWidth={core * 0.75} strokeLinecap="round" />
          </G>
        );
      })}
      {crystal === 'plate' ? (
        // Small faceted tip at the end of each arm, like a sectored plate crystal.
        <Polygon points={`0,${-arm - 5} 3.5,${-arm + 1} 0,${-arm + 4} -3.5,${-arm + 1}`} fill="#FFFFFF" fillOpacity={0.85} />
      ) : null}
    </G>
  );

  return (
    <Svg width={size} height={size} viewBox="-52 -52 104 104">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#E8F0FF" stopOpacity={soft ? '0.4' : '0.28'} />
          <Stop offset="0.6" stopColor="#D6E2FF" stopOpacity="0.08" />
          <Stop offset="1" stopColor="#D6E2FF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      {/* Faint icy glow around the crystal. */}
      <Circle cx="0" cy="0" r="52" fill={`url(#${id})`} />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <G key={deg} transform={`rotate(${deg})`}>
          {armShape}
        </G>
      ))}
      {/* Hexagonal center. Plates get a wide translucent hexagon with an inner ridge. */}
      {crystal === 'plate' ? (
        <>
          <Polygon points={hexPoints(17, 30)} fill="#EEF4FF" fillOpacity={0.35} stroke="#FFFFFF" strokeWidth={1.6} />
          <Polygon points={hexPoints(9, 30)} fill="none" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={1.1} />
        </>
      ) : (
        <Polygon points={hexPoints(6, 30)} fill="#FFFFFF" fillOpacity={0.9} />
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({
  flake: {
    position: 'absolute',
    top: 0,
  },
});
