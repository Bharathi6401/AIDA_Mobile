import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ImageBackground,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import apiClient from "@/lib/apiClient";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { Stack } from "expo-router";
import ToastMessage from ".././src/components/toastmessage";



export default function ResetPasswordScreen() {
  const { email, verifiedOtp } = useLocalSearchParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [toast, setToast] = useState({
      visible: false,
      type: "success" as "success" | "error",
      message: "",
    });
  
    const showToast = (type: "success" | "error", message: string) => {
      setToast({ visible: true, type, message });
    };
  const router = useRouter();

  const validatePassword = (password: string): string | null => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasNonalphas = /\W/.test(password);

    if (password.length < minLength) {
      return "Password must be at least 8 characters long";
    }
    if (!hasUpperCase) {
      return "Password must contain at least one uppercase letter";
    }
    if (!hasLowerCase) {
      return "Password must contain at least one lowercase letter";
    }
    if (!hasNumbers) {
      return "Password must contain at least one number";
    }
    if (!hasNonalphas) {
      return "Password must contain at least one special character";
    }
    return null;
  };

  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert("Error", "Email is missing. Please try again.");
      return;
    }

    if (!newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill in both password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    // Validate password strength
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      Alert.alert("Invalid Password", passwordError);
      return;
    }

    setIsLoading(true);

    try {
      // console.log("Resetting password for:", email);
      // console.log("Payload being sent:", {
      //   email,
      //   new_password: newPassword,
      //   otp: verifiedOtp,
      // });
      const response = await apiClient.post(
        "maintenance/upsert-item/updatepassword",
        {
          email,
          new_password: newPassword,
          otp: verifiedOtp,
        }
      );

      // console.log("Password reset response:", response.data);

      showToast("success","Password resetted successfully");


      setTimeout(() => {
        router.replace("/LoginScreen");
      }, 2000);
    } catch (error: any) {
        showToast("error", "Failed to reset password.");

      if (error.response) {
        Alert.alert("Error", error.response.data?.message || "Reset failed");
      } else {
        Alert.alert("Error", "Unexpected error occurred.");
      }
      Alert.alert(
        "Error",
        "Failed to reset password. Please try again or contact support."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    router.replace("/LoginScreen");
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
    <ImageBackground
      source={require("../assets/images/test2_img.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      {/* <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      > */}
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.overlay}>
            <BlurView intensity={70} tint="light" style={styles.card}>
              <Text style={styles.title}>Reset Password</Text>
              {/* <Text style={styles.subtitle}>
                New password for {email}
              </Text> */}

              <View style={styles.inputContainer}>
                <Text style={styles.label}>New Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showNewPassword}
                    placeholderTextColor="#666"
                    editable={!isLoading}
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowNewPassword(!showNewPassword)}
                  >
                    <Ionicons
                      name={showNewPassword ? "eye-off" : "eye"}
                      size={20}
                      color="#666"
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Confirm Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    placeholderTextColor="#666"
                    editable={!isLoading}
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    <Ionicons
                      name={showConfirmPassword ? "eye-off" : "eye"}
                      size={20}
                      color="#666"
                    />
                  </TouchableOpacity>
                </View>
              </View>
              {/* <View style={styles.requirementsContainer}>
                <Text style={styles.requirementsTitle}>
                  Password Requirements:
                </Text>
                <Text style={styles.requirementText}>
                  • At least 8 characters
                </Text>
                <Text style={styles.requirementText}>
                  • One uppercase letter
                </Text>
                <Text style={styles.requirementText}>
                  • One lowercase letter
                </Text>
                <Text style={styles.requirementText}>• One number</Text>
                <Text style={styles.requirementText}>
                  • One special character
                </Text>
              </View> */}
              <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={handleResetPassword}
                disabled={isLoading}
              >
                <Text style={styles.buttonText}>
                  {isLoading ? "Resetting..." : "Reset Password"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.link} onPress={handleBackToLogin}>
                <Text style={styles.linkText}>Back to Login</Text>
              </TouchableOpacity>
            </BlurView>
          </View>
        </ScrollView>
     
      <ToastMessage
      visible={toast.visible}
      type={toast.type}
      message={toast.message}
      onHide={() => setToast({ ...toast, visible: false })}
    />
    </ImageBackground>
    </>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: "center",
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    padding: 24,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.71)",
    borderColor: "rgba(255, 255, 255, 0)",
    borderWidth: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 8,
    color: "#000",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
    color: "#333",
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    color: "#333",
    fontWeight: "600",
    fontSize: 16,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 8,
    paddingHorizontal: 14,
  },
  passwordInput: {
    flex: 1,
    color: "black",
    paddingVertical: 12,
    fontSize: 16,
  },
  eyeIcon: {
    padding: 4,
  },
  requirementsContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 12,
    color: "#555",
    marginBottom: 2,
  },
  button: {
    backgroundColor: "#6c47ff",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  link: {
    alignItems: "center",
    marginTop: 8,
  },
  linkText: {
    color: "#6c47ff",
    fontWeight: "600",
    fontSize: 16,
  },
});
