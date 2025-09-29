import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ArrowLeft } from "lucide-react-native";
import { router } from "expo-router";
import apiClient from "@/lib/apiClient";
import { moderateScale } from "@/utils/responsive";
import { useAuthStore } from "@/store/useAuthStore";

interface UserData {
  fullName: string;
  username: string;
  employeeId: string;
  department: string;
  plant: string;
  area: string;
  line: string;
  dob: string;
  gender: string;
  designation: string;
  address: string;
  email: string;
  contact: string;
}

// Default profile image
const DEFAULT_PROFILE_IMAGE = "https://via.placeholder.com/160/cccccc/969696?text=No+Image";

const AccountScreen: React.FC = () => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const { userData: authUserData, token } = useAuthStore();
  const userId = authUserData?.id;

  const [userData, setUserData] = useState<UserData>({
    fullName: "",
    username: "",
    employeeId: "",
    department: "",
    plant: "",
    area: "",
    line: "",
    dob: "",
    gender: "",
    designation: "",
    address: "",
    email: "",
    contact: "",
  });

  const fetchProfileImage = async () => {
    try {
      if (!userId) {
        console.log("No user ID available for profile image");
        setImageError(true);
        return;
      }

      setImageLoading(true);
      setImageError(false);
      
      console.log("Fetching profile image for user:", userId);
      
      // Try different API endpoints or methods based on your backend
      const response = await apiClient.post(
        "maintenance/upsert-item/profile_image",
        { 
          id: userId,
          user_id: userId 
        }
      );

      console.log("Profile image API response:", response.data);

      // Handle different response structures
      if (response.data) {
        let imageUrl = null;
        
        // Check various possible response structures
        if (response.data.image_url) {
          imageUrl = response.data.image_url;
        } else if (response.data.image) {
          imageUrl = response.data.image;
        } else if (response.data.profile_image) {
          imageUrl = response.data.profile_image;
        } else if (response.data.data?.image_url) {
          imageUrl = response.data.data.image_url;
        } else if (response.data.data?.image) {
          imageUrl = response.data.data.image;
        } else if (response.data.user?.profile_image) {
          imageUrl = response.data.user.profile_image;
        }
        
        if (imageUrl) {
          // Ensure the URL is complete and valid
          let finalImageUrl = imageUrl;
          if (imageUrl.startsWith('/')) {
            // If it's a relative path, you might need to prepend your base URL
            // finalImageUrl = `YOUR_BASE_URL${imageUrl}`;
          }
          
          console.log("Setting profile image URL:", finalImageUrl);
          setProfileImage(finalImageUrl);
          
          // Test if the image loads
          Image.getSize(finalImageUrl, 
            (width, height) => {
              console.log("Image loaded successfully:", width, height);
            },
            (error) => {
              console.log("Image load test failed:", error);
              setImageError(true);
            }
          );
        } else {
          console.log("No profile image found in response");
          setProfileImage(null);
          setImageError(true);
        }
      } else {
        console.log("Empty response for profile image");
        setProfileImage(null);
        setImageError(true);
      }
    } catch (error: any) {
      console.error("Error fetching profile image:", error);
      console.error("Error details:", error.response?.data);
      setProfileImage(null);
      setImageError(true);
    } finally {
      setImageLoading(false);
    }
  };

  const fetchUserDetails = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      setRefreshing(true);
      
      if (!userId) {
        Alert.alert("Error", "User ID not found");
        return;
      }

      console.log("Fetching user details for ID:", userId);
      
      const response = await apiClient.post(
        "maintenance/upsert-item/getuserdetails",
        { 
          id: userId,
          user_id: userId 
        }
      );

      console.log("API Response:", response.data);

      if (response.data && response.data.user) {
        const user = response.data.user;
        
        const updatedUserData: UserData = {
          fullName: user.full_name || user.username || user.name || "", 
          username: user.username || "",
          employeeId: user.employee_id || user.employeeId || "",
          department: Array.isArray(user.department_name) 
            ? user.department_name.join(", ") 
            : user.department_name || user.department || "",
          plant: Array.isArray(user.plant_names) 
            ? user.plant_names.join(", ") 
            : user.plant_names || user.plant || "",
          area: Array.isArray(user.area_names) 
            ? user.area_names.join(", ") 
            : user.area_names || user.area || "",
          line: Array.isArray(user.line_names) 
            ? user.line_names.filter(Boolean).join(", ") 
            : user.line_names || user.line || "",
          dob: user.dob || user.date_of_birth || "",
          gender: user.gender_name || user.gender || "",
          designation: user.designation_name || user.designation || user.role || "",
          address: user.address || "",
          email: user.email || "",
          contact: user.contact || user.phone || user.mobile || "",
        };

        setUserData(updatedUserData);
        
        // Fetch profile image after user details are loaded
        await fetchProfileImage();
      } else {
        // Try alternative response structure
        if (response.data) {
          const user = response.data;
          const updatedUserData: UserData = {
            fullName: user.full_name || user.username || user.name || "", 
            username: user.username || "",
            employeeId: user.employee_id || user.employeeId || "",
            department: user.department_name || user.department || "",
            plant: user.plant_names || user.plant || "",
            area: user.area_names || user.area || "",
            line: user.line_names || user.line || "",
            dob: user.dob || user.date_of_birth || "",
            gender: user.gender_name || user.gender || "",
            designation: user.designation_name || user.designation || user.role || "",
            address: user.address || "",
            email: user.email || "",
            contact: user.contact || user.phone || user.mobile || "",
          };
          setUserData(updatedUserData);
          await fetchProfileImage();
        } else {
          throw new Error("Invalid response structure");
        }
      }
    } catch (error: any) {
      console.error("Error fetching user details:", error);
      
      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
        Alert.alert("Error", `Server error: ${error.response.status} - ${error.response.data?.message || 'Unknown error'}`);
      } else if (error.request) {
        console.error("No response received:", error.request);
        Alert.alert("Error", "Cannot connect to server. Please check your connection.");
      } else {
        console.error("Error message:", error.message);
        Alert.alert("Error", `Failed to fetch user details: ${error.message}`);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [userId]);

  const handleEditProfile = () => {
    setMenuVisible(false);
    setEditModalVisible(true);
  };

  const handleChangePassword = () => {
    setMenuVisible(false);
    setPasswordModalVisible(true);
  };

  const handleLogout = () => {
    setMenuVisible(false);
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: () => router.replace("/login") },
    ]);
  };

  const handleSaveProfile = async () => {
    try {
      const updatedData = {
        id: userId,
        email: userData.email,
        contact: userData.contact,
        address: userData.address,
      };

      const response = await apiClient.post(
        "maintenance/upsert-item/updateprofile",
        updatedData
      );

      if (response.data.success) {
        Alert.alert("Success", "Profile updated successfully");
        setEditModalVisible(false);
        fetchUserDetails();
      } else {
        throw new Error(response.data.message || "Failed to update profile");
      }
    } catch (error: any) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", `Failed to update profile: ${error.message}`);
    }
  };

  const handleChangePasswordSubmit = async () => {
    try {
      const passwordData = {
        id: userId,
        currentPassword: "", 
        newPassword: "",
        confirmPassword: "",
      };

      const response = await apiClient.post(
        "maintenance/upsert-item/changepassword",
        passwordData
      );

      if (response.data.success) {
        Alert.alert("Success", "Password changed successfully");
        setPasswordModalVisible(false);
      } else {
        throw new Error(response.data.message || "Failed to change password");
      }
    } catch (error: any) {
      console.error("Error changing password:", error);
      Alert.alert("Error", `Failed to change password: ${error.message}`);
    }
  };

  const handleUpdateProfileImage = async () => {
    Alert.alert("Coming Soon", "Profile image update functionality will be added soon");
    // TODO: Implement profile image upload functionality
  };

  const onRefresh = () => {
    fetchUserDetails(true);
  };

  const getProfileImageSource = () => {
    // If image is loading or there's an error, show default image
    if (imageLoading || imageError || !profileImage) {
      return { uri: DEFAULT_PROFILE_IMAGE };
    }
    return { uri: profileImage };
  };

  const handleImageError = () => {
    console.log("Error loading profile image, using default");
    setImageError(true);
  };

  const handleImageLoadStart = () => {
    console.log("Image load started");
    setImageLoading(true);
  };

  const handleImageLoadEnd = () => {
    console.log("Image load ended");
    setImageLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Loading user details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft
            size={moderateScale(24)}
            color="#1E293B"
            strokeWidth={2}
          />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Account settings</Text>
        </View>
        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Ionicons name="ellipsis-vertical" size={24} color="#000000" />
        </TouchableOpacity>
      </View>

      {/* Profile Details */}
      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#000"]}
            tintColor="#000"
          />
        }
      >
        <View style={styles.profileSection}>
          <View style={styles.avatarWrap}>
            {imageLoading ? (
              <View style={styles.imageLoader}>
                <ActivityIndicator size="small" color="#000" />
                <Text style={styles.loadingImageText}>Loading image...</Text>
              </View>
            ) : (
              <Image
                source={getProfileImageSource()}
                style={styles.avatarImage}
                onError={handleImageError}
                onLoadStart={handleImageLoadStart}
                onLoadEnd={handleImageLoadEnd}
                onLoad={() => {
                  console.log("Image loaded successfully");
                  setImageLoading(false);
                  setImageError(false);
                }}
                defaultSource={{ uri: DEFAULT_PROFILE_IMAGE }}
              />
            )}
            <TouchableOpacity
              style={styles.editBadge}
              onPress={handleUpdateProfileImage}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              <Ionicons name="pencil" size={16} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={styles.fullName}>{userData.fullName}</Text>
          <Text style={styles.username}>@{userData.username}</Text>
          <Text style={styles.employeeId}>EID: {userData.employeeId}</Text>
          
          {/* Debug info - remove in production */}
          <Text style={styles.debugText}>
            Image: {profileImage ? "Available" : "Not available"} | 
            Error: {imageError ? "Yes" : "No"} | 
            Loading: {imageLoading ? "Yes" : "No"}
          </Text>
        </View>

        {/* Department Card */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Department:</Text>
            <Text style={styles.cardValue}>{userData.department || "N/A"}</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Plant:</Text>
            <Text style={styles.cardValue}>{userData.plant || "N/A"}</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Area:</Text>
            <Text style={styles.cardValue}>{userData.area || "N/A"}</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Line:</Text>
            <Text style={styles.cardValue}>{userData.line || "N/A"}</Text>
          </View>
        </View>

        {/* Personal Details */}
        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Personal Details</Text>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>DATE OF BIRTH</Text>
            <Text style={styles.detailValue}>{userData.dob || "N/A"}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>GENDER</Text>
            <Text style={styles.detailValue}>{userData.gender || "N/A"}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>DESIGNATION</Text>
            <Text style={styles.detailValue}>{userData.designation || "N/A"}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>ADDRESS</Text>
            <Text style={styles.detailValue}>{userData.address || "N/A"}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>EMAIL</Text>
            <Text style={styles.detailValue}>{userData.email || "N/A"}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>CONTACT</Text>
            <Text style={styles.detailValue}>{userData.contact || "N/A"}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Options Menu Modal */}
      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuContainer}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleEditProfile}
            >
              <Ionicons name="pencil" size={20} color="#333" />
              <Text style={styles.menuText}>Edit Profile</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleChangePassword}
            >
              <Ionicons name="lock-closed" size={20} color="#333" />
              <Text style={styles.menuText}>Change Password</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.menuItem, styles.logoutItem]}
              onPress={handleLogout}
            >
              <Ionicons name="log-out" size={20} color="#FF4444" />
              <Text style={[styles.menuText, styles.logoutText]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <View style={{ width: 24 }} />
          </View>
          
          <ScrollView style={styles.editForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={userData.fullName}
                placeholder="Enter full name"
                editable={false} 
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={userData.email}
                placeholder="Enter email"
                keyboardType="email-address"
                onChangeText={(text) => setUserData({...userData, email: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contact</Text>
              <TextInput
                style={styles.input}
                value={userData.contact}
                placeholder="Enter contact number"
                keyboardType="phone-pad"
                onChangeText={(text) => setUserData({...userData, contact: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Address</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={userData.address}
                placeholder="Enter address"
                multiline={true}
                numberOfLines={3}
                onChangeText={(text) => setUserData({...userData, address: text})}
              />
            </View>
          </ScrollView>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]}
              onPress={() => setEditModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.saveButton]}
              onPress={handleSaveProfile}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        visible={passwordModalVisible}
        animationType="slide"
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Change Password</Text>
            <View style={{ width: 24 }} />
          </View>
          
          <ScrollView style={styles.passwordForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Current Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter current password"
                secureTextEntry={true}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>New Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter new password"
                secureTextEntry={true}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirm New Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Confirm new password"
                secureTextEntry={true}
              />
            </View>
            
            <TouchableOpacity>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>
          </ScrollView>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]}
              onPress={() => setPasswordModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.saveButton]}
              onPress={handleChangePasswordSubmit}
            >
              <Text style={styles.saveButtonText}>Update Password</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  loaderContainer: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center",
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    paddingTop: 45,
  },
  content: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 30,
    marginBottom: 20,
  },
  avatarWrap: {
    width: 144,
    height: 144,
    alignSelf: 'center',
    position: 'relative',
    marginBottom: 16,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 72,
    overflow: 'hidden',
    backgroundColor: '#E5E5E5',
  },
  imageLoader: {
    width: '100%',
    height: '100%',
    borderRadius: 72,
    backgroundColor: '#E5E5E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingImageText: {
    marginTop: 8,
    fontSize: 12,
    color: '#666',
  },
  editBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    zIndex: 2,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  fullName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  username: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  employeeId: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  cardLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  cardValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 10,
  },
  detailSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  detailItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: 15,
  },
  menuContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#333',
  },
  logoutItem: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  logoutText: {
    color: '#FF4444',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  editForm: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  passwordForm: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  forgotPasswordText: {
    fontSize: 12,
    color: '#4A90E2',
    marginTop: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  backButton: { 
    padding: 4 
  },
  headerCenter: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  saveButton: {
    backgroundColor: '#4A90E2',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  saveButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default AccountScreen;