import { StyleSheet } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import type { AdventItem } from '@/content/advent';

import { Jewel } from './Jewel';
import { DrawerWell } from './Materials';

const SPARKS = [
  { x: 0.18, y: 0.22, s: 12, d: 0 },
  { x: 0.82, y: 0.18, s: 16, d: 0.15 },
  { x: 0.88, y: 0.66, s: 10, d: 0.3 },
  { x: 0.12, y: 0.74, s: 14, d: 0.22 },
  { x: 0.5, y: 0.1, s: 9, d: 0.4 },
];

/**
 * Looking straight down into the open drawer. It is drawn at exactly the size and place the
 * camera zoom ends on, so the swap from the calendar is invisible. Then the piece lifts off the lining.
 */
export function TrayReveal({
  item,
  width,
  height,
  tray,
  rise,
}: {
  item: AdventItem;
  width: number;
  height: number;
  tray: SharedValue<number>;
  rise: SharedValue<number>;
}) {
  const jewel = Math.min(width, height) * 0.7;

  const boxStyle = useAnimatedStyle(() => ({ opacity: tray.value }));
  const jewelStyle = useAnimatedStyle(() => {
    const r = rise.value;
    return {
      transform: [{ translateY: -r * height * 0.07 }, { scale: 1 + r * 0.3 }],
    };
  });
  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(rise.value, [0, 0.6, 1], [0, 0.9, 0.75]),
    transform: [{ scale: 0.6 + rise.value * 0.5 }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[{ width, height }, styles.box, boxStyle]} testID="tray-reveal">
      <DrawerWell height={height} width={width} />
      <Animated.View style={[styles.center, glowStyle]}>
        <Svg height={height} viewBox="0 0 100 100" width={width}>
          <Defs>
            <RadialGradient cx="50%" cy="50%" id="trayGlow" rx="50%" ry="50%">
              <Stop offset="0" stopColor="#E4EFFF" stopOpacity="0.55" />
              <Stop offset="0.4" stopColor="#87A2DA" stopOpacity="0.22" />
              <Stop offset="1" stopColor="#364F7B" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx={50} cy={48} fill="url(#trayGlow)" rx={48} ry={46} />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.center, jewelStyle]}>
        <Jewel gem={item.gem} kind={item.kind} metal={item.metal} shadow={false} size={jewel} />
      </Animated.View>
      {SPARKS.map((spark, i) => (
        <Spark key={i} height={height} rise={rise} spark={spark} width={width} />
      ))}
    </Animated.View>
  );
}

function Spark({
  spark,
  width,
  height,
  rise,
}: {
  spark: (typeof SPARKS)[number];
  width: number;
  height: number;
  rise: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, (rise.value - spark.d) / 0.5));
    return {
      opacity: Math.sin(t * Math.PI) * 0.95,
      transform: [{ scale: 0.4 + t * 0.8 }, { rotate: `${t * 45}deg` }],
    };
  });
  return (
    <Animated.View style={[styles.spark, { left: spark.x * width - spark.s / 2, top: spark.y * height - spark.s / 2 }, style]}>
      <Svg height={spark.s} viewBox="0 0 20 20" width={spark.s}>
        <Path d="M10 0 L11.6 8.4 L20 10 L11.6 11.6 L10 20 L8.4 11.6 L0 10 L8.4 8.4 Z" fill="#EAF2FF" />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
    borderRadius: 1.5,
    shadowColor: '#87A2DA',
    shadowOpacity: 0.35,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spark: {
    position: 'absolute',
  },
});
