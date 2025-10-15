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
  RefreshControl,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Calendar,
  X,
} from "lucide-react-native";
import { router } from "expo-router";
import apiClient from "@/lib/apiClient";
import { moderateScale } from "@/utils/responsive";
import { useAuthStore } from "@/store/useAuthStore";
import { Buffer } from "buffer";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import DateTimePicker from '@react-native-community/datetimepicker';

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

interface GenderOption {
  gender_id: number;
  gender: string;
}

interface ExpandableSection {
  department: boolean;
  plant: boolean;
  area: boolean;
  line: boolean;
}

export default function AccountScreen() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [genderOptions, setGenderOptions] = useState<GenderOption[]>([]);
  const [genderDropdownVisible, setGenderDropdownVisible] = useState(false);
  const [loadingGenders, setLoadingGenders] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const { logout } = useAuthStore();

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [expandedSections, setExpandedSections] = useState<ExpandableSection>({
    department: false,
    plant: false,
    area: false,
    line: false,
  });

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

  const [editFormData, setEditFormData] = useState({
    username: "",
    email: "",
    contact: "",
    address: "",
    dob: "",
    gender: "",
  });

  const [passwordFormData, setPasswordFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const formatDateForDisplay = (dateString: string) => {
    if (!dateString) return "N/A";
    try {
      const date = parseDateString(dateString);

      if (!date) {
        return dateString;
      }

      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();

      return `${day}-${month}-${year}`;
    } catch (error) {
      return dateString;
    }
  };

  const parseDateString = (dateString: string): Date | null => {
    if (!dateString) return null;

    try {
      if (dateString.includes('-')) {
        const parts = dateString.split('-');
        if (parts.length === 3) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);

          if (day >= 1 && day <= 31 && month >= 0 && month <= 11 && year > 1900) {
            const date = new Date(year, month, day);
            if (date.getDate() === day && date.getMonth() === month && date.getFullYear() === year) {
              return date;
            }
          }
        }
      }

      if (dateString.includes('-') && dateString.length === 10) {
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? null : date;
      }

      const date = new Date(dateString);
      return isNaN(date.getTime()) ? null : date;
    } catch (error) {
      return null;
    }
  };

  const formatDateForBackend = (dateString: string): string => {
    if (!dateString) return "";

    const date = parseDateString(dateString);
    if (!date) return dateString;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const isValidDate = (dateString: string): boolean => {

    const date = parseDateString(dateString);
    return date !== null && !isNaN(date.getTime());
  };

  const parseMultipleItems = (data: string | string[]): string[] => {
    if (Array.isArray(data)) {
      return data;
    }
    if (typeof data === "string" && data.includes(",")) {
      return data
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item);
    }
    return data ? [data] : [];
  };

  const hasMultipleItems = (data: string | string[]): boolean => {
    const items = parseMultipleItems(data);
    return items.length > 1;
  };

  const getDisplayText = (
    data: string | string[],
    expanded: boolean
  ): string => {
    const items = parseMultipleItems(data);
    if (items.length === 0) return "N/A";
    if (items.length === 1) return items[0];
    if (expanded) return items.join(", ");
    return `${items[0]} +${items.length - 1} more`;
  };

  const toggleSection = (section: keyof ExpandableSection) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const fetchGenderOptions = async () => {
    try {
      setLoadingGenders(true);

      const response = await apiClient.get("maintenance/fetch-item/gender");

      if (response.data && Array.isArray(response.data)) {
        setGenderOptions(response.data);
      } else {
        console.warn(
          "Unexpected gender options response structure:",
          response.data
        );
        setGenderOptions([
          { gender_id: 1, gender: "Male" },
          { gender_id: 6, gender: "Female" },
        ]);
      }
    } catch (error: any) {
      setGenderOptions([
        { gender_id: 1, gender: "Male" },
        { gender_id: 6, gender: "Female" },
      ]);

      if (error.response) {
      }
    } finally {
      setLoadingGenders(false);
    }
  };

  const fetchProfileImage = async () => {
    try {
      if (!userId) {
        setImageError(true);
        return;
      }

      setImageLoading(true);
      setImageError(false);

      const response = await apiClient.post(
        "maintenance/upsert-item/profile_image",
        { id: userId, user_id: userId },
        { responseType: "arraybuffer" }
      );

      const base64 = Buffer.from(response.data, "binary").toString("base64");
      const contentType = response.headers["content-type"] || "image/png";
      const finalImageUrl = `data:${contentType};base64,${base64}`;

      setProfileImage(finalImageUrl);

      Image.getSize(
        finalImageUrl,
        (width, height) => {
          setImageError(false);
          setImageLoading(false);
        },
        (error) => {
          setImageError(true);
          setImageLoading(false);
        }
      );
    } catch (error: any) {
      setProfileImage(null);
      setImageError(true);
      setImageLoading(false);
    }
  };

  const fetchUserDetails = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      setRefreshing(true);

      if (!userId) {
        return;
      }

      const response = await apiClient.post(
        "maintenance/upsert-item/getuserdetails",
        {
          id: userId,
          user_id: userId,
        }
      );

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
          gender:
            user.gender_id?.toString() || user.gender_name || user.gender || "",
          designation:
            user.designation_name || user.designation || user.role || "",
          address: user.address || "",
          email: user.email || "",
          contact: user.contact || user.phone || user.mobile || "",
        };

        setUserData(updatedUserData);

        setEditFormData({
          username: user.username || "",
          email: user.email || "",
          contact: user.contact || user.phone || user.mobile || "",
          address: user.address || "",
          dob: user.dob || user.date_of_birth || "",
          gender: user.gender || "",
        });

        await fetchProfileImage();
      } else {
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
            designation:
              user.designation_name || user.designation || user.role || "",
            address: user.address || "",
            email: user.email || "",
            contact: user.contact || user.phone || user.mobile || "",
          };
          setUserData(updatedUserData);

          setEditFormData({
            username: user.username || "",
            email: user.email || "",
            contact: user.contact || user.phone || user.mobile || "",
            address: user.address || "",
            dob: user.dob || user.date_of_birth || "",
            gender: user.gender || "",
          });

          await fetchProfileImage();
        } else {
          throw new Error("Invalid response structure");
        }
      }
    } catch (error: any) {

      if (error.response) {
        Alert.alert(
          "Error",
          `Server error: ${error.response.status} - ${error.response.data?.message || "Unknown error"
          }`
        );
      } else if (error.request) {
        Alert.alert(
          "Error",
          "Cannot connect to server. Please check your connection."
        );
      } else {
        Alert.alert("Error", `Failed to fetch user details: ${error.message}`);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
    fetchGenderOptions();
  }, [userId]);

  const handleEditProfile = () => {
    setMenuVisible(false);
    setEditModalVisible(true);
  };

  const handleChangePassword = () => {
    setMenuVisible(false);
    setPasswordFormData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setPasswordModalVisible(true);
  };

  const handleLogout = () => {
    setMenuVisible(false);
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          logout();
          router.replace("/LoginScreen");
        },
      },
    ]);
  };

  const getDatePickerValue = () => {
    if (editFormData.dob) {
      const parsedDate = parseDateString(editFormData.dob);
      if (parsedDate) {
        return parsedDate;
      }
    }

    const defaultDate = new Date();
    defaultDate.setFullYear(defaultDate.getFullYear() - 18);
    return defaultDate;
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);

    if (selectedDate) {
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const year = selectedDate.getFullYear();

      const formattedDate = `${day}-${month}-${year}`;
      setEditFormData({ ...editFormData, dob: formattedDate });
    }
  };

  const handleSaveProfile = async () => {
    try {
      if (!userId) {
        Alert.alert("Error", "User ID not found");
        return;
      }

      if (!editFormData.email || !editFormData.contact) {
        Alert.alert("Error", "Email and Contact are required fields");
        return;
      }

      if (editFormData.dob && !isValidDate(editFormData.dob)) {
        Alert.alert("Error", "Please enter a valid date in DD-MM-YYYY format");
        return;
      }

      const updateData = {
        id: parseInt(userId),
        username: editFormData.username,
        email: editFormData.email,
        contact: editFormData.contact,
        address: editFormData.address,
        dob: formatDateForBackend(editFormData.dob),
        gender: editFormData.gender ? parseInt(editFormData.gender) : undefined,
      };

      const response = await apiClient.put(
        "maintenance/upsert-item/getuserdetails",
        updateData
      );

      if (response.data.success || response.data.message) {
        Alert.alert("Success", "Profile updated successfully");
        setEditModalVisible(false);
        await fetchUserDetails();
      } else {
        throw new Error(response.data.message || "Failed to update profile");
      }
    } catch (error: any) {
      let errorMessage = "Failed to update profile";

      if (error.response) {
        errorMessage = error.response.data?.message || errorMessage;
      } else if (error.request) {
        errorMessage =
          "Cannot connect to server. Please check your connection.";
      } else {
        errorMessage = error.message || errorMessage;
      }

      Alert.alert("Error", errorMessage);
    }
  };

  const handleChangePasswordSubmit = async () => {
    try {
      if (!userId) {
        Alert.alert("Error", "User ID not found");
        return;
      }

      const { currentPassword, newPassword, confirmPassword } =
        passwordFormData;

      if (!currentPassword || !newPassword || !confirmPassword) {
        Alert.alert("Error", "All password fields are required");
        return;
      }

      if (newPassword !== confirmPassword) {
        Alert.alert("Error", "New password and confirm password do not match");
        return;
      }

      if (newPassword.length < 6) {
        Alert.alert("Error", "New password must be at least 6 characters long");
        return;
      }

      const passwordData = {
        id: parseInt(userId),
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      };

      const response = await apiClient.post(
        "maintenance/upsert-item/change_password",
        passwordData
      );

      if (response.data.success || response.data.message) {
        Alert.alert("Success", "Password changed successfully");
        setPasswordModalVisible(false);
        setPasswordFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        throw new Error(response.data.message || "Failed to change password");
      }
    } catch (error: any) {
      let errorMessage = "Failed to change password";

      if (error.response) {
        errorMessage = error.response.data?.message || errorMessage;

        if (error.response.status === 400) {
          errorMessage =
            error.response.data?.message || "Invalid current password";
        } else if (error.response.status === 401) {
          errorMessage = "Unauthorized. Please login again.";
        }
      } else if (error.request) {
        errorMessage =
          "Cannot connect to server. Please check your connection.";
      } else {
        errorMessage = error.message || errorMessage;
      }

      Alert.alert("Error", errorMessage);
    }
  };

  const handleUpdateProfileImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Sorry, we need camera roll permissions to update your profile image."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0];
        await uploadProfileImage(selectedImage.uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image. Please try again.");
    }
  };

  const uploadProfileImage = async (imageUri: string) => {
    try {
      if (!userId) {
        Alert.alert("Error", "User ID not found");
        return;
      }

      setUploadingImage(true);

      const formData = new FormData();

      formData.append("user_id", userId);

      const filename = imageUri.split("/").pop();
      const match = /\.(\w+)$/.exec(filename || "");
      const type = match ? `image/${match[1]}` : "image/jpeg";

      formData.append("profile_image", {
        uri: imageUri,
        type,
        name: filename || "profile_image.jpg",
      } as any);

      const response = await apiClient.post(
        "maintenance/upsert-item/upload_profile",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          transformRequest: (data) => {
            return data;
          },
        }
      );

      if (response.data.success || response.data.message) {
        Alert.alert("Success", "Profile image updated successfully");

        await fetchProfileImage();

        await fetchUserDetails();
      } else {
        throw new Error(
          response.data.message || "Failed to upload profile image"
        );
      }
    } catch (error: any) {
      let errorMessage = "Failed to upload profile image";

      if (error.response) {
        errorMessage = error.response.data?.message || errorMessage;
      } else if (error.request) {
        errorMessage =
          "Cannot connect to server. Please check your connection.";
      } else {
        errorMessage = error.message || errorMessage;
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setUploadingImage(false);
    }
  };

  const onRefresh = () => {
    fetchUserDetails(true);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoadStart = () => {
    setImageLoading(true);
  };

  const handleImageLoadEnd = () => {
    setImageLoading(false);
  };

  const getGenderDisplayText = (genderValue: string | number) => {
    if (!genderValue && genderValue !== 0) return "N/A";

    const genderId =
      typeof genderValue === "string" ? parseInt(genderValue) : genderValue;

    if (isNaN(genderId)) {
      const gender = genderOptions.find(
        (g) => g.gender.toLowerCase() === String(genderValue).toLowerCase()
      );
      return gender ? gender.gender : "N/A";
    }

    const gender = genderOptions.find((g) => g.gender_id === genderId);
    return gender ? gender.gender : "N/A";
  };

  const handleGenderSelect = (gender: GenderOption) => {
    setEditFormData({ ...editFormData, gender: gender.gender_id.toString() });
    setGenderDropdownVisible(false);
  };

  const handleViewProfileImage = () => {
    setImageViewerVisible(true);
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
          <ArrowLeft size={moderateScale(24)} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Account settings</Text>
        </View>
        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Ionicons name="ellipsis-vertical" size={24} color="#000000" />
        </TouchableOpacity>
      </View>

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
            {uploadingImage ? (
              <View style={styles.imageLoader}>
                <ActivityIndicator size="small" color="#000" />
                <Text style={styles.loadingImageText}>Uploading...</Text>
              </View>
            ) : (
              <>
                {profileImage && !imageError ? (
                  <TouchableOpacity onPress={handleViewProfileImage}>
                    <Image
                      source={{ uri: profileImage }}
                      style={styles.avatarImage}
                      onError={handleImageError}
                      onLoadStart={handleImageLoadStart}
                      onLoadEnd={handleImageLoadEnd}
                      onLoad={() => {
                        setImageLoading(false);
                        setImageError(false);
                      }}
                    />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={handleViewProfileImage}>
                    <View style={styles.fallbackAvatar}>
                      <Text style={styles.avatarInitial}>
                        {userData.fullName ? userData.fullName.charAt(0).toUpperCase() : 'U'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              </>
            )}
            <TouchableOpacity
              style={[
                styles.editBadge,
                uploadingImage && styles.editBadgeDisabled,
              ]}
              onPress={uploadingImage ? undefined : handleUpdateProfileImage}
              disabled={uploadingImage}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              {uploadingImage ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="pencil" size={16} color="#fff" />
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.fullName}>{userData.fullName}</Text>
          <Text style={styles.employeeId}>EmpID: {userData.employeeId}</Text>
        </View>

        <View style={styles.card}>
          <TouchableOpacity
            style={styles.expandableRow}
            onPress={() => toggleSection("department")}
            disabled={!hasMultipleItems(userData.department)}
          >
            <View style={styles.rowContent}>
              <Text style={styles.cardLabel}>Department:</Text>
              <Text style={styles.cardValue}>
                {getDisplayText(
                  userData.department,
                  expandedSections.department
                )}
              </Text>
            </View>
            {hasMultipleItems(userData.department) &&
              (expandedSections.department ? (
                <ChevronUp size={20} color="#666" />
              ) : (
                <ChevronDown size={20} color="#666" />
              ))}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.expandableRow}
            onPress={() => toggleSection("plant")}
            disabled={!hasMultipleItems(userData.plant)}
          >
            <View style={styles.rowContent}>
              <Text style={styles.cardLabel}>Plant:</Text>
              <Text style={styles.cardValue}>
                {getDisplayText(userData.plant, expandedSections.plant)}
              </Text>
            </View>
            {hasMultipleItems(userData.plant) &&
              (expandedSections.plant ? (
                <ChevronUp size={20} color="#666" />
              ) : (
                <ChevronDown size={20} color="#666" />
              ))}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.expandableRow}
            onPress={() => toggleSection("area")}
            disabled={!hasMultipleItems(userData.area)}
          >
            <View style={styles.rowContent}>
              <Text style={styles.cardLabel}>Area:</Text>
              <Text style={styles.cardValue}>
                {getDisplayText(userData.area, expandedSections.area)}
              </Text>
            </View>
            {hasMultipleItems(userData.area) &&
              (expandedSections.area ? (
                <ChevronUp size={20} color="#666" />
              ) : (
                <ChevronDown size={20} color="#666" />
              ))}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.expandableRow}
            onPress={() => toggleSection("line")}
            disabled={!hasMultipleItems(userData.line)}
          >
            <View style={styles.rowContent}>
              <Text style={styles.cardLabel}>Line:</Text>
              <Text style={styles.cardValue}>
                {getDisplayText(userData.line, expandedSections.line)}
              </Text>
            </View>
            {hasMultipleItems(userData.line) &&
              (expandedSections.line ? (
                <ChevronUp size={20} color="#666" />
              ) : (
                <ChevronDown size={20} color="#666" />
              ))}
          </TouchableOpacity>
        </View>

        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Personal Details</Text>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>DATE OF BIRTH</Text>
            <Text style={styles.detailValue}>
              {formatDateForDisplay(userData.dob) || "N/A"}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>GENDER</Text>
            <Text style={styles.detailValue}>
              {getGenderDisplayText(userData.gender) || "N/A"}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>DESIGNATION</Text>
            <Text style={styles.detailValue}>
              {userData.designation || "N/A"}
            </Text>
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

      {/* Image Viewer Modal */}
      <Modal
        visible={imageViewerVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageViewerVisible(false)}
      >
        <View style={styles.imageViewerContainer}>
          <TouchableOpacity 
            style={styles.imageViewerCloseButton}
            onPress={() => setImageViewerVisible(false)}
          >
            <X size={24} color="#fff" />
          </TouchableOpacity>
          
          {profileImage && !imageError ? (
            <Image
              source={{ uri: profileImage }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.fullScreenFallback}>
              <Text style={styles.fullScreenFallbackText}>
                {userData.fullName ? userData.fullName.charAt(0).toUpperCase() : 'U'}
              </Text>
            </View>
          )}
          
          <View style={styles.imageViewerActions}>
            <TouchableOpacity 
              style={styles.imageActionButton}
              onPress={handleUpdateProfileImage}
            >
              <Ionicons name="camera" size={20} color="#fff" />
              <Text style={styles.imageActionText}>Change Photo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
            {/* Profile Image Section in Edit Modal */}
            <View style={styles.editProfileImageSection}>
              <Text style={styles.inputLabel}>Profile Picture</Text>
              <View style={styles.editProfileImageContainer}>
                {profileImage && !imageError ? (
                  <TouchableOpacity 
                    style={styles.editProfileImageWrapper}
                    onPress={handleViewProfileImage}
                  >
                    <Image
                      source={{ uri: profileImage }}
                      style={styles.editProfileImage}
                    />
                    <View style={styles.viewProfileOverlay}>
                      <Ionicons name="eye" size={20} color="#fff" />
                      <Text style={styles.viewProfileText}>View</Text>
                    </View>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity 
                    style={styles.editProfileFallback}
                    onPress={handleViewProfileImage}
                  >
                    <View style={styles.editFallbackAvatar}>
                      <Text style={styles.editAvatarInitial}>
                        {userData.fullName ? userData.fullName.charAt(0).toUpperCase() : 'U'}
                      </Text>
                    </View>
                    <View style={styles.viewProfileOverlay}>
                      <Ionicons name="eye" size={20} color="#fff" />
                      <Text style={styles.viewProfileText}>View</Text>
                    </View>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.editImageButton}
                  onPress={handleUpdateProfileImage}
                >
                  <Ionicons name="camera" size={20} color="#4F46E5" />
                  <Text style={styles.editImageButtonText}>
                    {uploadingImage ? "Uploading..." : "Change Photo"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Username</Text>
              <TextInput
                style={styles.input}
                value={editFormData.username}
                placeholder="Enter username"
                onChangeText={(text) =>
                  setEditFormData({ ...editFormData, username: text })
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email *</Text>
              <TextInput
                style={styles.input}
                value={editFormData.email}
                placeholder="Enter email"
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={(text) =>
                  setEditFormData({ ...editFormData, email: text })
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contact *</Text>
              <TextInput
                style={styles.input}
                value={editFormData.contact}
                placeholder="Enter contact number"
                keyboardType="phone-pad"
                onChangeText={(text) =>
                  setEditFormData({ ...editFormData, contact: text })
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date of Birth</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={[
                  styles.dateInputText,
                  !editFormData.dob && styles.placeholderText
                ]}>
                  {editFormData.dob ? formatDateForDisplay(editFormData.dob) : 'Select Date (DD-MM-YYYY)'}
                </Text>
                <Calendar size={20} color="#666" />
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={getDatePickerValue()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                />
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Gender</Text>
              <TouchableOpacity
                style={styles.dropdownButton}
                onPress={() => setGenderDropdownVisible(!genderDropdownVisible)}
              >
                <Text
                  style={[
                    styles.dropdownButtonText,
                    !editFormData.gender && styles.dropdownPlaceholder,
                  ]}
                >
                  {editFormData.gender
                    ? getGenderDisplayText(editFormData.gender)
                    : "Select Gender"}
                </Text>
                <ChevronDown size={20} color="#666" />
              </TouchableOpacity>

              {genderDropdownVisible && (
                <View style={styles.dropdownContainer}>
                  {loadingGenders ? (
                    <View style={styles.dropdownLoading}>
                      <ActivityIndicator size="small" color="#000" />
                      <Text style={styles.dropdownLoadingText}>
                        Loading genders...
                      </Text>
                    </View>
                  ) : (
                    genderOptions.map((gender) => (
                      <TouchableOpacity
                        key={gender.gender_id}
                        style={[
                          styles.dropdownItem,
                          editFormData.gender === gender.gender_id.toString() &&
                          styles.dropdownItemSelected,
                        ]}
                        onPress={() => handleGenderSelect(gender)}
                      >
                        <Text style={styles.dropdownItemText}>
                          {gender.gender}
                        </Text>
                        {editFormData.gender ===
                          gender.gender_id.toString() && (
                            <Ionicons
                              name="checkmark"
                              size={16}
                              color="#4A90E2"
                            />
                          )}
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Address</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={editFormData.address}
                placeholder="Enter address"
                multiline={true}
                numberOfLines={3}
                onChangeText={(text) =>
                  setEditFormData({ ...editFormData, address: text })
                }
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
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter current password"
                  secureTextEntry={!showCurrentPassword}
                  value={passwordFormData.currentPassword}
                  onChangeText={(text) =>
                    setPasswordFormData({
                      ...passwordFormData,
                      currentPassword: text,
                    })
                  }
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>New Password</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter new password"
                  secureTextEntry={!showNewPassword}
                  value={passwordFormData.newPassword}
                  onChangeText={(text) =>
                    setPasswordFormData({
                      ...passwordFormData,
                      newPassword: text,
                    })
                  }
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirm New Password</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirm new password"
                  secureTextEntry={!showConfirmPassword}
                  value={passwordFormData.confirmPassword}
                  onChangeText={(text) =>
                    setPasswordFormData({
                      ...passwordFormData,
                      confirmPassword: text,
                    })
                  }
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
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
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    paddingTop: 50,
  },
  content: {
    flex: 1,
  },
  profileSection: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 30,
    marginBottom: 20,
  },
  avatarWrap: {
    width: 144,
    height: 144,
    alignSelf: "center",
    position: "relative",
    marginBottom: 16,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 72,
    overflow: "hidden",
    backgroundColor: "#E5E5E5",
  },
  fallbackAvatar: {
    width: "100%",
    height: "100%",
    borderRadius: 72,
    backgroundColor: "#6c63ff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  avatarInitial: {
    color: "#FFFFFF",
    fontSize: 48,
    fontWeight: "bold",
  },
  imageLoader: {
    width: "100%",
    height: "100%",
    borderRadius: 72,
    backgroundColor: "#E5E5E5",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingImageText: {
    marginTop: 8,
    fontSize: 12,
    color: "#666",
  },
  editBadge: {
    position: "absolute",
    right: 4,
    bottom: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
    zIndex: 2,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  editBadgeDisabled: {
    backgroundColor: "#999",
  },
  fullName: {
    fontSize: 22,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  employeeId: {
    fontSize: 14,
    color: "#999",
    marginBottom: 8,
  },
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  expandableRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  rowContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
    width: 100,
    marginRight: 12,
  },
  cardValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
    flex: 1,
    textAlign: "left",
  },
  detailSection: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 20,
  },
  detailItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  detailLabel: {
    fontSize: 12,
    color: "#999",
    fontWeight: "500",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: "#333",
  },
  imageViewerContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  imageViewerCloseButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 1000,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenImage: {
    width: "90%",
    height: "70%",
  },
  fullScreenFallback: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#6c63ff",
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenFallbackText: {
    color: "#FFFFFF",
    fontSize: 64,
    fontWeight: "bold",
  },
  imageViewerActions: {
    position: "absolute",
    bottom: 50,
    flexDirection: "row",
    justifyContent: "center",
  },
  imageActionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginHorizontal: 10,
  },
  imageActionText: {
    color: "#FFFFFF",
    marginLeft: 8,
    fontSize: 16,
    fontWeight: "500",
  },
  editProfileImageSection: {
    marginBottom: 20,
  },
  editProfileImageContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  editProfileImageWrapper: {
    position: "relative",
    marginRight: 16,
  },
  editProfileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#E5E5E5",
  },
  editProfileFallback: {
    position: "relative",
    marginRight: 16,
  },
  editFallbackAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#6c63ff",
    justifyContent: "center",
    alignItems: "center",
  },
  editAvatarInitial: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
  },
  viewProfileOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  viewProfileText: {
    color: "#FFFFFF",
    fontSize: 12,
    marginTop: 4,
    fontWeight: "500",
  },
  editImageButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  editImageButtonText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#4F46E5",
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    paddingTop: 60,
    paddingRight: 15,
  },
  menuContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    width: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuText: {
    marginLeft: 12,
    fontSize: 14,
    color: "#333",
  },
  logoutItem: {
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  logoutText: {
    color: "#FF4444",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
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
    color: "#666",
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333",
    backgroundColor: "#FFFFFF",
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  dateInputText: {
    fontSize: 14,
    color: '#333',
  },
  placeholderText: {
    color: '#999',
  },
  passwordInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333",
  },
  eyeIcon: {
    padding: 12,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  forgotPasswordText: {
    fontSize: 12,
    color: "#4A90E2",
    marginTop: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  backButton: {
    padding: 4,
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
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  saveButton: {
    backgroundColor: "#4F46E5",
  },
  cancelButtonText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  saveButtonText: {
    fontSize: 16,
    color: "#ffffffff",
    fontWeight: "600",
  },
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
  },
  dropdownButtonText: {
    fontSize: 14,
    color: "#333",
  },
  dropdownPlaceholder: {
    color: "#999",
  },
  dropdownContainer: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 200,
    zIndex: 1000,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  dropdownLoading: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  dropdownLoadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#666",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  dropdownItemSelected: {
    backgroundColor: "#F8F9FA",
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#333",
  },
});