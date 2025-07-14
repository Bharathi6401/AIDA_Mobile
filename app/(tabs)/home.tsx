import { View, Text, Button } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();

  return (
    <View style={{ padding: 24 }}>
      <Button
        title="Logout"
        onPress={() => {
          logout();
          router.replace('/LoginScreen');
        }}
      />
    </View>
  );
}
