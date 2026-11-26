import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';

import { glossy, velvet } from '@/theme/velvet';
import { sans } from '@/theme/type';

/** The steel-blue glass pill from "Buy for $50". Every primary action uses it. */
export function GlossyButton({
  label,
  detail,
  onPress,
  disabled,
  testID,
  height = 56,
  style,
}: {
  label: string;
  /** Optional second line, like a price, for buttons that sit side by side. */
  detail?: string;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const radius = height / 2;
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
        colors={[...glossy.colors]}
        locations={[...glossy.locations]}
        style={[styles.glossyFill, { borderRadius: radius }]}
      >
        {/* Side sheen, so the ends read as rounded glass. */}
        <LinearGradient
          colors={['rgba(186,214,228,0.5)', 'rgba(186,214,228,0)', 'rgba(186,214,228,0)', 'rgba(186,214,228,0.45)']}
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
        <Text numberOfLines={1} style={[styles.glossyLabel, detail ? styles.glossyLabelTight : null]}>{label}</Text>
        {detail ? <Text style={styles.glossyDetail}>{detail}</Text> : null}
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
}: {
  label: string;
  onPress?: () => void;
  testID?: string;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={selected != null ? { selected } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed, style]}
      testID={testID}
    >
      <Text style={styles.chipText}>{label}</Text>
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
  glossyLabelTight: {
    fontSize: 16,
    lineHeight: 19,
  },
  glossyDetail: {
    ...sans('regular', 13),
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 16,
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
  chipSelected: {
    backgroundColor: velvet.chip,
  },
  chipText: {
    ...sans('regular', 16),
    color: '#FFFFFF',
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
