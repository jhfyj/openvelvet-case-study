import { router, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { HolidayScene } from '@/components/holiday/HolidayArt';
import { PhoneFrame, PrimaryButton, ScreenHeader } from '@/components/holiday/PhoneFrame';
import { Snow } from '@/components/holiday/Snow';
import { holidayBox } from '@/content/holiday-box';
import { sans, serif } from '@/theme/type';

export default function HolidayBoxScreen() {
  return (
    <PhoneFrame testID="holiday-box">
      <Snow />
      <ScreenHeader title="OpenVelvet" onBack={() => router.back()} />
      <View style={styles.scene}>
        <HolidayScene />
      </View>
      <View style={styles.copy}>
        <Text style={styles.kicker}>Seasonal drop</Text>
        <Text style={styles.name}>{holidayBox.name}</Text>
        <Text style={styles.caption}>A free box, wrapped in white ribbon. Open it, then choose a piece to keep or send.</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  kicker: {
    ...sans('medium', 12),
    color: '#C6A36A',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  name: {
    ...serif(32),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  caption: {
    ...sans('regular', 15),
    color: '#C7CAD1',
    textAlign: 'center',
    marginBottom: 8,
  },
});
