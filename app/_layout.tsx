import { DarkTheme, ThemeProvider, type Theme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SettingsProvider } from '../context/SettingsContext';
import { initNotifications } from '../lib/notifications';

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

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: BG }}>
      <ThemeProvider value={navTheme}>
        <SettingsProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: BG },
              animation: 'ios_from_right',
              animationDuration: 280,
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="day/[date]" options={{ presentation: 'card' }} />
            <Stack.Screen name="location" options={{ presentation: 'modal' }} />
            <Stack.Screen name="reminders" options={{ presentation: 'modal' }} />
            <Stack.Screen name="muhurat-finder" options={{ presentation: 'card' }} />
            <Stack.Screen name="festival/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="kundli" options={{ presentation: 'card' }} />
            <Stack.Screen name="transit" options={{ presentation: 'card' }} />
          </Stack>
        </SettingsProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
