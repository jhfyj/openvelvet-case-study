import { type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { CalendarSlab, boxDepth, slabGeometry } from './CalendarSlab';
import { VelvetFill } from './Materials';

type SlabProps = Omit<ComponentProps<typeof CalendarSlab>, 'depth'>;

/**
 * The advent calendar as a 3D box, like the cube in Jen's Figma frame: the bento drawer front
 * faces you, with the velvet top and right side of the box receding up and to the right.
 *
 * The layout box is the drawer front only (width x slab height), so drawer math stays the same.
 * The top and side hang outside it. Use boxOffset() to center the whole box visually.
 */
export function CalendarBox(props: SlabProps) {
  const g = slabGeometry(props.width);
  const { dx, dy } = boxDepth(props.width);
  const sideSkew = -Math.atan2(dy, dx);
  const topSkew = -Math.atan2(dx, dy);

  return (
    <View style={{ width: g.width, height: g.height }}>
      {/* Right side: darker, the light comes from the upper left. */}
      <View
        pointerEvents="none"
        style={[
          styles.face,
          {
            left: g.width - 0.5,
            top: 0,
            width: dx + 0.5,
            height: g.height,
            transform: [{ translateY: -dy / 2 }, { skewY: `${sideSkew}rad` }],
          },
        ]}
      >
        <VelvetFill colors={['#17244A', '#111B38', '#0B1329']} grainOpacity={0.3} />
        <LinearGradient
          colors={['rgba(3,6,14,0)', 'rgba(3,6,14,0.45)']}
          end={{ x: 1, y: 0.5 }}
          start={{ x: 0, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.sideEdge} />
      </View>

      {/* Top: the brightest face, with a soft sheen toward the front edge. */}
      <View
        pointerEvents="none"
        style={[
          styles.face,
          {
            left: 0,
            top: -dy,
            width: g.width,
            height: dy + 0.5,
            transform: [{ translateX: dx / 2 }, { skewX: `${topSkew}rad` }],
          },
        ]}
      >
        <VelvetFill colors={['#3A5288', '#2C4372', '#22365F']} grainOpacity={0.3} />
        <LinearGradient
          colors={['rgba(214,228,250,0)', 'rgba(214,228,250,0.16)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.topEdge} />
      </View>

      <CalendarSlab {...props} depth={{ dx, dy }} />

      {/* A crisp highlight where the front meets the top. */}
      <View pointerEvents="none" style={[styles.frontRim, { width: g.width }]} />
    </View>
  );
}

/** Shift that centers the whole box (front plus the top and side) on the layout spot. */
export function boxOffset(width: number) {
  const { dx, dy } = boxDepth(width);
  return { x: -dx / 2, y: dy / 2 };
}

/** Full drawn size of the box, top and side included. */
export function boxExtent(width: number) {
  const g = slabGeometry(width);
  const { dx, dy } = boxDepth(width);
  return { width: g.width + dx, height: g.height + dy };
}

/** Widest box whose drawn size fits the given space. */
export function boxWidthToFit(maxWidth: number, maxHeight: number) {
  const unit = boxExtent(100);
  return Math.floor(Math.min((maxWidth / unit.width) * 100, (maxHeight / unit.height) * 100));
}

const styles = StyleSheet.create({
  face: {
    position: 'absolute',
    overflow: 'hidden',
  },
  sideEdge: {
    ...StyleSheet.absoluteFill,
    borderTopWidth: 1,
    borderColor: 'rgba(188,214,252,0.16)',
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(188,214,252,0.22)',
  },
  frontRim: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 1,
    backgroundColor: 'rgba(214,228,250,0.35)',
  },
});
