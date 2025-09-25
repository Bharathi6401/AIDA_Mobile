import React, { useState } from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ArrowLeft } from "lucide-react-native";
import { router } from "expo-router";
import { IconButton, Menu, PaperProvider } from "react-native-paper";
import { scale, verticalScale, moderateScale } from "@/utils/responsive";
import { SafeAreaProvider, useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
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

const AccountScreen: React.FC = () => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const { userData: authUserData } = useAuthStore();
  const [userData, setUserData] = useState<UserData>({
    fullName: authUserData?.username || '',
    username: authUserData?.username || '',
    employeeId: authUserData?.employee_id || '',
    department: authUserData?.department || '',
    plant: authUserData?.plant_names || '',
    area: authUserData?.area || '',
    line: authUserData?.line_names || '',
    dob: authUserData?.dob || '',
    gender: authUserData?.gender || '',
    designation: authUserData?.designation || '',
    address: authUserData?.address || '',
    email: authUserData?.email || '',
    contact: authUserData?.contact || '',
  });

  const [editData, setEditData] = useState<UserData>(userData);
  
  // Update editData whenever userData changes (when auth data loads)
  React.useEffect(() => {
    if (authUserData) {
      const updatedUserData = {
        fullName: authUserData.username || '',
        username: authUserData.username || '',
        employeeId: authUserData.employee_id || '',
        department: authUserData.department || '',
        plant: authUserData.plant_names || '',
        area: authUserData.area || '',
        line: authUserData.line_names || '',
        dob: authUserData.dob || '',
        gender: authUserData.gender || '',
        designation: authUserData.designation || '',
        address: authUserData.address || '',
        email: authUserData.email || '',
        contact: authUserData.contact || '',
      };
      setUserData(updatedUserData);
      setEditData(updatedUserData);
    }
  }, [authUserData]);
  
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleEditSave = () => {
    setUserData(editData);
    setEditModalVisible(false);
    Alert.alert('Success', 'Profile updated successfully');
  };

  const handlePasswordSave = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Alert.alert('Error', 'New password and confirm password do not match');
      return;
    }
    // Add password change logic here
    Alert.alert('Success', 'Password changed successfully');
    setPasswordModalVisible(false);
    setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => {
          // Navigate to login screen
          // console.log('Navigate to login screen');
        }},
      ]
    );
  };

  const handleForgotPassword = () => {
    Alert.alert('Forgot Password', 'Password reset link sent to your email');
  };

  const MenuModal = () => (
    <Modal
      visible={menuVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setMenuVisible(false)}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        onPress={() => setMenuVisible(false)}
      >
        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setMenuVisible(false);
              setEditModalVisible(true);
            }}
          >
            <Ionicons name="create-outline" size={20} color="#333" />
            <Text style={styles.menuText}>Edit Details</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setMenuVisible(false);
              setPasswordModalVisible(true);
            }}
          >
            <Ionicons name="lock-closed-outline" size={20} color="#333" />
            <Text style={styles.menuText}>Change Password</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.menuItem, styles.logoutItem]}
            onPress={() => {
              setMenuVisible(false);
              handleLogout();
            }}
          >
            <Ionicons name="log-out-outline" size={20} color="#FF4444" />
            <Text style={[styles.menuText, styles.logoutText]}>Logout</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const EditModal = () => (
    <Modal
      visible={editModalVisible}
      animationType="slide"
      onRequestClose={() => setEditModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setEditModalVisible(false)}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Edit Details</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.editForm}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={editData.fullName}
              onChangeText={(text) => setEditData({...editData, fullName: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              style={styles.input}
              value={editData.username}
              onChangeText={(text) => setEditData({...editData, username: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Department</Text>
            <TextInput
              style={styles.input}
              value={editData.department}
              onChangeText={(text) => setEditData({...editData, department: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Plant</Text>
            <TextInput
              style={styles.input}
              value={editData.plant}
              onChangeText={(text) => setEditData({...editData, plant: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Area</Text>
            <TextInput
              style={styles.input}
              value={editData.area}
              onChangeText={(text) => setEditData({...editData, area: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Line</Text>
            <TextInput
              style={styles.input}
              value={editData.line}
              onChangeText={(text) => setEditData({...editData, line: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Date of Birth</Text>
            <TextInput
              style={styles.input}
              value={editData.dob}
              onChangeText={(text) => setEditData({...editData, dob: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Gender</Text>
            <TextInput
              style={styles.input}
              value={editData.gender}
              onChangeText={(text) => setEditData({...editData, gender: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Designation</Text>
            <TextInput
              style={styles.input}
              value={editData.designation}
              onChangeText={(text) => setEditData({...editData, designation: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Address</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={editData.address}
              onChangeText={(text) => setEditData({...editData, address: text})}
              multiline
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              value={editData.email}
              onChangeText={(text) => setEditData({...editData, email: text})}
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Contact</Text>
            <TextInput
              style={styles.input}
              value={editData.contact}
              onChangeText={(text) => setEditData({...editData, contact: text})}
              keyboardType="phone-pad"
            />
          </View>
        </ScrollView>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => {
              setEditData(userData);
              setEditModalVisible(false);
            }}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleEditSave}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const PasswordModal = () => (
    <Modal
      visible={passwordModalVisible}
      animationType="slide"
      onRequestClose={() => setPasswordModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Change Password</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.passwordForm}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Old Password</Text>
            <TextInput
              style={styles.input}
              value={passwordData.oldPassword}
              onChangeText={(text) => setPasswordData({...passwordData, oldPassword: text})}
              secureTextEntry
            />
            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>New Password</Text>
            <TextInput
              style={styles.input}
              value={passwordData.newPassword}
              onChangeText={(text) => setPasswordData({...passwordData, newPassword: text})}
              secureTextEntry
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Confirm Password</Text>
            <TextInput
              style={styles.input}
              value={passwordData.confirmPassword}
              onChangeText={(text) => setPasswordData({...passwordData, confirmPassword: text})}
              secureTextEntry
            />
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => {
              setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
              setPasswordModalVisible(false);
            }}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handlePasswordSave}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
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

      <ScrollView style={styles.content}>
        {/* Profile Section */}
  <View style={styles.profileSection}>
  <View style={styles.avatarWrap}>
    <Image
      source={{ uri: 'https://via.placeholder.com/160' }}
      style={styles.avatarImage}
    />
    {/* Edit pen badge */}
    <TouchableOpacity
      style={styles.editBadge}
      onPress={() => console.log('Change profile photo')}
      hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
    >
      <Ionicons name="pencil" size={16} color="#fff" />
    </TouchableOpacity>
  </View>

  <Text style={styles.fullName}>{userData.fullName}</Text>
  <Text style={styles.username}>@{userData.username}</Text>
  <Text style={styles.employeeId}>EID: {userData.employeeId}</Text>
</View>

        {/* Department Card */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Department:</Text>
            <Text style={styles.cardValue}>{userData.department}</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Plant:</Text>
            <Text style={styles.cardValue}>{userData.plant}</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Area:</Text>
            <Text style={styles.cardValue}>{userData.area}</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Line:</Text>
            <Text style={styles.cardValue}>{userData.line}</Text>
          </View>
        </View>

        {/* Personal Details */}
        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Personal Details</Text>
          
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>DATE OF BIRTH</Text>
            <Text style={styles.detailValue}>{userData.dob}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>GENDER</Text>
            <Text style={styles.detailValue}>{userData.gender}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>DESIGNATION</Text>
            <Text style={styles.detailValue}>{userData.designation}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>ADDRESS</Text>
            <Text style={styles.detailValue}>{userData.address}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>EMAIL</Text>
            <Text style={styles.detailValue}>{userData.email}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>CONTACT</Text>
            <Text style={styles.detailValue}>{userData.contact}</Text>
          </View>
        </View>
      </ScrollView>

      <MenuModal />
      <EditModal />
      <PasswordModal />
    </View>
  );
};

const styles = StyleSheet.create({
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
// Styles
avatarWrap: {
  width: 144,           // avatar size
  height: 144,
  alignSelf: 'center',
  position: 'relative', // for the absolutely positioned badge
},

// Keep the round mask on the Image itself, not the parent
avatarImage: {
  width: '100%',
  height: '100%',
  borderRadius: 72,
  overflow: 'hidden',   // OK on Image; it won’t clip the badge sibling
  backgroundColor: '#E5E5E5',
},

editBadge: {
  position: 'absolute',
  right: 4,
  bottom: 4,            // adjust to sit on the rim
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: '#4F46E5',
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 2,
  borderColor: '#fff',
  zIndex: 2,            // iOS and general stacking
  elevation: 4,         // Android stacking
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
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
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
  },
  detailSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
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
  // backgroundColor: 'rgba(0, 0, 0, 0.3)',
  justifyContent: 'flex-start', // Changed from 'flex-end'
  alignItems: 'flex-end',
  paddingTop: 25, // Adjust this value to position below header
  paddingRight: 15,
},

menuContainer: {
  backgroundColor: '#FFFFFF',
  borderRadius: 8,
  minWidth: 180,
  marginTop: 10, // Add margin to create space below the kebab button
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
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
  backButton: { padding: scale(4) },
  headerCenter: { flex: 1, marginLeft: scale(8) },
  headerTitle: {
    fontSize: moderateScale(20),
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