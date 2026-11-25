import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Popup } from '@/components/popup';
import { campaigns, type CampaignId } from '@/content';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export default function HomeScreen() {
  const session = useRef(0);
  const [ticket, setTicket] = useState(0);
  const [openId, setOpenId] = useState<CampaignId | null>(null);
  const [mountedId, setMountedId] = useState<CampaignId | null>(null);
  const [note, setNote] = useState('Open either config to check motion and dismissal.');

  const mounted = mountedId ? campaigns[mountedId] : null;

  const openCampaign = (id: CampaignId, message: string) => {
    const next = session.current + 1;
    session.current = next;
    setTicket(next);
    setMountedId(id);
    setOpenId(id);
    setNote(message);
  };

  const requestClose = () => {
    if (mounted) setNote(`Closed ${mounted.title}.`);
    setOpenId(null);
  };

  const handleExited = useCallback((fromTicket: number) => {
    if (session.current !== fromTicket) return;
    setMountedId(null);
  }, []);

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.mark}>OpenVelvet</Text>
            <Text style={styles.tagline}>Designer jewelry, sealed in a velvet box.</Text>
            <Text style={styles.title}>The homepage is next</Text>
            <Text style={styles.body}>
              This route is a placeholder. When the reference screenshot arrives, it will be
              replaced with the OpenVelvet homepage. The controls below open the popup stub.
            </Text>
          </View>

          <Text style={styles.section}>Two configs, one popup</Text>
          <View style={styles.actions}>
            <CampaignButton
              detail="Christmas gifting. Swipe down, tap the backdrop, or press Close."
              label="Holiday velvet box"
              onPress={() =>
                openCampaign('christmas-gifting', 'Opened the holiday velvet box (christmas-gifting).')
              }
              testID="open-christmas"
            />
            <CampaignButton
              detail="A second campaign on the ivory theme. Swipe to dismiss is off."
              label="Piece in the vault"
              onPress={() =>
                openCampaign('vault-arrival', 'Opened the vault arrival (vault-arrival).')
              }
              testID="open-vault"
            />
          </View>

          <View style={styles.note}>
            <Text style={styles.noteLabel}>Last interaction</Text>
            <Text style={styles.noteBody}>{note}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {mounted ? (
        <Popup
          config={mounted}
          exitTicket={ticket}
          key={ticket}
          onClose={requestClose}
          onCta={(action) => {
            setNote(`CTA ${action} on ${mounted.title}. The popup stays open.`);
          }}
          onExited={handleExited}
          visible={openId != null}
        />
      ) : null}
    </View>
  );
}

function CampaignButton({
  label,
  detail,
  onPress,
  testID,
}: {
  label: string;
  detail: string;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      testID={testID}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
      <Text style={styles.buttonDetail}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: 'center',
  },
  safe: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.sm,
  },
  mark: {
    fontFamily: typography.family.display,
    fontSize: typography.size.display,
    lineHeight: typography.lineHeight.display,
    color: colors.velvet,
  },
  tagline: {
    fontSize: typography.size.body,
    lineHeight: typography.lineHeight.body,
    color: colors.ink,
  },
  title: {
    marginTop: spacing.sm,
    fontSize: typography.size.title,
    lineHeight: typography.lineHeight.title,
    color: colors.ink,
  },
  body: {
    fontSize: typography.size.body,
    lineHeight: typography.lineHeight.body,
    color: colors.muted,
  },
  section: {
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  actions: {
    gap: spacing.sm,
  },
  button: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.ivory,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  buttonPressed: {
    backgroundColor: colors.goldSoft,
  },
  buttonLabel: {
    fontSize: typography.size.label,
    lineHeight: typography.lineHeight.label,
    color: colors.ink,
  },
  buttonDetail: {
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
    color: colors.muted,
  },
  note: {
    borderRadius: radii.md,
    backgroundColor: colors.ivory,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.xs,
  },
  noteLabel: {
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  noteBody: {
    fontSize: typography.size.body,
    lineHeight: typography.lineHeight.body,
    color: colors.ink,
  },
});
