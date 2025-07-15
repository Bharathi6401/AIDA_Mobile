import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import apiClient from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

export default function OtpVerificationScreen() {
  const { email } = useLocalSearchParams();
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 4) {
      Alert.alert("Error", "Please enter a valid OTP.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiClient.post(
        "maintenance/upsert-item/verifyotp",
        {
          email,
          otp,
        }
      );

      Alert.alert(
        "Success",
        "OTP verified successfully!",
        [
          {
            text: "OK",
            onPress: () => {
              // Navigate to reset password screen
              router.push({
                pathname: "/resetPassword",
                params: { email: email, verifiedOtp: otp },
              });
            },
          }
        ]
      );
    } catch (error) {
      console.error("OTP verification failed:", error);
      Alert.alert("Error", "Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }

    if (!email) {
      Alert.alert("Missing Email", "Email is not passed to OTP screen.");
      return;
    }

    if (!otp || otp.length < 4) {
      Alert.alert("Invalid OTP", "Please enter a valid OTP.");
      return;
    }
  };

  // const handleResendOtp = async () => {
  //   setIsLoading(true);

  //   try {
  //     const response = await apiClient.post(
  //       "maintenance/upsert-item/getotp",
  //       {
  //         email,
  //       },

  //     );
  //     console.log("Email param from route:", email);
  //     console.log("Sending OTP verification with", { email, otp });
  //     Alert.alert("Success", "OTP resent successfully!");
  //   } catch (error) {
  //     console.error("Failed to resend OTP:", error);
  //     Alert.alert("Error", "Failed to resend OTP. Please try again.");
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handleBackToForgotPassword = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>OTP Verification</Text>
      <Text style={styles.subtitle}>Enter the OTP sent to {email}</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter OTP"
        value={otp}
        onChangeText={setOtp}
        keyboardType="numeric"
        maxLength={6}
        editable={!isLoading}
      />

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleVerifyOtp}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? "Verifying..." : "Verify OTP"}
        </Text>
      </TouchableOpacity>

      {/* <TouchableOpacity
        style={styles.linkButton}
        onPress={handleResendOtp}
        disabled={isLoading}
      >
        <Text style={styles.linkText}>Resend OTP</Text>
      </TouchableOpacity> */}

      <TouchableOpacity
        style={styles.linkButton}
        onPress={handleBackToForgotPassword}
      >
        <Text style={styles.linkText}>Back to Forgot Password</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
    color: "#333",
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 24,
    color: "#666",
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    backgroundColor: "#fff",
    fontSize: 18,
    textAlign: "center",
    letterSpacing: 2,
  },
  button: {
    backgroundColor: "#6c47ff",
    padding: 14,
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
  linkButton: {
    alignItems: "center",
    padding: 10,
    marginVertical: 5,
  },
  linkText: {
    color: "#6c47ff",
    fontWeight: "600",
    fontSize: 16,
  },
});
