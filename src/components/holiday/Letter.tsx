import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Polygon } from 'react-native-svg';

import type { Paper } from '@/gift/GiftFlowContext';

/**
 * The note as a real letter: an envelope behind, and the paper resting on top of it at a slight
 * angle, like Jen's Figma idea frames. The handwriting is Island Moments, the face in her Figma.
 * Whatever is typed below shows up on the paper as you write.
 */

export const PAPERS: Record<Paper, { label: string; paper: [string, string]; ink: string; envelope: [string, string]; liner: string }> = {
  ivory: { label: 'Ivory', paper: ['#FBF6EC', '#EFE6D6'], ink: '#2B1A14', envelope: ['#7A0F1E', '#4E0912'], liner: '#C9A45C' },
  blush: { label: 'Blush', paper: ['#FCEDEA', '#F0D7D2'], ink: '#5A1420', envelope: ['#1E3A2A', '#122519'], liner: '#E9C9C3' },
  sage: { label: 'Sage', paper: ['#EEF1E6', '#DCE2D0'], ink: '#1F3326', envelope: ['#8A1A27', '#5A0E18'], liner: '#F4EDE0' },
  midnight: { label: 'Midnight', paper: ['#1B2440', '#121a30'], ink: '#EBD9B0', envelope: ['#C9A45C', '#9C7C3E'], liner: '#7A0F1E' },
};

export function Letter({
  width,
  recipient,
  message,
  paper,
  from = 'Jen',
}: {
  width: number;
  recipient: string;
  message: string;
  paper: Paper;
  from?: string;
}) {
  const p = PAPERS[paper];
  const envW = width * 0.82;
  const envH = envW * 0.62;
  const paperW = width * 0.86;
  const paperH = paperW * 0.74;
  const height = envH * 0.55 + paperH + 8;
  const s = width / 320;
  const name = recipient.trim();
  const body = message.trim();

  return (
    <View style={{ width, height }}>
      {/* Envelope, open, lying behind the letter. */}
      <View style={[styles.envelope, { width: envW, height: envH, left: width * 0.02, transform: [{ rotate: '-6deg' }] }]}>
        <LinearGradient colors={p.envelope} end={{ x: 1, y: 1 }} start={{ x: 0, y: 0 }} style={StyleSheet.absoluteFill} />
        <Svg height={envH} style={StyleSheet.absoluteFill} viewBox={`0 0 ${envW} ${envH}`} width={envW}>
          {/* Open flap with its liner, and the fold lines of the pocket. */}
          <Polygon fill={p.liner} opacity={0.9} points={`0,0 ${envW},0 ${envW / 2},${envH * 0.46}`} />
          <Path d={`M0 ${envH} L${envW / 2} ${envH * 0.5} L${envW} ${envH}`} fill="none" opacity={0.35} stroke="#000000" strokeWidth={1.2} />
        </Svg>
      </View>

      {/* The paper on top. */}
      <View
        style={[
          styles.paper,
          {
            width: paperW,
            height: paperH,
            top: envH * 0.55,
            left: width * 0.11,
            padding: 20 * s,
            transform: [{ rotate: '3deg' }],
          },
        ]}
        testID="letter-preview"
      >
        <LinearGradient colors={p.paper} end={{ x: 0.9, y: 1 }} start={{ x: 0, y: 0 }} style={StyleSheet.absoluteFill} />
        <Text numberOfLines={1} style={[styles.hand, { color: p.ink, fontSize: 34 * s, lineHeight: 40 * s, opacity: name ? 1 : 0.35 }]}>
          Dear {name || 'someone'},
        </Text>
        <Text
          numberOfLines={4}
          style={[styles.hand, { color: p.ink, fontSize: 24 * s, lineHeight: 28 * s, marginTop: 6 * s, marginLeft: 20 * s, opacity: body ? 1 : 0.35 }]}
        >
          {body || 'Wishing you the best holiday season'}
        </Text>
        <Text style={[styles.hand, styles.sign, { color: p.ink, fontSize: 24 * s, right: 22 * s, bottom: 14 * s }]}>Love, {from}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  envelope: {
    position: 'absolute',
    top: 0,
    borderRadius: 4,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  },
  paper: {
    position: 'absolute',
    borderRadius: 3,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.5,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  hand: {
    fontFamily: 'IslandMoments_400Regular',
  },
  sign: {
    position: 'absolute',
  },
});
