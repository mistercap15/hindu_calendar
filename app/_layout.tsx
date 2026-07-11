import { DarkTheme, ThemeProvider, type Theme } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SettingsProvider, useSettings } from '../context/SettingsContext';
import { initNotifications } from '../lib/notifications';
import { maybePromptReview } from '../lib/rate';

const BG = '#0B0712';

// Present reminders as banners even while the app is foregrounded.
initNotifications();

// A dark navigation theme so screens never flash white during transitions.
const navTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: BG,
    card: BG,
    border: 'transparent',
  },
};

/**
 * Sends first-time users to onboarding, and asks established users for a
 * rating. Renders nothing — it just reacts once settings have loaded.
 */
function StartupGate() {
  const { ready, onboarded } = useSettings();
  const router = useRouter();
  const handled = useRef(false);

  useEffect(() => {
    if (!ready || handled.current) return;
    handled.current = true;
    if (!onboarded) {
      router.replace('/onboarding');
      return;
    }
    // Only ever ask existing users — never during onboarding.
    maybePromptReview();
  }, [ready, onboarded, router]);

  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: BG }}>
      <ThemeProvider value={navTheme}>
        <SettingsProvider>
          <StatusBar style="light" />
          <StartupGate />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: BG },
              animation: 'ios_from_right',
              animationDuration: 280,
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="day/[date]" options={{ presentation: 'card' }} />
            <Stack.Screen name="location" options={{ presentation: 'modal' }} />
            <Stack.Screen name="reminders" options={{ presentation: 'modal' }} />
            <Stack.Screen name="muhurat-finder" options={{ presentation: 'card' }} />
            <Stack.Screen name="festival/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="aarti" options={{ presentation: 'card' }} />
            <Stack.Screen name="chant/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="janma-tithi" options={{ presentation: 'card' }} />
            <Stack.Screen name="kundli" options={{ presentation: 'card' }} />
            <Stack.Screen name="transit" options={{ presentation: 'card' }} />
          </Stack>
        </SettingsProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
