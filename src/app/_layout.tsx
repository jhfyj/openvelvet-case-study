import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { IslandMoments_400Regular } from '@expo-google-fonts/island-moments';
import { Newsreader_400Regular, Newsreader_400Regular_Italic, Newsreader_500Medium } from '@expo-google-fonts/newsreader';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { GiftFlowProvider } from '@/gift/GiftFlowContext';

const screen = '#080C16';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Newsreader_400Regular,
    Newsreader_500Medium,
    Newsreader_400Regular_Italic,
    IslandMoments_400Regular,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {fontsLoaded ? (
          <GiftFlowProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: screen },
                animation: 'slide_from_right',
              }}
            >
              {/* Web only: keep the home screen drawn underneath so Choose a gift visibly slides in
                  over it (the web Stack hides the previous screen otherwise). Native already slides. */}
              <Stack.Screen name="holiday/gift" options={Platform.OS === 'web' ? { presentation: 'transparentModal', contentStyle: { backgroundColor: 'transparent' } } : undefined} />
            </Stack>
          </GiftFlowProvider>
        ) : (
          <View style={styles.root} />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: screen,
  },
});
