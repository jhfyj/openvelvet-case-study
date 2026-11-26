import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';

import { glossy, glossyFestive, velvet } from '@/theme/velvet';
import { sans } from '@/theme/type';

/** The steel-blue glass pill from "Buy for $50". Every primary action uses it. */
export function GlossyButton({
  label,
  onPress,
  disabled,
  testID,
  height = 56,
  style,
  tone = 'velvet',
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
  /** `festive` is the holiday red version of the same pill. */
  tone?: 'velvet' | 'festive';
}) {
  const radius = height / 2;
  const fill = tone === 'festive' ? glossyFestive : glossy;
  const sheen = tone === 'festive' ? glossyFestive.sheen : 'rgba(186,214,228,';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        { height, borderRadius: radius, overflow: 'hidden', alignSelf: 'stretch' },
        disabled && styles.disabled,
        pressed && !disabled && styles.glossyPressed,
        style,
      ]}
      testID={testID}
    >
      <LinearGradient
        colors={[...fill.colors]}
        locations={[...fill.locations]}
        style={[styles.glossyFill, { borderRadius: radius }]}
      >
        {/* Side sheen, so the ends read as rounded glass. */}
        <LinearGradient
          colors={[`${sheen}0.5)`, `${sheen}0)`, `${sheen}0)`, `${sheen}0.45)`]}
          end={{ x: 1, y: 0.5 }}
          locations={[0, 0.2, 0.8, 1]}
          start={{ x: 0, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Soft top highlight. */}
        <LinearGradient
          colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0)']}
          locations={[0, 0.3]}
          style={StyleSheet.absoluteFill}
        />
        <Text style={styles.glossyLabel}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

/** Dark pill like "What's inside?". Use for secondary actions and tags. */
export function ChipButton({
  label,
  onPress,
  testID,
  selected,
  style,
  tone = 'velvet',
  icon,
}: {
  label: string;
  onPress?: () => void;
  testID?: string;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  /** `festive` is the red velvet version for the Holiday Box, matching the popover's red close button. */
  tone?: 'velvet' | 'festive';
  /** Small glyph after the label, e.g. the up arrow on "Higher drop rates". */
  icon?: 'up';
}) {
  const festive = tone === 'festive';
  const textColor = festive ? '#FFF4F2' : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={selected != null ? { selected } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        festive && styles.chipFestive,
        pressed && styles.pressed,
        style,
      ]}
      testID={testID}
    >
      <View style={styles.chipRow}>
        <Text style={[styles.chipText, festive && styles.chipTextFestive]}>{label}</Text>
        {icon === 'up' ? <UpArrowIcon color={textColor} /> : null}
      </View>
    </Pressable>
  );
}

/** Round control like the profile button: chip fill, thin lighter border. */
export function CircleButton({
  children,
  onPress,
  label,
  size = 32,
  testID,
  tone = 'chip',
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  label: string;
  size?: number;
  testID?: string;
  tone?: 'chip' | 'surface';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: tone === 'chip' ? velvet.chip : velvet.surface,
          borderColor: tone === 'chip' ? velvet.chipBorderStrong : velvet.surfaceBorder,
        },
        pressed && styles.pressed,
        style,
      ]}
      testID={testID}
    >
      {children}
    </Pressable>
  );
}

export function CloseIcon({ size = 12, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12">
      <Path d="M2 2 L10 10 M10 2 L2 10" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Thin up arrow, sized to sit after chip text. */
export function UpArrowIcon({ size = 12, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12">
      <Path d="M6 10.5 V1.8 M2.4 5.2 L6 1.6 L9.6 5.2" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function BackIcon({ size = 14, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Path d="M8.5 2.5 L4 7 L8.5 11.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** Thin divider used above and below the stats row. */
export function Hairline({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.hairline, style]} />;
}

const styles = StyleSheet.create({
  glossyFill: {
    flex: 1,
    borderWidth: 1,
    borderColor: glossy.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glossyLabel: {
    ...sans('medium', 17),
    color: '#FFFFFF',
    textShadowColor: 'rgba(20, 40, 56, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  glossyPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.4,
  },
  chip: {
    alignSelf: 'center',
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: velvet.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chipSelected: {
    backgroundColor: velvet.chip,
  },
  chipText: {
    ...sans('regular', 16),
    color: '#FFFFFF',
  },
  /** Deep red velvet pill with a blush edge and a soft red glow (Holiday Box). */
  chipFestive: {
    backgroundColor: 'rgba(120, 18, 32, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255, 176, 170, 0.38)',
    shadowColor: '#E0303F',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  chipTextFestive: {
    color: '#FFF4F2',
  },
  circle: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hairline: {
    height: 1,
    backgroundColor: velvet.hairline,
  },
  pressed: {
    opacity: 0.72,
  },
});
