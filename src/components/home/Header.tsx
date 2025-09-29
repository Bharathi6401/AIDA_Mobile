// import React, { useState, useRef, useEffect } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   Modal,
//   Animated,
//   Dimensions,
//   Image,
//   ActivityIndicator,
// } from "react-native";
// import {
//   Menu,
//   Bell,
//   User,
//   Settings,
//   LogOut,
//   CircleHelp as HelpCircle,
// } from "lucide-react-native";
// import { useAuthStore } from "@/store/useAuthStore";
// import apiClient from "@/lib/apiClient";
// import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
// import { router } from "expo-router";
// import { scale, verticalScale, moderateScale } from '././../../utils/responsive';
// const { width } = Dimensions.get("window");

// export default function Header() {
//   const [showDropdown, setShowDropdown] = useState(false);
//   const { logout, userData } = useAuthStore();
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(0.8)).current;
  

//   const [profileImage, setProfileImage] = useState<string | null>(null);
//   const [loadingImage, setLoadingImage] = useState(false);

//   const fetchProfileImage = async () => {
//     try {
//       const response = await apiClient.get(
//         "maintenance/fetch-item/profile_image",
//         {
//           responseType: "blob",
//         }
//       );

//       if (response.data) {
//         const reader = new FileReader();
//         reader.onload = () => {
//           setProfileImage(reader.result as string);
//         };
//         Toast.show({
//           type: "success",
//           text1: "Profile Image Loaded",
//           text2: "Your profile picture has been updated.",
//         });
//         reader.readAsDataURL(response.data);
//       }
//     } catch (error) {
//       Toast.show({
//         type: "error",
//         text1: "Failed to Load Image",
//         text2: "Please try again later.",
//       });
//     }
//   };

//   useEffect(() => {
//     if (userData) {
//       fetchProfileImage();
//     }
//   }, [userData]);

//   useEffect(() => {
//     if (showDropdown) {
//       Animated.parallel([
//         Animated.timing(fadeAnim, {
//           toValue: 1,
//           duration: 200,
//           useNativeDriver: true,
//         }),
//         Animated.spring(scaleAnim, {
//           toValue: 1,
//           tension: 100,
//           friction: 8,
//           useNativeDriver: true,
//         }),
//       ]).start();
//     } else {
//       Animated.parallel([
//         Animated.timing(fadeAnim, {
//           toValue: 0,
//           duration: 150,
//           useNativeDriver: true,
//         }),
//         Animated.timing(scaleAnim, {
//           toValue: 0.8,
//           duration: 150,
//           useNativeDriver: true,
//         }),
//       ]).start();
//     }
//   }, [showDropdown]);

//   useEffect(() => {
//     if (showDropdown) {
//       fetchProfileImage();
//     }
//   }, [showDropdown]);

//   const handleMenuPress = () => {
//     setShowDropdown(!showDropdown);
//   };

//   const handleLogout = () => {
//     setShowDropdown(false);
//     logout();
//     router.replace('/LoginScreen');

//   };

//   const handleDropdownItemPress = (action: string) => {
//     setShowDropdown(false);
//   };

//   const dropdownItems = [
//     {
//       id: "settings",
//       title: "Settings",
//       subtitle: "App preferences",
//       icon: Settings,
//       action: "settings",
//     },
//     {
//       id: "help",
//       title: "Help & Support",
//       subtitle: "Get assistance",
//       icon: HelpCircle,
//       action: "help",
//     },
//     {
//       id: "logout",
//       title: "Logout",
//       subtitle: "Sign out of account",
//       icon: LogOut,
//       action: "logout",
//       danger: true,
//     },
//   ];

