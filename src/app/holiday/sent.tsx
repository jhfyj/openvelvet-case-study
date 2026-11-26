import { router, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { HolidayScene } from '@/components/holiday/HolidayArt';
import { PhoneFrame, PrimaryButton } from '@/components/holiday/PhoneFrame';
import { Snow } from '@/components/holiday/Snow';
import { useGiftFlow } from '@/gift/GiftFlowContext';
import { sans, serif } from '@/theme/type';

export default function GiftSentScreen() {
  const { selected: piece, giftBox, recipient, schedule, kept, note, reset } = useGiftFlow();
  const selected = giftBox ? { name: recipient ? `${giftBox.name} for ${recipient}` : giftBox.name } : piece;

  const title = kept ? 'It stays with you' : schedule ? 'Scheduled' : 'On its way';
  const body = kept
    ? `${selected?.name ?? 'This piece'} is in your vault. Wear it, or sell it back whenever you like.`
    : schedule
      ? `${selected?.name ?? 'The gift'} goes out ${schedule.label}.${note ? ' Your note is attached.' : ''}`
      : `${selected?.name ?? 'The gift'} is sent.${note ? ' Your note travels with it.' : ''}`;

  return (
    <PhoneFrame testID="gift-sent">
      <Snow count={16} />
      <View style={styles.body}>
        <View style={styles.art}>
          <HolidayScene maxBoxWidth={180} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.bodyCopy}>{body}</Text>
        <PrimaryButton
          label="Back to Boxes"
          onPress={() => {
            reset();
            router.replace('/' as Href);
          }}
          testID="back-home"
        />
      </View>
    </PhoneFrame>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 14,
  },
  art: {
    alignSelf: 'stretch',
    height: 230,
  },
  title: {
    ...serif(34),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  bodyCopy: {
    ...sans('regular', 16),
    color: '#C7CAD1',
    textAlign: 'center',
    marginBottom: 8,
  },
});
