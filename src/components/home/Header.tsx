import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
  Image,
  ActivityIndicator,
} from "react-native";
import {
  Menu,
  Bell,
  User,
  Settings,
  LogOut,
  CircleHelp as HelpCircle,
} from "lucide-react-native";
import { useAuthStore } from "@/store/useAuthStore";
import apiClient from "@/lib/apiClient";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
const { width } = Dimensions.get("window");

export default function Header() {
  const [showDropdown, setShowDropdown] = useState(false);
  const { logout, userData } = useAuthStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);

  const fetchProfileImage = async () => {
    try {
      const response = await apiClient.get(
        "maintenance/fetch-item/profile_image",
        {
          responseType: "blob",
        }
      );

      if (response.data) {
        const reader = new FileReader();
        reader.onload = () => {
          setProfileImage(reader.result as string);
        };
        Toast.show({
          type: "success",
          text1: "Profile Image Loaded",
          text2: "Your profile picture has been updated.",
        });
        reader.readAsDataURL(response.data);
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to Load Image",
        text2: "Please try again later.",
      });
    }
  };

  useEffect(() => {
    if (userData) {
      fetchProfileImage();
    }
  }, [userData]);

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

  useEffect(() => {
    if (showDropdown) {
      fetchProfileImage();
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
  };

  const dropdownItems = [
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
    <View style={styles.headerWrapper}>
      <View style={styles.header}>
        {/* Top Left: Logo + Menu */}
        <View style={styles.headerLeft}>
          <Menu size={20} color="#1E293B" strokeWidth={2} />
          <View style={styles.logoContainer}>
            <Image
              source={require("../../../assets/img/AIDA_FULL.png")}
              style={styles.logoImage}
            />
          </View>
        </View>

        {/* Top Right: Notification + Profile */}
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.notificationButton}>
            <Bell size={22} color="#64748B" strokeWidth={2} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.headerButton,
              showDropdown && styles.headerButtonActive,
            ]}
            onPress={handleMenuPress}
          >
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.profileImage}
              />
            ) : (
              <User
                size={22}
                color={showDropdown ? "#4F46E5" : "#1E293B"}
                strokeWidth={2}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Profile Dropdown Modal */}
      <Modal
        visible={showDropdown}
        transparent
        animationType="fade"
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
              <View style={styles.dropdownHeader}>
                {loadingImage ? (
                  <View style={styles.userAvatar}>
                    <ActivityIndicator color="#FFFFFF" />
                  </View>
                ) : profileImage ? (
                  <Image
                    source={{ uri: profileImage }}
                    style={styles.userAvatarImage}
                  />
                ) : (
                  <View style={styles.userAvatar}>
                    <Text style={styles.userAvatarText}>
                      {userData?.name?.charAt(0)?.toUpperCase() || "U"}
                    </Text>
                  </View>
                )}
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>
                    {userData?.name || "User"}
                  </Text>
                  <Text style={styles.userEmail}>
                    {userData?.email || "user@example.com"}
                  </Text>
                </View>
              </View>

              <View style={styles.dropdownItems}>
                {dropdownItems.map((item, index) => {
                  const Icon = item.icon;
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
                        <Icon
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
              <View style={styles.dropdownArrow} />
            </View>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
      <Toast
        config={{
          success: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: "#10B981" }}
              text1Style={{ fontWeight: "bold" }}
              text2Style={{ fontSize: 13 }}
            />
          ),
          error: (props) => (
            <ErrorToast
              {...props}
              style={{ borderLeftColor: "#EF4444" }}
              text1Style={{ fontWeight: "bold" }}
              text2Style={{ fontSize: 13 }}
            />
          ),
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    zIndex: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1E293B",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  notificationButton: {
    padding: 8,
    position: "relative",
  },
  notificationDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },
  headerButton: {
    padding: 8,
    marginLeft: 12,
    borderRadius: 8,
  },
  headerButtonActive: {
    backgroundColor: "#E0E7FF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(135, 130, 130, 0.3)",
    zIndex: 1,
  },
  dropdownContainer: {
    position: "absolute",
    right: 20,
    top: 100,
    zIndex: 1001,
  },
  dropdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    top: 20,
    elevation: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    overflow: "hidden",
    position: "relative",
    minWidth: 250,
  },
  dropdownArrow: {
    position: "absolute",
    top: -8,
    right: 24,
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
  logoImage: {
    width: 85,
    height: 32,
    marginRight: 8,
    resizeMode: "contain",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 12,
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  userAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 16,
  },
});
