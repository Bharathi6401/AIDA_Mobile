import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import apiClient from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { Stack } from "expo-router";


export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [navigateToOtp, setNavigateToOtp] = useState(false);
  const router = useRouter();
  

useEffect(() => {
  if (navigateToOtp && email) {
    router.push({
      pathname: "/otpVerification",
      params: { email },
    });
    setNavigateToOtp(false);
  }
}, [navigateToOtp, email]);

  const handleBackToLogin = () => {
    router.replace("/LoginScreen");
  };

  const { token } = useAuthStore();

  const handleGetOtp = async () => {
    if (!email || !email.includes("@")) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiClient.post("maintenance/upsert-item/getotp", {
        email,
      });

      console.warn("OTP sent:", response.data);

      Alert.alert("Success", "OTP sent successfully", [
        {
          text: "OK",
          onPress: () => {
            setNavigateToOtp(true); 
          },
        },
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
    
    <ImageBackground
      source={require("../assets/images/test2_img.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <BlurView intensity={70} tint="light" style={styles.card}>
          {/* <Text style={styles.title}>Forgot Password</Text> */}

          <Text style={styles.label}>Enter your Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            placeholderTextColor="#666"
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!isLoading}
          />

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleGetOtp}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? "Sending OTP..." : "Get OTP"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.link} onPress={handleBackToLogin}>
            <Text style={styles.linkText}>Back to Login</Text>
          </TouchableOpacity>
        </BlurView>
      </View>
    </ImageBackground>
    </>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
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
    maxWidth: 350,
    padding: 24,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.67)",
    borderColor: "rgba(255, 255, 255, 0.99)",
    borderWidth: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 20,
    color: "#000",
  },
  label: {
    marginBottom: 8,
    color: "#333",
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    color: "black",
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 20,
    borderRadius: 8,
  },
  button: {
    backgroundColor: "#6c47ff",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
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
  },
});
