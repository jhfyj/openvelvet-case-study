import { router, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { HolidayScene } from '@/components/holiday/HolidayArt';
import { PhoneFrame, PrimaryButton, ScreenHeader } from '@/components/holiday/PhoneFrame';
import { Snow } from '@/components/holiday/Snow';
import { holidayBox } from '@/content/holiday-box';
import { sans, serif } from '@/theme/type';
import { velvet } from '@/theme/velvet';

export default function HolidayBoxScreen() {
  return (
    <PhoneFrame testID="holiday-box">
      <Snow />
      <ScreenHeader title="OpenVelvet" onBack={() => router.back()} />
      <View style={styles.scene}>
        <HolidayScene />
      </View>
      <View style={styles.copy}>
        <View style={styles.eyebrow}>
          <Text style={styles.eyebrowText}>Holiday drop</Text>
        </View>
        <Text style={styles.name}>{holidayBox.name}</Text>
        <Text style={styles.caption}>
          A free box, wrapped in white ribbon. Open it, then choose a piece to keep or send.
        </Text>
        <PrimaryButton label="Claim your gift" onPress={() => router.push('/holiday/picker' as Href)} testID="claim-gift" />
      </View>
    </PhoneFrame>
  );
}

const styles = StyleSheet.create({
  scene: {
    flex: 1,
  },
  copy: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  eyebrow: {
    alignSelf: 'center',
    height: 28,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: velvet.surface,
    justifyContent: 'center',
    marginBottom: 2,
  },
  eyebrowText: {
    ...sans('regular', 14),
    color: velvet.label,
  },
  name: {
    ...serif(37),
    color: velvet.text,
    textAlign: 'center',
    lineHeight: 42,
  },
  caption: {
    ...sans('regular', 15.5),
    lineHeight: 22,
    color: velvet.label,
    textAlign: 'center',
    marginBottom: 14,
    paddingHorizontal: 8,
  },
});
