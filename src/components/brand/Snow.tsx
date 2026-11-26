import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

type FlakeSpec = {
  id: number;
  left: `${number}%`;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
};

export function Snow({ count = 28 }: { count?: number }) {
  const flakes = useMemo<FlakeSpec[]>(
    () =>
      Array.from({ length: count }, (_, id) => ({
        id,
        left: `${(id * 37) % 100}%`,
        size: 2 + (id % 4),
        duration: 7800 + (id % 6) * 1300,
        delay: (id % 8) * 420,
        drift: (id % 2 === 0 ? 1 : -1) * (8 + (id % 6) * 3),
        opacity: 0.35 + (id % 5) * 0.12,
      })),
    [count],
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {flakes.map((flake) => (
        <Flake key={flake.id} flake={flake} />
      ))}
    </View>
  );
}

function Flake({ flake }: { flake: FlakeSpec }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      flake.delay,
      withRepeat(withTiming(1, { duration: flake.duration, easing: Easing.linear }), -1, false),
    );
  }, [flake.delay, flake.duration, progress]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -24 + progress.value * 980 },
      { translateX: Math.sin(progress.value * Math.PI * 2) * flake.drift },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.flake,
        {
          left: flake.left,
          width: flake.size,
          height: flake.size,
          borderRadius: flake.size,
          opacity: flake.opacity,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  flake: {
    position: 'absolute',
    top: 0,
    backgroundColor: '#FFFFFF',
  },
});
