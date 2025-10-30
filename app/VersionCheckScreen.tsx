import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Button,
  Linking,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as Application from "expo-application";
import * as Updates from "expo-updates";
import apiClient from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import ToastMessage from "@/components/toastmessage";

export default function VersionCheckScreen() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [updateInfo, setUpdateInfo] = useState<any>(null);
  const [toast, setToast] = useState({
    visible: false,
    type: "success" as "success" | "error",
    message: "",
  });

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ visible: true, type, message });
  };


  // ✅ Backend Version Check (no auth header)
  const checkAppVersion = async (currentVersion: string) => {
    try {
      console.log("🔍 Sending version check request with version:", currentVersion);
      const response = await apiClient.post(
        "maintenance/upsert-item/app-version",
        { version: currentVersion }
      );
      console.log("✅ Version check response:", response.data);
      return response.data;
    } catch (error: any) {
      // console.error("❌ Version check error:", error.response?.data || error.message);
      showToast("error", "❌ Version check error. Please check your connection or try again later.");

      return null;
    }
  };

  // ✅ Expo OTA Update Checker
  const checkAndApplyOTAUpdate = async () => {
    try {
      console.log("📡 Checking for Expo OTA updates...");
      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        console.log("📦 OTA update found! Downloading...");
        await Updates.fetchUpdateAsync();

        Alert.alert(
          "Update Available",
          "A new version has been downloaded. Restarting app to apply changes.",
          [
            {
              text: "Restart Now",
              onPress: async () => {
                await Updates.reloadAsync();
              },
            },
          ]
        );
      } else {
        console.log("✅ No OTA updates available.");
      }
    } catch (err) {
      console.log("⚠️ OTA update check failed:", err);
    }
  };

  // ✅ Main version check logic
  useEffect(() => {
    const checkVersion = async () => {
      const currentVersion = Application.nativeAppVersion || "2.0.0";
      console.log("📱 Current app version:", currentVersion);

      const data = await checkAppVersion(currentVersion);

      if (!data) {
        console.log("⚠️ No response data from version API. Proceeding...");
        setLoading(false);
        // 🔄 Check OTA update before redirecting
        await checkAndApplyOTAUpdate();
        if (token) router.replace("/(tabs)/home");
        else router.replace("/LoginScreen");
        return;
      }

      console.log("🧩 Received version data:", data);
      const versionInfo = data.data || data;
      setUpdateInfo(versionInfo);
      // setUpdateInfo(data);
      setLoading(false);

      if (versionInfo.update && versionInfo.forceUpdate) {
        console.log("🚨 Force update required:", data);
        return; // Stay here to show "Update Now" button
      } else {
        console.log("✅ Latest backend version. Checking OTA updates...");
        await checkAndApplyOTAUpdate();
        if (token) router.replace("/(tabs)/home");
        else router.replace("/LoginScreen");
      }
    };

    checkVersion();
  }, [token]);

  // 🌀 Loading UI
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text>Checking app version...</Text>
      </View>
    );
  }

  // 🚨 Force update (from backend)
  if (updateInfo?.update && updateInfo.forceUpdate) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>{updateInfo.message}</Text>
        <Button
          title="Update Now"
          onPress={() => Linking.openURL(updateInfo.apkUrl)}
        />
      </View>
    );
  }

  // ✅ Latest version or optional update
  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        {updateInfo?.message || "You are on the latest version."}
      </Text>
      <Button
        title="Continue"
        onPress={() =>
          token ? router.replace("/(tabs)/home") : router.replace("/LoginScreen")
        }
      />
            <ToastMessage
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  message: { fontSize: 16, textAlign: "center", marginBottom: 20 },
});
