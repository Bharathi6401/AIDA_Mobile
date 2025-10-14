// app/_layout.tsx
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@/context/ThemeContext";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "expo-router";
import { useColorScheme } from "@/components/useColorScheme";

export const unstable_settings = {
  initialRouteName: "VersionCheckScreen", // ✅ start from version check
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { token, hasInitialized, initialize } = useAuthStore();
  const router = useRouter();

  // ✅ Initialize auth store on mount
  useEffect(() => {
    initialize();
  }, []);

  // ✅ Wait for store hydration before routing
  useEffect(() => {
    if (!hasInitialized) return;

    // ⚠️ DO NOT redirect here yet — VersionCheckScreen will handle it
    // The version check screen will decide whether to go to Login or Home
  }, [token, hasInitialized]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Stack>
          {/* 👇 Version check always first */}
          <Stack.Screen
            name="VersionCheckScreen"
            options={{ headerShown: false }}
          />

          {/* ✅ Auth and app screens */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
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
