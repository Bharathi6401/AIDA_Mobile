import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { ThemeProvider } from '@/context/ThemeContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useColorScheme } from '@/components/useColorScheme'
// import { useFrameworkReady } from '@/hooks/useFrameworkReady'
// import { useFrameworkReady } from '@/hooks/useFrameworkReady';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // useFrameworkReady();
  // useFrameworkReady();
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="LoaderScreen" options={{ headerShown: false }} />
          <Stack.Screen name="LoginScreen" options={{ headerShown: false }} />
           <Stack.Screen
          name="quality-control"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="guided_maintenance"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="inventory"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="Ticket"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="chat"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="scan-result"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="image-video-guidance"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="inventory-management"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="final-review"
          options={{ headerShown: false }} />
          <Stack.Screen
          name="add-activity"
          options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
