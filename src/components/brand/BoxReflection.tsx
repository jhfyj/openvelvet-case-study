import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';

import { BOX_REFLECTIONS } from '@/content/box-reflections';

/** The box cutouts all share this frame. */
const ART_W = 727;
const ART_H = 594;

/**
 * A faint mirror of the box on the polished platform under it (Jen, Nov 28).
 *
 * Wraps the base (Jen, Dec 1): the box is an octagon, so its side corners stand higher than
 * the front edge. Mirroring the whole picture on one line left the reflection's corners
 * hanging below the box's corners. The reflection is now baked per box
 * (scripts/bake_reflections.py): every column is mirrored about its own bottom edge, so it
 * starts right under the slanted corners and follows them. The fade and the softening are in
 * the image too, so this is one plain picture: no mask and no blur filter for the phone to
 * redraw while the carousel moves.
 *
 * Sizing: pass the same width/height as the box art. `inset` and `depth` only matter for art
 * that has no baked reflection (the old single-line mirror is kept as a fallback).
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

  const baked = BOX_REFLECTIONS.get(source as unknown);
  if (baked) {
    // Same 'contain' fit as the art, so the reflection lands on the drawn box.
    const s = Math.min(width / ART_W, height / ART_H);
    const artW = ART_W * s;
    const artH = ART_H * s;
    const left = (width - artW) / 2;
    const top = (height - artH) / 2 + baked.top * artH;
    return (
      <Image
        accessible={false}
        contentFit="fill"
        pointerEvents="none"
        source={baked.image}
        style={[styles.baked, { left, top, width: artW, height: baked.height * artH, opacity: strength }, style as object]}
      />
    );
  }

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
        style={{ position: 'absolute', left: 0, top: 0, width, height, transform: [{ scaleY: -1 }] }}
      />
    </View>
  );
}

/** Web: fade the fallback reflection out top to bottom, and soften it a touch. */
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
  baked: {
    position: 'absolute',
  },
});
