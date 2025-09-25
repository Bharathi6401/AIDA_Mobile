import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  useColorScheme,
  ImageBackground,
  TouchableOpacity,
} from "react-native";
import { useAuthStore } from "@/store/useAuthStore";
import { Redirect } from "expo-router";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function LoginScreen() {
  const { login, isLoading, token } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const theme = useColorScheme();

  if (token) {
    return <Redirect href="/home" />;
  }

  const handleLogin = async () => {
    // console.log("Login button clicked with:", { email, password });
    try {
      await login(email, password);
    } catch (err: any) {
      setError("Login failed. Check credentials.");
    }
  };

  const isDark = theme === "dark";
  const themedStyles = styles(isDark);

  return (
    <>
      <ImageBackground
        source={require('../assets/images/test_img.png')}
        style={themedStyles.background}
        resizeMode="cover"
      >
        <View style={themedStyles.overlay}>
          <BlurView
            intensity={70}
            tint={isDark ? "dark" : "light"}
            style={themedStyles.container}
          >
            <Text
              style={[
                //   themedStyles.title,
                { color: "#000", textAlign: "center", fontWeight: "900" },
              ]}
            >
              Login
            </Text>
            <Text>Email</Text>
            <TextInput
              style={themedStyles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              placeholder="Enter your email"
              placeholderTextColor={isDark ? "#aaa" : "#666"}
            />
            <Text>Password</Text>
            <View style={themedStyles.passwordContainer}>
              <TextInput
                style={themedStyles.passwordInput}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="Enter your password"
                placeholderTextColor={isDark ? "#aaa" : "#666"}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={24}
                  color={isDark ? "#aaa" : "#333"}
                />
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => router.push("/Forgotpassword")}>
              <Text style={themedStyles.forgotPasswordText}>
                Forgot Password?
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={themedStyles.button} onPress={handleLogin}>
              <Text style={themedStyles.buttonText}>
                {isLoading ? "Logging in..." : "Login"}
              </Text>
            </TouchableOpacity>

            {error && <Text style={themedStyles.error}>{error}</Text>}
          </BlurView>
        </View>
      </ImageBackground>
    </>
  );
}

const styles = (isDark: boolean) =>
  StyleSheet.create({
    background: {
      flex: 1,
      justifyContent: "center",
    },
    overlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 16,
    },
    container: {
      width: "100%",
      maxWidth: 350,
      padding: 24,
      borderRadius: 16,
      overflow: "hidden",
      backgroundColor: "rgba(255, 255, 255, 0.56)",
      borderColor: "rgb(255, 255, 255)",
      borderWidth: 1,
    },
    passwordContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#ccc",
      backgroundColor: "rgb(255, 255, 255)",
      paddingHorizontal: 14,
      borderRadius: 8,
      marginBottom: 16,
    },
    passwordInput: {
      flex: 1,
      paddingVertical: 12,
      color: "black",
    },
    forgotPasswordText: {
      color: "black",
      textAlign: "right",
      marginBottom: 16,
      fontWeight: "700",
    },
    input: {
      borderWidth: 1,
      borderColor: "#ccc",
      backgroundColor: "rgb(255, 255, 255)",
      color: "black",
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 16,
      borderRadius: 8,
    },
    button: {
      backgroundColor: "#6c47ff",
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: "center",
      marginTop: 8,
    },
    buttonText: {
      color: "#fff",
      fontWeight: "bold",
      fontSize: 16,
    },
    error: {
      color: "red",
      marginTop: 12,
      textAlign: "center",
    },
  });