//   return (
//     <View style={styles.headerWrapper}>
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <View style={styles.logoContainer}>
//             <Image
//               source={require("../../../assets/img/AIDA_FULL.png")}
//               style={styles.logoImage}
//             />
//           </View>
//         </View>
//         <View style={styles.headerRight}>
//           <TouchableOpacity style={styles.notificationButton}>
//             <Bell size={22} color="#64748B" strokeWidth={2} />
//             <View style={styles.notificationDot} />
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[
//               styles.headerButton,
//               showDropdown && styles.headerButtonActive,
//             ]}
//             onPress={handleMenuPress}
//           >
//             {profileImage ? (
//               <Image
//                 source={{ uri: profileImage }}
//                 style={styles.profileImage}
//               />
//             ) : (
//               <User
//                 size={22}
//                 color={showDropdown ? "#4F46E5" : "#1E293B"}
//                 strokeWidth={2}
//               />
//             )}
//           </TouchableOpacity>
//         </View>
//       </View>


//       <Modal
//         visible={showDropdown}
//         transparent
//         animationType="none"
//         onRequestClose={() => setShowDropdown(false)}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setShowDropdown(false)}
//         >
//           <Animated.View
//             style={[
//               styles.dropdownContainer,
//               {
//                 opacity: fadeAnim,
//                 transform: [{ scale: scaleAnim }],
//               },
//             ]}
//           >
//             <View style={styles.dropdown}>
//               <View style={styles.dropdownHeader}>
//                 {loadingImage ? (
//                   <View style={styles.userAvatar}>
//                     <ActivityIndicator color="#FFFFFF" />
//                   </View>
//                 ) : profileImage ? (
//                   <Image
//                     source={{ uri: profileImage }}
//                     style={styles.userAvatarImage}
//                   />
//                 ) : (
//                   <View style={styles.userAvatar}>
//                     <Text style={styles.userAvatarText}>
//                       {userData?.name?.charAt(0)?.toUpperCase() || "U"}
//                     </Text>
//                   </View>
//                 )}
//                 <View style={styles.userInfo}>
//                   <Text style={styles.userName}>
//                     {userData?.username || "User"}
//                   </Text>
//                   <Text style={styles.userEmail}>
//                     {userData?.email || "user@example.com"}
//                   </Text>
//                 </View>
//               </View>

//               <View style={styles.dropdownItems}>
//                 {dropdownItems.map((item, index) => {
//                   const Icon = item.icon;
//                   return (
//                     <TouchableOpacity
//                       key={item.id}
//                       style={[
//                         styles.dropdownItem,
//                         index === dropdownItems.length - 1 &&
//                           styles.lastDropdownItem,
//                         item.danger && styles.dangerItem,
//                       ]}
//                       onPress={() =>
//                         item.action === "logout"
//                           ? handleLogout()
//                           : handleDropdownItemPress(item.action)
//                       }
//                       activeOpacity={0.7}
//                     >
//                       <View
//                         style={[
//                           styles.dropdownItemIcon,
//                           item.danger && styles.dangerIcon,
//                         ]}
//                       >
//                         <Icon
//                           size={20}
//                           color={item.danger ? "#EF4444" : "#64748B"}
//                           strokeWidth={2}
//                         />
//                       </View>
//                       <View style={styles.dropdownItemContent}>
//                         <Text
//                           style={[
//                             styles.dropdownItemTitle,
//                             item.danger && styles.dangerText,
//                           ]}
//                         >
//                           {item.title}
//                         </Text>
//                         <Text
//                           style={[
//                             styles.dropdownItemSubtitle,
//                             item.danger && styles.dangerSubtext,
//                           ]}
//                         >
//                           {item.subtitle}
//                         </Text>
//                       </View>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//               <View style={styles.dropdownArrow} />
//             </View>
//           </Animated.View>
//         </TouchableOpacity>
//       </Modal>
//       <Toast
//         config={{
//           success: (props) => (
//             <BaseToast
//               {...props}
//               style={{ borderLeftColor: "#10B981" }}
//               text1Style={{ fontWeight: "bold" }}
//               text2Style={{ fontSize: 13 }}
//             />
//           ),
//           error: (props) => (
//             <ErrorToast
//               {...props}
//               style={{ borderLeftColor: "#EF4444" }}
//               text1Style={{ fontWeight: "bold" }}
//               text2Style={{ fontSize: 13 }}
//             />
//           ),
//         }}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   headerWrapper: {
//     backgroundColor: '#F8FAFC',
//     paddingHorizontal: scale(30),
//     paddingTop: verticalScale(20),
//     paddingBottom: verticalScale(10),
//     borderBottomWidth: 1,
//     borderBottomColor: '#E2E8F0',
//     zIndex: 10,
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   headerLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: scale(10),
//   },
//   headerTitle: {
//     fontSize: moderateScale(20),
//     fontWeight: '800',
//     color: '#1E293B',
//   },
//   headerRight: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   notificationButton: {
//     padding: scale(8),
//     position: 'relative',
//   },
//   notificationDot: {
//     position: 'absolute',
//     top: verticalScale(6),
//     right: scale(6),
//     width: scale(8),
//     height: scale(8),
//     borderRadius: scale(4),
//     backgroundColor: '#EF4444',
//   },
//   headerButton: {
//     padding: scale(8),
//     marginLeft: scale(12),
//     borderRadius: scale(8),
//   },
//   headerButtonActive: {
//     backgroundColor: '#E0E7FF',
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(135, 130, 130, 0.3)',
//     zIndex: 1,
//   },
//   dropdownContainer: {
//     position: 'absolute',
//     right: scale(20),
//     top: verticalScale(100),
//     zIndex: 1001,
//   },
//   dropdown: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: scale(16),
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.2,
//     shadowRadius: scale(24),
//     top: verticalScale(20),
//     elevation: 12,
//     borderWidth: 1,
//     borderColor: '#F1F5F9',
//     overflow: 'hidden',
//     position: 'relative',
//     minWidth: scale(250),
//   },
//   dropdownArrow: {
//     position: 'absolute',
//     top: -verticalScale(8),
//     right: scale(24),
//     width: scale(16),
//     height: scale(16),
//     backgroundColor: '#FFFFFF',
//     borderWidth: 1,
//     borderColor: '#F1F5F9',
//     borderBottomWidth: 0,
//     borderRightWidth: 0,
//     transform: [{ rotate: '45deg' }],
//   },
//   dropdownHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: scale(20),
//     borderBottomWidth: 1,
//     borderBottomColor: '#F1F5F9',
//     backgroundColor: '#FAFBFC',
//   },
//   userAvatar: {
//     width: scale(48),
//     height: scale(48),
//     borderRadius: scale(24),
//     backgroundColor: '#4F46E5',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: scale(16),
//   },
//   userAvatarText: {
//     color: '#FFFFFF',
//     fontSize: moderateScale(18),
//     fontWeight: '700',
//   },
//   userInfo: {
//     flex: 1,
//   },
//   userName: {
//     fontSize: moderateScale(16),
//     fontWeight: '700',
//     color: '#1E293B',
//     marginBottom: verticalScale(2),
//   },
//   userEmail: {
//     fontSize: moderateScale(13),
//     color: '#64748B',
//     fontWeight: '500',
//   },
//   dropdownItems: {
//     paddingVertical: verticalScale(8),
//   },
//   dropdownItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: scale(20),
//     paddingVertical: verticalScale(16),
//     borderBottomWidth: 1,
//     borderBottomColor: '#F8FAFC',
//   },
//   lastDropdownItem: {
//     borderBottomWidth: 0,
//   },
//   dangerItem: {
//     backgroundColor: '#FEF2F2',
//   },
//   dropdownItemIcon: {
//     width: scale(40),
//     height: scale(40),
//     borderRadius: scale(20),
//     backgroundColor: '#F8FAFC',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: scale(16),
//   },
//   dangerIcon: {
//     backgroundColor: '#FEE2E2',
//   },
//   dropdownItemContent: {
//     flex: 1,
//   },
//   dropdownItemTitle: {
//     fontSize: moderateScale(15),
//     fontWeight: '600',
//     color: '#1E293B',
//     marginBottom: verticalScale(2),
//   },
//   dropdownItemSubtitle: {
//     fontSize: moderateScale(12),
//     color: '#64748B',
//     fontWeight: '500',
//   },
//   dangerText: {
//     color: '#EF4444',
//   },
//   dangerSubtext: {
//     color: '#B91C1C',
//   },
//   logoImage: {
//     width: scale(85),
//     height: verticalScale(32),
//     marginRight: scale(8),
//     resizeMode: 'contain',
//   },
//   logoContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: scale(8),
//     paddingLeft: scale(12),
//   },
//   profileImage: {
//     width: scale(32),
//     height: scale(32),
//     borderRadius: scale(16),
//   },
//   userAvatarImage: {
//     width: scale(48),
//     height: scale(48),
//     borderRadius: scale(24),
//     marginRight: scale(16),
//   },
// });

// components/Header.tsx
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
  Bell,
  User,
  Settings,
  LogOut,
  CircleHelp as HelpCircle,
} from "lucide-react-native";
import { useAuthStore } from "@/store/useAuthStore";
import apiClient from "@/lib/apiClient";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { router } from "expo-router";
import { scale, verticalScale, moderateScale } from "./../../utils/responsive";

