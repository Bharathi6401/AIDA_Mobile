
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
} from "react-native";
import {
  Menu,
  Search,
  Bell,
  LogOut,
  User,
  Settings,
  CircleHelp as HelpCircle,
} from "lucide-react-native";
import { useAuthStore } from "@/store/useAuthStore";
import { Image } from 'react-native';


const { width } = Dimensions.get("window");

export default function Header() {
  const [showDropdown, setShowDropdown] = useState(false);
  const { logout, userData } = useAuthStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (showDropdown) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [showDropdown]);

  const handleMenuPress = () => {
    setShowDropdown(!showDropdown);
  };

  const handleLogout = () => {
    setShowDropdown(false);
    logout();
  };

  const handleDropdownItemPress = (action: string) => {
    setShowDropdown(false);
    // Handle other menu actions here
    switch (action) {
      case "profile":
        // Navigate to profile
        break;
      case "settings":
        // Navigate to settings
        break;
      case "help":
        // Navigate to help
        break;
      default:
        break;
    }
  };

  const dropdownItems = [
    {
      id: "profile",
      title: "Profile",
      subtitle: userData?.email || "View profile",
      icon: User,
      action: "profile",
    },
    {
      id: "settings",
      title: "Settings",
      subtitle: "App preferences",
      icon: Settings,
      action: "settings",
    },
    {
      id: "help",
      title: "Help & Support",
      subtitle: "Get assistance",
      icon: HelpCircle,
      action: "help",
    },
    {
      id: "logout",
      title: "Logout",
      subtitle: "Sign out of account",
      icon: LogOut,
      action: "logout",
      danger: true,
    },
  ];

  return (
    <>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={[
              styles.headerButton,
              showDropdown && styles.headerButtonActive,
            ]}
            onPress={handleMenuPress}
          >
            <Menu
              size={24}
              color={showDropdown ? "#4F46E5" : "#1E293B"}
              strokeWidth={2}
            />
          </TouchableOpacity>

            <View style={styles.logoContainer}>
              <Image
                source={require("../../../assets/img/AIDA_FULL.png")}
                style={styles.logoImage}
              />
            </View>

        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerButton}>
            <Search size={22} color="#64748B" strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.notificationButton}>
            <Bell size={22} color="#64748B" strokeWidth={2} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Dropdown Modal */}
      <Modal
        visible={showDropdown}
        transparent
        animationType="none"
        onRequestClose={() => setShowDropdown(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDropdown(false)}
        >
          <Animated.View
            style={[
              styles.dropdownContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.dropdown}>
              {/* Dropdown Header */}
              <View style={styles.dropdownHeader}>
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>
                    {userData?.name?.charAt(0)?.toUpperCase() || "U"}
                  </Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>
                    {userData?.name || "User"}
                  </Text>
                  <Text style={styles.userEmail}>
                    {userData?.email || "user@example.com"}
                  </Text>
                </View>
              </View>

              {/* Dropdown Items */}
              <View style={styles.dropdownItems}>
                {dropdownItems.map((item, index) => {
                  const IconComponent = item.icon;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.dropdownItem,
                        index === dropdownItems.length - 1 &&
                          styles.lastDropdownItem,
                        item.danger && styles.dangerItem,
                      ]}
                      onPress={() =>
                        item.action === "logout"
                          ? handleLogout()
                          : handleDropdownItemPress(item.action)
                      }
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.dropdownItemIcon,
                          item.danger && styles.dangerIcon,
                        ]}
                      >
                        <IconComponent
                          size={20}
                          color={item.danger ? "#EF4444" : "#64748B"}
                          strokeWidth={2}
                        />
                      </View>
                      <View style={styles.dropdownItemContent}>
                        <Text
                          style={[
                            styles.dropdownItemTitle,
                            item.danger && styles.dangerText,
                          ]}
                        >
                          {item.title}
                        </Text>
                        <Text
                          style={[
                            styles.dropdownItemSubtitle,
                            item.danger && styles.dangerSubtext,
                          ]}
                        >
                          {item.subtitle}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Dropdown Arrow */}
              <View style={styles.dropdownArrow} />
            </View>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  logoImage: {
    width: 80,
    height: 30,
    marginRight: 6,
    resizeMode: "contain",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 24,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    zIndex: 1000,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerButton: {
    padding: 10,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: "transparent",
  },
  headerButtonActive: {
    backgroundColor: "#F1F5F9",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 16,
  },
  logoText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1E293B",
    letterSpacing: 1,
  },
  logoBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginLeft: 8,
  },
  notificationButton: {
    padding: 10,
    position: "relative",
    borderRadius: 12,
  },
  notificationDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#EF4444",
  },

  // Modal and Dropdown Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  dropdownContainer: {
    position: "absolute",
    top: 120,
    left: 20,
    right: width - 280,
    zIndex: 1001,
  },
  dropdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    overflow: "hidden",
    position: "relative",
  },
  dropdownArrow: {
    position: "absolute",
    top: -8,
    left: 24,
    width: 16,
    height: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    borderBottomWidth: 0,
    borderRightWidth: 0,
    transform: [{ rotate: "45deg" }],
  },
  dropdownHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    backgroundColor: "#FAFBFC",
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  userAvatarText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  dropdownItems: {
    paddingVertical: 8,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F8FAFC",
  },
  lastDropdownItem: {
    borderBottomWidth: 0,
  },
  dangerItem: {
    backgroundColor: "#FEF2F2",
  },
  dropdownItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  dangerIcon: {
    backgroundColor: "#FEE2E2",
  },
  dropdownItemContent: {
    flex: 1,
  },
  dropdownItemTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  dropdownItemSubtitle: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  dangerText: {
    color: "#EF4444",
  },
  dangerSubtext: {
    color: "#B91C1C",
  },
});


