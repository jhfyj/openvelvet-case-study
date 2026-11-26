import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import grain from '../../../assets/advent/velvet-grain.png';

/**
 * Calendar materials. All colors stay inside the Velvet palette:
 * navy velvet for the case and most drawers, steel foil (the Buy button's glass, flattened)
 * for the accent drawers, and a lighter lining inside each drawer.
 */
export const material = {
  caseColors: ['#1D2C52', '#152140', '#0F182F'] as const,
  seam: '#0A1124',
  velvet: ['#2E4373', '#21335C', '#182647'] as const,
  velvetLetter: '#D3DFEF',
  velvetNumber: '#9FB2D3',
  foil: ['#E6EEF5', '#B3C8D8', '#86A2B9', '#C9D9E5', '#7393AC'] as const,
  foilLocations: [0, 0.28, 0.52, 0.74, 1] as const,
  foilNumber: '#1E3152',
  lining: ['#33497A', '#25385F', '#1A2949'] as const,
  ring: '#BCD6FC',
};

/** Velvet: a soft diagonal sheen with a tiled nap grain on top. */
export function VelvetFill({
  colors = material.velvet,
  grainOpacity = 0.32,
  style,
}: {
  colors?: readonly [string, string, ...string[]];
  grainOpacity?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <LinearGradient colors={[...colors] as [string, string, ...string[]]} end={{ x: 1, y: 1 }} start={{ x: 0, y: 0 }} style={StyleSheet.absoluteFill} />
      <Image resizeMode="repeat" source={grain} style={[styles.grain, { opacity: grainOpacity }]} />
    </View>
  );
}

/** Steel foil for the accent drawers. */
export function FoilFill({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <LinearGradient
        colors={[...material.foil]}
        end={{ x: 1, y: 0.85 }}
        locations={[...material.foilLocations]}
        start={{ x: 0, y: 0.15 }}
        style={StyleSheet.absoluteFill}
      />
      <Image resizeMode="repeat" source={grain} style={[styles.grain, { opacity: 0.1 }]} />
    </View>
  );
}

/** Inside of a drawer: lighter velvet lining, dark walls at the top and sides. */
export function DrawerLining({ depth = 0.22 }: { depth?: number }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <VelvetFill colors={material.lining} grainOpacity={0.28} />
      <LinearGradient
        colors={['rgba(3,6,14,0.78)', 'rgba(3,6,14,0)']}
        locations={[0, 1]}
        style={[styles.wallTop, { height: `${depth * 100}%` }]}
      />
      <LinearGradient
        colors={['rgba(3,6,14,0.5)', 'rgba(3,6,14,0)']}
        end={{ x: 1, y: 0 }}
        start={{ x: 0, y: 0 }}
        style={[styles.wallLeft, { width: `${depth * 55}%` }]}
      />
      <LinearGradient
        colors={['rgba(3,6,14,0)', 'rgba(3,6,14,0.4)']}
        end={{ x: 1, y: 0 }}
        start={{ x: 0, y: 0 }}
        style={[styles.wallRight, { width: `${depth * 55}%` }]}
      />
      <LinearGradient
        colors={['rgba(180,200,240,0)', 'rgba(180,200,240,0.12)']}
        style={[styles.wallBottom, { height: `${depth * 40}%` }]}
      />
    </View>
  );
}

/**
 * A drawer seen from straight above: velvet walls around a lined floor.
 * Used at calendar size and at full-screen size, so the zoom into the drawer matches exactly.
 */
export function DrawerWell({ width, height }: { width: number; height: number }) {
  const wall = Math.max(1, Math.min(width, height) * 0.09);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <VelvetFill colors={['#26385F', '#1A2949', '#121D36']} grainOpacity={0.3} />
      <LinearGradient colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0)']} style={[styles.wallTop, { height: wall }]} />
      <View style={[styles.floor, { top: wall, left: wall, right: wall, bottom: wall * 0.8, borderRadius: wall * 0.35 }]}>
        <DrawerLining />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floor: {
    position: 'absolute',
    overflow: 'hidden',
  },
  grain: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  wallTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  wallLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  wallRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
  },
  wallBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});
