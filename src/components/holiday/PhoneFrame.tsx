import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sans, serif } from '@/theme/type';

const FRAME = 393;

export function PhoneFrame({ children, testID }: { children: ReactNode; testID?: string }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const frame = Math.min(width, FRAME);
  const top = insets.top > 0 ? insets.top : 54;
  const bottom = Math.max(insets.bottom, 16);

  return (
    <View style={styles.screen}>
      <View style={[styles.frame, { width: frame }]} testID={testID}>
        <View style={{ height: top }} />
        <View style={styles.body}>{children}</View>
        <View style={{ height: bottom }} />
      </View>
    </View>
  );
}

export function ScreenHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable accessibilityLabel="Back" accessibilityRole="button" onPress={onBack} style={styles.back}>
          <Text style={styles.backChevron}>‹</Text>
        </Pressable>
      ) : (
        <View style={styles.back} />
      )}
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  testID,
  disabled,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.primary, disabled && styles.disabled, pressed && !disabled && styles.pressed]}
      testID={testID}
    >
      <Text style={styles.primaryLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#080C16',
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    maxWidth: FRAME,
    backgroundColor: '#080C16',
  },
  body: {
    flex: 1,
  },
  header: {
    height: 44,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  back: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#121923',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backChevron: {
    color: '#E3ECF8',
    fontSize: 26,
    lineHeight: 28,
    marginTop: -2,
  },
  title: {
    ...serif(22),
    color: '#FFFFFF',
    flex: 1,
  },
  primary: {
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6E9BB6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryLabel: {
    ...sans('semibold', 17),
    color: '#FFFFFF',
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.86,
  },
});