const { width } = Dimensions.get("window");

export default function Header() {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);

  const { logout, userData } = useAuthStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [tasks, setTasks] = useState<any[]>([]);

  const fetchProfileImage = async () => {
    try {
      const response = await apiClient.get("maintenance/fetch-item/profile_image", {
        responseType: "blob",
      });
      if (response.data) {
        const reader = new FileReader();
        reader.onload = () => setProfileImage(reader.result as string);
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

  const fetchTasks = async () => {
  try {
    const res = await apiClient.post("/maintenance/upsert-item/task_by_user");
    const filtered = res.data.filter(
      (t: any) => t.status === 0 || t.status === 1
    );
    setTasks(filtered);
  } catch (err) {
    Toast.show({
      type: "error",
      text1: "Failed to Load Tasks",
      text2: "Please try again later.",
    });
  }
};


  useEffect(() => {
    if (userData) {
      fetchProfileImage();
      fetchTasks();
    }
  }, [userData]);

  useEffect(() => {
    if (showDropdown) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 100, friction: 8, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 0.8, duration: 150, useNativeDriver: true }),
      ]).start();
    }
  }, [showDropdown]);

  const handleMenuPress = () => {
    setShowDropdown(!showDropdown);
    setShowNotificationDropdown(false);
  };

  const handleNotificationPress = () => {
    setShowNotificationDropdown(!showNotificationDropdown);
    setShowDropdown(false);
    if (!showNotificationDropdown) fetchTasks();
  };

  const handleLogout = () => {
    setShowDropdown(false);
    logout();
    router.replace("/LoginScreen");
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
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../../../assets/img/AIDA_FULL.png")}
              style={styles.logoImage}
            />
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Notification Button */}
          <TouchableOpacity style={styles.notificationButton} onPress={handleNotificationPress}>
            <Bell size={22} color="#64748B" strokeWidth={2} />
            {tasks.length > 0 && <View style={styles.notificationDot} />}
          </TouchableOpacity>

          {/* Profile */}
          <TouchableOpacity
            style={[styles.headerButton, showDropdown && styles.headerButtonActive]}
            onPress={handleMenuPress}
          >
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.profileImage} />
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

      {/* Profile Dropdown */}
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
              <View style={styles.dropdownHeader}>
                {loadingImage ? (
                  <View style={styles.userAvatar}>
                    <ActivityIndicator color="#FFFFFF" />
                  </View>
                ) : profileImage ? (
                  <Image source={{ uri: profileImage }} style={styles.userAvatarImage} />
                ) : (
                  <View style={styles.userAvatar}>
                    <Text style={styles.userAvatarText}>
                      {userData?.name?.charAt(0)?.toUpperCase() || "U"}
                    </Text>
                  </View>
                )}
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{userData?.username || "User"}</Text>
                  <Text style={styles.userEmail}>{userData?.email || "user@example.com"}</Text>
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
                        index === dropdownItems.length - 1 && styles.lastDropdownItem,
                        item.danger && styles.dangerItem,
                      ]}
                      onPress={() =>
                        item.action === "logout" ? handleLogout() : handleDropdownItemPress(item.action)
                      }
                      activeOpacity={0.7}
                    >
                      <View style={[styles.dropdownItemIcon, item.danger && styles.dangerIcon]}>
                        <Icon
                          size={20}
                          color={item.danger ? "#EF4444" : "#64748B"}
                          strokeWidth={2}
                        />
                      </View>
                      <View style={styles.dropdownItemContent}>
                        <Text
                          style={[styles.dropdownItemTitle, item.danger && styles.dangerText]}
                        >
                          {item.title}
                        </Text>
                        <Text
                          style={[styles.dropdownItemSubtitle, item.danger && styles.dangerSubtext]}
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

      {/* Notification Dropdown */}
      <Modal
        visible={showNotificationDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNotificationDropdown(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowNotificationDropdown(false)}
        >
          <View style={styles.notificationDropdown}>
            <Text style={styles.dropdownHeaderText}>Assigned Tasks</Text>
            <View style={{ maxHeight: verticalScale(200) }}>
              {tasks.length === 0 ? (
                <Text style={styles.emptyText}>No pending or in-progress tasks.</Text>
              ) : (
                tasks .slice(0, 2).map((task) => {
  const statusLabel =
    task.status === 0 ? "Pending" :
    task.status === 1 ? "In Progress" : "Completed";

  return (
    <View key={task.task_id} style={styles.taskItem}>
      <Text style={styles.taskTitle}>{task.machine_name}</Text>
      <Text style={styles.taskStatus}>
        {task.description.split(" ").slice(0, 4).join(" ")}...
      </Text>
      <Text style={styles.taskStatus}>{statusLabel}</Text>
    </View>
  );
})

              )}
            </View>
            <TouchableOpacity
  style={styles.goToTasksButton}
  onPress={() => {
    setShowNotificationDropdown(false);
    router.push({
      pathname: "/tasks",
      params: { showFiltered: "true" },
    });
  }}
>
              <Text style={styles.goToTasksText}>{tasks.length <= 2 ? "Go to My Tasks" : "See More"}</Text>
            </TouchableOpacity>
          </View>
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
    paddingHorizontal: scale(30),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    zIndex: 10,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: scale(10) },
  headerRight: { flexDirection: "row", alignItems: "center" },
  notificationButton: { padding: scale(8), position: "relative" },
  notificationDot: {
    position: "absolute",
    top: verticalScale(6),
    right: scale(6),
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: "#EF4444",
  },
  headerButton: { padding: scale(8), marginLeft: scale(12), borderRadius: scale(8) },
  headerButtonActive: { backgroundColor: "#E0E7FF" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(135,130,130,0.3)", zIndex: 1 },
  dropdownContainer: {
    position: "absolute",
    right: scale(20),
    top: verticalScale(100),
    zIndex: 1001,
  },
  dropdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(16),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: scale(24),
    top: verticalScale(20),
    elevation: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    overflow: "hidden",
    position: "relative",
    minWidth: scale(250),
  },
  dropdownArrow: {
    position: "absolute",
    top: -verticalScale(8),
    right: scale(24),
    width: scale(16),
    height: scale(16),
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
    padding: scale(20),
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    backgroundColor: "#FAFBFC",
  },
  userAvatar: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(16),
  },
  userAvatarText: { color: "#FFFFFF", fontSize: moderateScale(18), fontWeight: "700" },
  userInfo: { flex: 1 },
  userName: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: verticalScale(2),
  },
  userEmail: { fontSize: moderateScale(13), color: "#64748B", fontWeight: "500" },
  dropdownItems: { paddingVertical: verticalScale(8) },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: "#F8FAFC",
  },
  lastDropdownItem: { borderBottomWidth: 0 },
  dangerItem: { backgroundColor: "#FEF2F2" },
  dropdownItemIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(16),
  },
  dangerIcon: { backgroundColor: "#FEE2E2" },
  dropdownItemContent: { flex: 1 },
  dropdownItemTitle: {
    fontSize: moderateScale(15),
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: verticalScale(2),
  },
  dropdownItemSubtitle: { fontSize: moderateScale(12), color: "#64748B", fontWeight: "500" },
  dangerText: { color: "#EF4444" },
  dangerSubtext: { color: "#B91C1C" },
  logoImage: {
    width: scale(85),
    height: verticalScale(32),
    marginRight: scale(8),
    resizeMode: "contain",
  },
  logoContainer: { flexDirection: "row", alignItems: "center", gap: scale(8), paddingLeft: scale(12) },
  profileImage: { width: scale(32), height: scale(32), borderRadius: scale(16) },
  userAvatarImage: { width: scale(48), height: scale(48), borderRadius: scale(24), marginRight: scale(16) },

  // NEW STYLES for notification dropdown
  notificationDropdown: {
    position: "absolute",
    right: scale(20),
    top: verticalScale(80),
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(16),
    minWidth: scale(250),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  dropdownHeaderText: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    marginBottom: verticalScale(8),
    color: "#1E293B",
  },
  emptyText: {
    fontSize: moderateScale(13),
    color: "#64748B",
    textAlign: "center",
    paddingVertical: verticalScale(12),
  },
  taskItem: {
    paddingVertical: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  taskTitle: { fontSize: moderateScale(14), fontWeight: "600", color: "#1E293B" },
  taskStatus: { fontSize: moderateScale(12), color: "#64748B" },
  goToTasksButton: {
    marginTop: verticalScale(12),
    backgroundColor: "#4F46E5",
    borderRadius: scale(8),
    paddingVertical: verticalScale(10),
    alignItems: "center",
  },
  goToTasksText: { color: "#fff", fontWeight: "600", fontSize: moderateScale(14) },
});
