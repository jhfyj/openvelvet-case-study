import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { serif } from '@/theme/type';

type SheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  testID: string;
  children: ReactNode;
};

export function Sheet({ visible, title, onClose, testID, children }: SheetProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(visible ? 1 : 0, {
      duration: visible ? 320 : 240,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
    });
  }, [progress, visible]);

  const backdrop = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const panel = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * 560 }],
  }));

  return (
    <View pointerEvents={visible ? 'auto' : 'none'} style={styles.overlay} testID={testID}>
      <Animated.View style={[styles.backdrop, backdrop]}>
        <Pressable accessibilityLabel="Dismiss sheet" onPress={onClose} style={styles.fill} />
      </Animated.View>
      <Animated.View style={[styles.panel, panel]}>
        <View style={styles.handle} />
        <Text style={styles.title}>{title}</Text>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    zIndex: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(4, 6, 12, 0.72)',
  },
  fill: {
    flex: 1,
  },
  panel: {
    backgroundColor: '#0E1528',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 10,
    borderWidth: 1,
    borderColor: '#24314F',
    maxHeight: '88%',
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#3C4C68',
    marginBottom: 14,
  },
  title: {
    ...serif(22),
    color: '#FFFFFF',
    marginBottom: 14,
  },
});
