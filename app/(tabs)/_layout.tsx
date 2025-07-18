import { Redirect, Tabs } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// Lucide icons
import {Home, ClipboardList, Bot, Settings, ScanBarcode } from 'lucide-react-native';

function TabBarIcon({
  Icon,
  label,
  focused,
}: {
  Icon: any;
  label: string;
  focused: boolean;
}) {
  return (
    <View style={styles.iconWrapper}>
      <Icon
        size={24}
        color={focused ? '#4F46E5' : '#64748B'}
        strokeWidth={2}
      />
      <Text style={[styles.label, { color: focused ? '#4F46E5' : '#64748B' }]}>
        {label}
      </Text>
    </View>
  );
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        if (route.name === 'scanner') return null;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        let IconComponent = Home;
        let label = '';

        switch (route.name) {
          case 'home':
            IconComponent = Home;
            label = 'Dashboard';
            break;
          case 'tasks':
            IconComponent = ClipboardList;
            label = 'Tasks';
            break;
          case 'machine_wise_task':
            IconComponent = Bot;
            label = 'Machines';
            break;
          case 'settings':
            IconComponent = Settings;
            label = 'Settings';
            break;
        }

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={styles.tabItem}
          >
            <TabBarIcon Icon={IconComponent} label={label} focused={isFocused} />
          </TouchableOpacity>
        );
      })}

      {/* Floating Center Scanner Button */}
      <TouchableOpacity
        style={styles.centerButton}
        onPress={() => router.push('/scanner')}
        activeOpacity={0.9}
      >
        <View style={styles.centerButtonInner}>
          <ScanBarcode size={28} color="#FFFFFF" strokeWidth={2.5} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

export default function TabLayout() {
  const { token } = useAuthStore();

  if (!token) {
    return <Redirect href="/LoaderScreen" />;
    // return <Redirect href="/LoginScreen" />;
  }

  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />}>
      <Tabs.Screen name="home" options={{ headerShown: false }} />
      <Tabs.Screen name="tasks" options={{ headerShown: false }} />
      <Tabs.Screen name="machine_wise_task" options={{ headerShown: false }} />
      <Tabs.Screen name="settings" options={{ headerShown: false }} />
      <Tabs.Screen name="scanner" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    minHeight: 70,
    paddingTop: 20,
    paddingHorizontal: -60,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    position: 'relative',
    alignItems: 'center',
    
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 3,
  },
  centerButton: {
    position: 'absolute',
    top: -25,
    left: '51%',
    transform: [{ translateX: -30 }],
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  centerButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
