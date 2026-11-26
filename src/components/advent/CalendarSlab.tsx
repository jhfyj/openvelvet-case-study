import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

import { advent, drawers, itemForDay, type AdventDrawer } from '@/content/advent';
import { serif } from '@/theme/type';

import { Jewel } from './Jewel';
import { DrawerWell, FoilFill, VelvetFill, material } from './Materials';

/** How far the box reaches back, drawn as an offset up and to the right. */
export type BoxDepth = { dx: number; dy: number };

/** Share of the drawer front's width. Matches the cube in Jen's Figma frame. */
export function boxDepth(width: number): BoxDepth {
  return { dx: width * 0.21, dy: width * 0.075 };
}

/** A drawer pulled all the way out comes this far along the depth. */
export const PULL = 0.9;

export type SlabGeometry = {
  width: number;
  height: number;
  pad: number;
  cw: number;
  ch: number;
  gap: number;
};

/** Cells are a touch wider than tall, like the reference calendar. */
const CELL_RATIO = 0.92;
/** How far an already opened drawer sits out, as a share of its height. */
export const AJAR = 0.11;

export function slabGeometry(width: number): SlabGeometry {
  const pad = Math.max(4, width * 0.034);
  const cw = (width - pad * 2) / advent.cols;
  const ch = cw * CELL_RATIO;
  const gap = Math.max(1.2, width * 0.0075);
  return { width, height: pad * 2 + ch * advent.rows, pad, cw, ch, gap };
}

export function drawerRect(drawer: AdventDrawer, g: SlabGeometry) {
  return {
    x: g.pad + drawer.col * g.cw + g.gap / 2,
    y: g.pad + drawer.row * g.ch + g.gap / 2,
    w: drawer.w * g.cw - g.gap,
    h: drawer.h * g.ch - g.gap,
  };
}

type SlabProps = {
  width: number;
  /** Small renders (home carousel, popup) drop the locks. */
  compact?: boolean;
  today: number;
  isOpened: (day: number) => boolean;
  isUnlocked: (day: number) => boolean;
  /** The drawer being pulled right now, driven by `lid` from 0 (shut) to 1 (fully out). */
  activeDay?: number | null;
  lid?: SharedValue<number>;
  /** "Open all 24": drawers in this order slide ajar one after another as `cascade` runs 0 to 1. */
  cascade?: SharedValue<number>;
  cascadeDays?: number[];
  shakeDay?: number | null;
  shake?: SharedValue<number>;
  onPressDrawer?: (day: number) => void;
  /** Set when the slab is the front of a 3D box: drawers pull out toward you along this depth and show their top and side. */
  depth?: BoxDepth;
};

/**
 * The advent calendar itself: a velvet case with 24 drawers in a bento grid.
 * Each drawer is a lid over a lined compartment. Opening slides the lid toward you.
 */
export function CalendarSlab({
  width,
  compact,
  today,
  isOpened,
  isUnlocked,
  activeDay = null,
  lid,
  cascade,
  cascadeDays = [],
  shakeDay = null,
  shake,
  onPressDrawer,
  depth,
}: SlabProps) {
  const g = slabGeometry(width);
  const zero = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [pulse]);

  const radius = depth ? 2 : Math.max(3, width * 0.018);

  return (
    <View style={[styles.slab, { width: g.width, height: g.height, borderRadius: radius }]}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
        <VelvetFill colors={material.caseColors} grainOpacity={0.3} />
        <View style={[styles.caseRim, { borderRadius: radius }]} />
      </View>

      {drawers.map((drawer) => (
        <Compartment key={`c${drawer.day}`} drawer={drawer} g={g} />
      ))}

      {drawers.map((drawer) => (
        <DrawerLid
          key={drawer.day}
          active={drawer.day === activeDay}
          cascade={cascade ?? zero}
          cascadeCount={cascadeDays.length}
          cascadeIndex={cascadeDays.indexOf(drawer.day)}
          depth={depth}
          compact={!!compact}
          drawer={drawer}
          g={g}
          lid={lid ?? zero}
          locked={!isUnlocked(drawer.day)}
          onPress={onPressDrawer}
          opened={isOpened(drawer.day)}
          pulse={pulse}
          shake={shake ?? zero}
          shaking={drawer.day === shakeDay}
          today={drawer.day === today && !isOpened(drawer.day)}
        />
      ))}
    </View>
  );
}

