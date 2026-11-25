import { Platform, type TextStyle } from 'react-native';

/**
 * Display serif. Newsreader is the closest open match to the OpenVelvet wordmark,
 * "Essential", and "$1,000" in the screenshot: narrow, low x-height, moderate contrast.
 * Swap these two names for the real brand face once the guidelines are shared.
 */
export const serifFamily = 'Newsreader_400Regular';
export const serifMediumFamily = 'Newsreader_500Medium';

type SansWeight = 'regular' | 'medium' | 'semibold';

const inter: Record<SansWeight, string> = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
};

/** iOS uses SF, like the real app. Web and Android use Inter, a touch smaller so it doesn't run wide. */
export function sans(weight: SansWeight = 'regular', size: number): TextStyle {
  if (Platform.OS === 'ios') {
    const fontWeight = weight === 'semibold' ? '600' : weight === 'medium' ? '500' : '400';
    return { fontSize: size, fontWeight };
  }
  return { fontFamily: inter[weight], fontSize: size - 0.5 };
}

/** Serif display text. Regular matches the wordmark and tier titles in the screenshot. */
export function serif(size: number, weight: 'regular' | 'medium' = 'regular'): TextStyle {
  return {
    fontFamily: weight === 'medium' ? serifMediumFamily : serifFamily,
    fontSize: size,
    fontWeight: '400',
    letterSpacing: -size * 0.012,
  };
}
