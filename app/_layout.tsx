// Expo Router stack
import { Stack } from 'expo-router';
import { useEffect } from 'react';

// React Navigation theming
import { ThemeProvider, DarkTheme } from '@react-navigation/native';

// Status bar + system chrome
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import * as NavigationBar from 'expo-navigation-bar';
import * as SplashScreen from 'expo-splash-screen';

// Local-first data providers (everything lives on the device, no account)
import { ReadlistProvider } from '../contexts/ReadlistContext';
import { ReadHistoryProvider } from '../contexts/ReadHistoryContext';
import { ReadingPrefsProvider } from '../contexts/ReadingPrefsContext';
import { DownloadsProvider } from '../contexts/DownloadsContext';

// Custom alert host
import { CustomAlert } from '../components';

import Colors from '../constants/Colors';

// Keep the splash screen up until the first screen is ready
SplashScreen.preventAutoHideAsync().catch(() => {
  /* reloading the app might trigger a race condition, ignore */
});

const KaizenDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.accent,
    background: Colors.bg,
    card: Colors.bg,
    text: Colors.text,
    border: Colors.border,
    notification: Colors.accent,
  },
};

export default function RootLayout() {
  useEffect(() => {
    async function prepare() {
      try {
        // System chrome matches the ink background
        await SystemUI.setBackgroundColorAsync(Colors.bg);
        await NavigationBar.setBackgroundColorAsync(Colors.bg);
        await NavigationBar.setButtonStyleAsync('light');
      } catch (e) {
        console.warn('Error initializing app chrome:', e);
      } finally {
        await SplashScreen.hideAsync().catch(() => undefined);
      }
    }

    prepare();
  }, []);

  return (
    <ReadingPrefsProvider>
      <DownloadsProvider>
        <ReadlistProvider>
          <ReadHistoryProvider>
            <ThemeProvider value={KaizenDarkTheme}>
              <StatusBar style="light" backgroundColor={Colors.bg} />
              <Stack
                screenOptions={{
                  headerShown: false,
                  animation: 'slide_from_right',
                  contentStyle: { backgroundColor: Colors.bg },
                }}
              />
              <CustomAlert />
            </ThemeProvider>
          </ReadHistoryProvider>
        </ReadlistProvider>
      </DownloadsProvider>
    </ReadingPrefsProvider>
  );
}
