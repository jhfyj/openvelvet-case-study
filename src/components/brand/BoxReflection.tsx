import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';

/**
 * A faint mirror of the box on the polished platform under it (Jen, Nov 28).
 * The art is flipped upside down right under the base and fades out quickly,
 * so it reads as a soft reflection on the lit floor, not a second box.
 *
 * Sizing: pass the same width/height as the box art. `inset` is how far above the
 * bottom of the art the velvet base actually ends (the cutouts have a little room).
 */
export function BoxReflection({
  source,
  width,
  height,
  inset = 0,
  strength = 0.3,
  depth = 0.34,
  style,
}: {
  source: ImageProps['source'];
  width: number;
  height: number;
  inset?: number;
  strength?: number;
  depth?: number;
  style?: StyleProp<ViewStyle>;
}) {
  if (width <= 0 || height <= 0) return null;
  const h = height * depth;
  return (
    <View
      pointerEvents="none"
      style={[styles.wrap, { width, height: h, top: height - inset * 2, opacity: strength }, fade(), style]}
    >
      <Image
        accessible={false}
        contentFit="contain"
        source={source}
        // Flipped, the empty room under the base comes first, so the mirror line lands
        // exactly where the base meets the floor (the wrap starts 2 x inset above the art's bottom).
        style={{ position: 'absolute', left: 0, top: 0, width, height, transform: [{ scaleY: -1 }] }}
      />
    </View>
  );
}

/** Web: fade the reflection out top to bottom, and soften it a touch. */
function fade() {
  if (Platform.OS !== 'web') return null;
  const mask = 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 35%, rgba(0,0,0,0) 100%)';
  return { maskImage: mask, WebkitMaskImage: mask, filter: 'blur(1.2px)' } as object;
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    overflow: 'hidden',
  },
});
