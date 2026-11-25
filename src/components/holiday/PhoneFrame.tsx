import { type ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon, CircleButton, GlossyButton } from '@/components/brand/Controls';
import { serif } from '@/theme/type';
import { screenGradient, velvet } from '@/theme/velvet';

const FRAME = 393;

/** Same frame and background as the Boxes screen, so the flow feels like one app. */
export function PhoneFrame({
  children,
  testID,
  glow = true,
}: {
  children: ReactNode;
  testID?: string;
  /** The blue band behind the hero. Turn off for list screens. */
  glow?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const frame = Math.min(width, FRAME);
  const top = insets.top > 0 ? insets.top : 54;
  const bottom = Math.max(insets.bottom, 16);

  return (
    <View style={styles.screen}>
      <View style={[styles.frame, { width: frame }]} testID={testID}>
        {glow ? (
          <LinearGradient
            colors={[...screenGradient.colors]}
            locations={[...screenGradient.locations]}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <LinearGradient
            colors={[velvet.inkTop, '#0E1626', velvet.ink]}
            locations={[0, 0.25, 0.6]}
            style={StyleSheet.absoluteFill}
          />
        )}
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
        <CircleButton label="Back" onPress={onBack} size={34}>
          <BackIcon />
        </CircleButton>
      ) : (
        <View style={styles.backSpacer} />
      )}
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

/** Primary action for the flow. Same glossy pill as "Buy for $50". */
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
  return <GlossyButton disabled={disabled} label={label} onPress={onPress} testID={testID} height={55} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: velvet.ink,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    maxWidth: FRAME,
    backgroundColor: velvet.ink,
  },
  body: {
    flex: 1,
  },
  header: {
    height: 44,
    marginTop: 4,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backSpacer: {
    width: 34,
    height: 34,
  },
  title: {
    ...serif(23),
    color: velvet.text,
    letterSpacing: -0.4,
    flex: 1,
  },
});
