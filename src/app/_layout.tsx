import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { useEffect, useState } from 'react';
import { useColorScheme, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  MD3DarkTheme,
  MD3LightTheme,
  PaperProvider,
} from 'react-native-paper';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '@/context/themeContext';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { initDB, seedIngredients } from '@/lib/db';
import * as Sentry from '@sentry/react-native';


const customLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2A7A55',
    background: '#F4EADA',
    surface: '#FFFFFF',
    onSurface: '#252525',
    error: '#D9534F',
  },
};

const customDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#b8935f',
    background: '#1c1c1c',
    surface: '#2b2d2a',
    onSurface: '#e0e0e0',
    error: '#cf6679',
  },
};

Sentry.init({
  dsn: 'https://98907ddcd5d2941948bd3e0cffac5cb3@o4512157383196672.ingest.de.sentry.io/4512157405020240',

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Enable Logs
  enableLogs: true,

  // Configure Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1,
  integrations: [Sentry.mobileReplayIntegration(), Sentry.feedbackIntegration()],

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});



// Määritellään itse App-komponentti

function App() {
  const [dbReady, setDbready] = useState(false);

  const systemColorScheme = useColorScheme();

 const [colorScheme, setColorScheme] = useState<'light' | 'dark'>(
  systemColorScheme === 'dark' ? 'dark' : 'light'
  );

  const [themeReady, setThemeReady] = useState(false);

  const toggleTheme = () => {
    setColorScheme(current =>
      current === 'light' ? 'dark' : 'light'
    );
  };

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('app-theme');

        if (savedTheme === 'light' || savedTheme === 'dark') {
          setColorScheme(savedTheme);
        }
      } catch (error) {
        console.error('Theme loading failed:', error);
      } finally {
        setThemeReady(true);
      }
    };

    loadTheme();
  }, []);

  // Tallennetaan aina kun käyttäjä vaihtaa teemaa
  useEffect(() => {
    if (!themeReady) return;

    const saveTheme = async () => {
      try {
        await AsyncStorage.setItem('app-theme', colorScheme);
      } catch (error) {
        console.error('Theme saving failed:', error);
      }
    };

    saveTheme();
  }, [colorScheme, themeReady]);

  useEffect(() => {
    const setupDb = async () => {
      try {
        await initDB();
        await seedIngredients();
      } catch (error) {
        console.error('Initializing the database failed:', error);
      } finally {
        setDbready(true);
      }
    };

    setupDb();
  }, []);

  if (!dbReady || !themeReady) return null;

  return (
    <ThemeContext.Provider value={{ colorScheme, toggleTheme }}>
      <PaperProvider
        theme={colorScheme === 'dark' ? customDarkTheme : customLightTheme}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <NavigationThemeProvider
            value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
          >
            <AnimatedSplashOverlay />
            <AppTabs />
          </NavigationThemeProvider>
        </GestureHandlerRootView>
      </PaperProvider>
    </ThemeContext.Provider>
  );
}

export default Sentry.wrap(App);