// import React from 'react';
// import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
// import { Menu, Search, ShoppingBag } from 'lucide-react-native';
// import { Image } from 'react-native';
// import { useAuthStore } from '@/store/useAuthStore';
// import { useRouter } from 'expo-router';

// const { width } = Dimensions.get('window');

// export default function Header() {
//   const logout = useAuthStore((state)=>state.logout);
//   const router = useRouter()
//   const handleLogout = ()=>{
//     logout()
//     router.replace('/LoginScreen')
//   }
//   return (
//     <View style={styles.header}>
//       <View style={styles.headerLeft}>
//   <TouchableOpacity style={styles.headerButton}>
//     <Menu size={24} color="#1E293B" strokeWidth={2} />
//   </TouchableOpacity>
//   <View style={styles.logoContainer}>
//     <Image source={require('../../../assets/img/AIDA_FULL.png')} style={styles.logoImage} />
//   </View>
// </View>

//       <View style={styles.headerRight}>
//         <TouchableOpacity style={styles.headerButton}>
//           <Search size={24} color="#64748B" strokeWidth={2} />
//         </TouchableOpacity>
//         <TouchableOpacity style={styles.headerButton}>
//           <ShoppingBag size={24} color="#64748B" strokeWidth={2} />
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingTop: 50,
//     paddingBottom: 16,
//     paddingHorizontal: 20,
//     backgroundColor: '#FFFFFF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E2E8F0',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 3,
//   },
//   headerLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     flex: 1,
//   },
//   headerRight: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   headerButton: {
//     padding: 8,
//     marginRight: 8,
//   },
//   logoText: {
//     fontSize: 18,
//     fontWeight: '700',
//     color: '#1E293B',
//     letterSpacing: 0.5,
//     marginLeft: 12,
//   },
//   logoContainer: {
//   flexDirection: "row",
//   alignItems: "center",
//   marginLeft: -10,
// },

// logoImage: {
//   width: 80,
//   height: 30,
//   marginRight: 6,
//   resizeMode: "contain",
// },

// });
