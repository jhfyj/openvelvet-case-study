import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';

import { PhoneFrame, PrimaryButton, ScreenHeader } from '@/components/holiday/PhoneFrame';
import { holidayGifts, type JewelryGift } from '@/content/gifts';
import { useGiftFlow } from '@/gift/GiftFlowContext';
import { sans, serif } from '@/theme/type';

export default function GiftPickerScreen() {
  const { setSelected, setKept } = useGiftFlow();
  const [current, setCurrent] = useState<string | null>(null);

  const continueToDetails = () => {
    const gift = holidayGifts.find((item) => item.id === current);
    if (!gift) return;
    setSelected(gift);
    setKept(false);
    router.push('/holiday/details' as Href);
  };

  return (
    <PhoneFrame glow={false} testID="gift-picker">
      <ScreenHeader title="The holiday edit" onBack={() => router.back()} />
      <Text style={styles.intro}>Six pieces from the box. Choose one to keep, or to send.</Text>
      <ScrollView contentContainerStyle={styles.grid}>
        {holidayGifts.map((gift) => (
          <GiftCard
            gift={gift}
            key={gift.id}
            onPress={() => setCurrent(gift.id)}
            selected={current === gift.id}
          />
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton disabled={current == null} label="Continue" onPress={continueToDetails} testID="continue-gift" />
      </View>
    </PhoneFrame>
  );
}

function GiftCard({
  gift,
  selected,
  onPress,
}: {
  gift: JewelryGift;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.cardSelected, pressed && styles.pressed]}
      testID={`gift-${gift.id}`}
    >
      <View style={styles.mark}>
        <JewelMark name={gift.id} />
      </View>
      <Text style={styles.name}>{gift.name}</Text>
      <Text style={styles.designer}>{gift.designer}</Text>
      <Text style={styles.metal}>{gift.metal}</Text>
    </Pressable>
  );
}

function JewelMark({ name }: { name: string }) {
  if (name === 'pearl-station') {
    return (
      <Svg width={54} height={36} viewBox="0 0 54 36">
        <Path d="M4 18 H50" stroke="#C9D4E8" strokeWidth="1.4" />
        <Circle cx="16" cy="18" r="4" fill="#F4F7FF" />
        <Circle cx="27" cy="18" r="5.5" fill="#FFFFFF" />
        <Circle cx="38" cy="18" r="4" fill="#F4F7FF" />
      </Svg>
    );
  }
  if (name === 'garnet-drops') {
    return (
      <Svg width={40} height={40} viewBox="0 0 40 40">
        <Path d="M14 6 V12 M26 6 V12" stroke="#C9D4E8" strokeWidth="1.6" />
        <Path d="M14 12 C10 16 10 26 14 30 C18 26 18 16 14 12 Z" fill="#8E2436" />
        <Path d="M26 12 C22 16 22 26 26 30 C30 26 30 16 26 12 Z" fill="#8E2436" />
      </Svg>
    );
  }
  if (name === 'ivory-cuff') {
    return (
      <Svg width={48} height={32} viewBox="0 0 48 32">
        <Path d="M6 8 H42 C42 22 36 28 24 28 C12 28 6 22 6 8 Z" fill="#E8EEF8" stroke="#C9D4E8" strokeWidth="1.5" />
      </Svg>
    );
  }
  if (name === 'line-bracelet') {
    return (
      <Svg width={48} height={28} viewBox="0 0 48 28">
        <Path d="M4 16 C12 6 36 6 44 16" stroke="#C9D4E8" strokeWidth="1.4" fill="none" />
        <Circle cx="14" cy="12" r="2" fill="#F4F7FF" />
        <Circle cx="24" cy="9" r="2" fill="#F4F7FF" />
        <Circle cx="34" cy="12" r="2" fill="#F4F7FF" />
      </Svg>
    );
  }
  if (name === 'noir-signet') {
    return (
      <Svg width={36} height={36} viewBox="0 0 36 36">
        <Circle cx="18" cy="20" r="9" stroke="#DCE5F5" strokeWidth="2" fill="none" />
        <Circle cx="18" cy="12" r="5" fill="#1A1A1A" stroke="#C9D4E8" strokeWidth="1.2" />
      </Svg>
    );
  }
  return (
    <Svg width={40} height={36} viewBox="0 0 40 36">
      <Circle cx="12" cy="20" r="7" stroke="#DCE5F5" strokeWidth="2" fill="none" />
      <Circle cx="28" cy="20" r="7" stroke="#DCE5F5" strokeWidth="2" fill="none" />
      <Circle cx="12" cy="10" r="3" fill="#F4F7FF" />
      <Circle cx="28" cy="10" r="3" fill="#F4F7FF" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  intro: {
    ...sans('regular', 15),
    color: '#C7CAD1',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    gap: 12,
    paddingBottom: 16,
  },
  card: {
    width: '47%',
    backgroundColor: '#17213B',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#24314F',
    padding: 14,
    gap: 4,
    minHeight: 168,
  },
  cardSelected: {
    borderColor: '#BCD6FC',
    backgroundColor: '#1C2847',
  },
  pressed: {
    opacity: 0.86,
  },
  mark: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  name: {
    ...serif(18),
    color: '#FFFFFF',
  },
  designer: {
    ...sans('regular', 13),
    color: '#B8C5E6',
  },
  metal: {
    ...sans('regular', 12),
    color: '#8EA0BE',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
});
