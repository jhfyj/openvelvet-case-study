import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

/**
 * A soft dark pool, drawn as a gradient instead of a blurred block (Dec 1, phone lag).
 * A CSS blur filter has to be recomputed every frame something around it moves, and the
 * carousel moves every box at once. A gradient is drawn once and costs nothing to move.
 *
 * Give it the same box the old blurred pill used (left/right/bottom/height) plus how soft
 * the edge should be; the pool spreads `soft` px past that box, like the blur did.
 */
export function SoftShadow({
  left,
  right,
  bottom,
  height,
  soft,
  color,
  opacity,
}: {
  left: number;
  right: number;
  bottom: number;
  height: number;
  soft: number;
  color: string;
  opacity: number;
}) {
  const id = `ss${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const pad = soft * 1.5;
  return (
    <View
      pointerEvents="none"
      style={[styles.wrap, { left: left - pad, right: right - pad, bottom: bottom - pad, height: height + pad * 2 }]}
    >
      <Svg height="100%" preserveAspectRatio="none" viewBox="0 0 100 100" width="100%">
        <Defs>
          <RadialGradient cx="50%" cy="50%" id={id} r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="0.45" stopColor={color} stopOpacity={opacity * 0.85} />
            <Stop offset="0.75" stopColor={color} stopOpacity={opacity * 0.35} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx="50" cy="50" fill={`url(#${id})`} rx="50" ry="50" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
  },
});
