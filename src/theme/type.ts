import { Platform, type TextStyle } from 'react-native';

/** Literata is the stand-in for the unidentified display serif. */
export const serifFamily = 'Literata_400Regular';

type SansWeight = 'regular' | 'medium' | 'semibold';

const inter: Record<SansWeight, string> = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
};

/** iOS uses SF. Web and Android use Inter, slightly smaller so it doesn't run wide. */
export function sans(weight: SansWeight = 'regular', size: number): TextStyle {
  if (Platform.OS === 'ios') {
    const fontWeight = weight === 'semibold' ? '600' : weight === 'medium' ? '500' : '400';
    return { fontSize: size, fontWeight };
  }
  return { fontFamily: inter[weight], fontSize: size - 0.5 };
}

export function serif(size: number): TextStyle {
  return { fontFamily: serifFamily, fontSize: size, fontWeight: '400' };
}
