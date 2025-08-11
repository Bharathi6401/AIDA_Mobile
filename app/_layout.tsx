// app/_layout.tsx
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from '@/components/useColorScheme';
import 'react-native-reanimated';
import { ThemeProvider } from '@/context/ThemeContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'expo-router';
// import { InventoryProvider } from '../src/context/InventoryContext';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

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
  const { token, hasInitialized, initialize } = useAuthStore();
  const router = useRouter();

  // ✅ Ensure store is initialized
  useEffect(() => {
    initialize();
  }, []);

  // ✅ Wait for hydration before redirecting
  useEffect(() => {
    if (!hasInitialized) return;
    if (!token) {
      router.replace('/LoginScreen');
    }
  }, [token, hasInitialized]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
       
          <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* <Stack.Screen name="LoaderScreen" options={{ headerShown: false }} /> */}
          <Stack.Screen name="LoginScreen" options={{ headerShown: false }} />
          <Stack.Screen name="quality-control" options={{ headerShown: false }} />
          <Stack.Screen name="guided_maintenance" options={{ headerShown: false }} />
          <Stack.Screen name="inventory" options={{ headerShown: false }} />
          <Stack.Screen name="Ticket" options={{ headerShown: false }} />
          <Stack.Screen name="chat" options={{ headerShown: false }} />
          <Stack.Screen name="scan-result" options={{ headerShown: false }} />
          <Stack.Screen name="image-video-guidance" options={{ headerShown: false }} />
          <Stack.Screen name="inventory-management" options={{ headerShown: false }} />
          <Stack.Screen name="final-review" options={{ headerShown: false }} />
          <Stack.Screen name="add-activity" options={{ headerShown: false }} />
          <Stack.Screen name="machine_tasks" options={{ headerShown: false }} />
          <Stack.Screen name="image_view" options={{ headerShown: false }} />

        </Stack>

        
        
      </ThemeProvider>
    </SafeAreaProvider>
  );
}


// export default function Layout() {
//   return (
//     <InventoryProvider>
//       <Stack />
//     </InventoryProvider>
//   );
// }


