import { Redirect, Tabs } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';

export default function TabLayout() {
   const { token } = useAuthStore();

  if (!token) {
    return <Redirect href="/LoginScreen" />;
  }

  return (
    <Tabs>
      <Tabs.Screen name="home" options={{ title: 'Dashnoard',  headerShown: false }} />
      {/* <Tabs.Screen name="two" options={{ title: 'Second' }} /> */}
    </Tabs>
  );
}