function Compartment({ drawer, g }: { drawer: AdventDrawer; g: SlabGeometry }) {
  const r = drawerRect(drawer, g);
  const item = itemForDay(drawer.day);
  const jewel = Math.min(r.w, r.h) * 0.7;
  return (
    <View pointerEvents="none" style={[styles.compartment, { left: r.x, top: r.y, width: r.w, height: r.h }]}>
      <DrawerWell height={r.h} width={r.w} />
      <View style={styles.center}>
        <Jewel gem={item.gem} kind={item.kind} metal={item.metal} size={jewel} />
      </View>
    </View>
  );
}

function DrawerLid({
  drawer,
  g,
  compact,
  opened,
  locked,
  today,
  active,
  lid,
  cascade,
  cascadeIndex,
  cascadeCount,
  shake,
  shaking,
  pulse,
  onPress,
  depth,
}: {
  drawer: AdventDrawer;
  g: SlabGeometry;
  compact: boolean;
  opened: boolean;
  locked: boolean;
  today: boolean;
  active: boolean;
  lid: SharedValue<number>;
  cascade: SharedValue<number>;
  cascadeIndex: number;
  cascadeCount: number;
  shake: SharedValue<number>;
  shaking: boolean;
  pulse: SharedValue<number>;
  onPress?: (day: number) => void;
  depth?: BoxDepth;
}) {
  const r = drawerRect(drawer, g);
  const foil = drawer.finish === 'foil';
  const travel = r.h + g.gap * 2;

  const style = useAnimatedStyle(() => {
    let open = opened ? AJAR : 0;
    if (active) open = Math.max(open, lid.value * 1.02);
    if (cascadeIndex >= 0 && cascadeCount > 0) {
      const t = Math.min(1, Math.max(0, (cascade.value * (cascadeCount + 4) - cascadeIndex) / 4));
      // Each drawer pops out, flashes its piece, and settles ajar.
      open = Math.max(open, t * AJAR + Math.sin(t * Math.PI) * 0.34);
    }
    const lifted = Math.min(1, open / AJAR);
    if (depth) {
      // Front of a box: the drawer comes straight out toward you, down and to the left on screen.
      return {
        zIndex: active ? 500 : open > 0 ? 10 + drawer.row * 8 - drawer.col : 1,
        shadowOpacity: 0.5 * lifted,
        shadowRadius: 3 + lifted * 5,
        transform: [
          { translateX: (shaking ? shake.value : 0) - open * PULL * depth.dx },
          { translateY: open * PULL * depth.dy },
        ],
      };
    }
    return {
      zIndex: open > 0 ? 10 + drawer.row : 1,
      shadowOpacity: 0.55 * lifted,
      shadowRadius: 4 + lifted * 6,
      transform: [
        { translateX: shaking ? shake.value : 0 },
        { translateY: open * travel },
        { scale: 1 + Math.min(open, 0.6) * 0.04 },
      ],
    };
  });

  // The drawer's own top and right side, seen once it is pulled out of the box.
  const openAmount = () => {
    'worklet';
    let open = opened ? AJAR : 0;
    if (active) open = Math.max(open, lid.value * 1.02);
    if (cascadeIndex >= 0 && cascadeCount > 0) {
      const t = Math.min(1, Math.max(0, (cascade.value * (cascadeCount + 4) - cascadeIndex) / 4));
      open = Math.max(open, t * AJAR + Math.sin(t * Math.PI) * 0.34);
    }
    return open;
  };
  const topSkew = depth ? -Math.atan2(depth.dx, depth.dy) : 0;
  const sideSkew = depth ? -Math.atan2(depth.dy, depth.dx) : 0;
  const drawerTop = useAnimatedStyle(() => {
    if (!depth) return { opacity: 0 };
    const h = openAmount() * PULL * depth.dy;
    return {
      opacity: h > 0.2 ? 1 : 0,
      height: h,
      top: -h,
      transform: [{ translateX: (h * depth.dx) / depth.dy / 2 }, { skewX: `${topSkew}rad` }],
    };
  });
  const drawerSide = useAnimatedStyle(() => {
    if (!depth) return { opacity: 0 };
    const w = openAmount() * PULL * depth.dx;
    return {
      opacity: w > 0.2 ? 1 : 0,
      width: w,
      transform: [{ translateY: -(w * depth.dy) / depth.dx / 2 }, { skewY: `${sideSkew}rad` }],
    };
  });

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.45 + pulse.value * 0.55,
  }));

  const numberSize = Math.max(6, Math.min(13, g.cw * 0.2));
  const notch = Math.max(2.5, Math.min(g.cw, g.ch) * 0.13);
  const notchLeft = Math.min(r.w / 2, g.cw / 2) - notch;
  const bigLetter = drawer.letter ? r.h * 0.74 : 0;

  return (
    <Animated.View style={[styles.lidWrap, { left: r.x, top: r.y, width: r.w, height: r.h }, style]}>
      {today ? (
        <Animated.View pointerEvents="none" style={[styles.todayGlow, glowStyle]} />
      ) : null}
      {depth ? (
        <>
          <Animated.View pointerEvents="none" style={[styles.drawerTop, drawerTop]}>
            <VelvetFill colors={['#3A5287', '#2A3F6B', '#21345B']} grainOpacity={0.3} />
          </Animated.View>
          <Animated.View pointerEvents="none" style={[styles.drawerSide, { left: r.w, height: r.h }, drawerSide]}>
            <VelvetFill colors={['#16223F', '#111B33', '#0C142A']} grainOpacity={0.3} />
          </Animated.View>
        </>
      ) : null}
      <Pressable
        accessibilityLabel={`Day ${drawer.day}${opened ? ', opened' : locked ? ', locked' : today ? ', today' : ''}`}
        accessibilityRole="button"
        disabled={!onPress}
        onPress={() => onPress?.(drawer.day)}
        style={styles.face}
        testID={`drawer-${drawer.day}`}
      >
        {foil ? <FoilFill /> : <VelvetFill />}
        <View style={[styles.lidEdge, foil && styles.lidEdgeFoil]} />
        <View
          style={[
            styles.notch,
            { width: notch * 2, height: notch * 2, borderRadius: notch, top: -notch, left: notchLeft },
          ]}
        />
        {drawer.letter ? (
          <View pointerEvents="none" style={styles.center}>
            <Text style={[styles.letter, { fontSize: bigLetter, lineHeight: bigLetter * 1.08 }]}>{drawer.letter}</Text>
          </View>
        ) : null}
        <View pointerEvents="none" style={[styles.numberRow, { left: numberSize * 0.45, bottom: numberSize * 0.3 }]}>
          <Text
            style={[
              styles.number,
              { fontSize: numberSize, lineHeight: numberSize * 1.2, color: foil ? material.foilNumber : material.velvetNumber },
              today && !foil && styles.numberToday,
            ]}
          >
            {drawer.day}
          </Text>
          {locked && !compact ? <LockGlyph color={foil ? material.foilNumber : material.velvetNumber} size={numberSize * 0.72} /> : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

function LockGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg height={size} style={styles.lock} viewBox="0 0 10 12" width={size * 0.84}>
      <Path d="M2.6 5.2 V3.6 A2.4 2.4 0 0 1 7.4 3.6 V5.2" fill="none" stroke={color} strokeWidth={1.3} />
      <Rect fill={color} height={6} rx={1.2} width={8} x={1} y={5.2} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  slab: {
    backgroundColor: material.seam,
    shadowColor: '#000000',
    shadowOpacity: 0.6,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 16 },
  },
  caseRim: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: 'rgba(188,214,252,0.14)',
  },
  compartment: {
    position: 'absolute',
    backgroundColor: material.seam,
    overflow: 'hidden',
    borderRadius: 1.5,
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  drawerSide: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
  },
  lidWrap: {
    position: 'absolute',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
  },
  face: {
    flex: 1,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  lidEdge: {
    ...StyleSheet.absoluteFill,
    borderTopWidth: 1,
    borderLeftWidth: 0.5,
    borderColor: 'rgba(214,228,250,0.16)',
    borderRadius: 1.5,
  },
  lidEdgeFoil: {
    borderColor: 'rgba(255,255,255,0.55)',
  },
  notch: {
    position: 'absolute',
    backgroundColor: '#070C1A',
    borderWidth: 0.5,
    borderColor: 'rgba(214,228,250,0.12)',
  },
  letter: {
    ...serif(20, 'regular'),
    color: material.velvetLetter,
    textShadowColor: 'rgba(188,214,252,0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  numberRow: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  number: {
    ...serif(12, 'regular'),
  },
  numberToday: {
    color: '#FFFFFF',
  },
  lock: {
    marginLeft: 3,
    opacity: 0.75,
  },
  todayGlow: {
    position: 'absolute',
    top: -2.5,
    left: -2.5,
    right: -2.5,
    bottom: -2.5,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: material.ring,
    shadowColor: material.ring,
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
});
