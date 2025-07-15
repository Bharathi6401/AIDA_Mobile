import { Redirect, Tabs } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Chrome as Home, User, Settings, Wrench } from 'lucide-react-native';
import { useRouter } from 'expo-router';

function TabBarIcon({ name, color, size = 24 }: { name: any; color: string; size?: number }) {
  const IconComponent = name;
  return <IconComponent size={size} color={color} strokeWidth={2} />;
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  const router = useRouter();

  return (
    <View style={styles.tabBar}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel !== undefined ? options.tabBarLabel : options.title !== undefined ? options.title : route.name;
        const isFocused = state.index === index;

        // Skip rendering the scanner tab in normal flow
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

        let iconName;
        switch (route.name) {
          case 'index':
            iconName = Home;
            break;
          case 'profile':
            iconName = User;
            break;
          case 'settings':
            iconName = Settings;
            break;
          default:
            iconName = Home;
        }

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            style={styles.tabItem}
          >
            <View style={[styles.tabIconContainer, isFocused && styles.activeTab]}>
              <TabBarIcon
                name={iconName}
                color={isFocused ? '#4F46E5' : '#64748B'}
                size={22}
              />
            </View>
          </TouchableOpacity>
        );
      })}

      {/* Center Spanner Button */}
      <TouchableOpacity
        style={styles.centerButton}
        onPress={() => router.push('/scanner')}
        activeOpacity={0.8}
      >
        <View style={styles.centerButtonInner}>
          <Wrench size={28} color="#FFFFFF" strokeWidth={2.5} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

export default function TabLayout() {
   const { token } = useAuthStore();

  if (!token) {
    return <Redirect href="/LoginScreen" />;
  }

  return (
    <Tabs>
      <Tabs.Screen name="home" options={{ title: 'Dashnoard',  headerShown: false }} />
      {/* <Tabs.Screen name='tasks' options={{title: 'Task', headerShown: false}}/> */}
            {/* <Tabs.Screen
        name="scanner"
        options={{
          href: null, 
        }}
      /> */}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingBottom: 34,
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    position: 'relative',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabIconContainer: {
    padding: 8,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: '#EEF2FF',
  },
  centerButton: {
    position: 'absolute',
    top: -25,
    left: '50%',
    marginLeft: -30,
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
    borderRadius: 26,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
});