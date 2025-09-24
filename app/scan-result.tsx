import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  Monitor,
  Video,
  MessageCircle,
  Package,
  QrCode,
  Zap,
  Settings,
  CircleCheck as CheckCircle,
} from "lucide-react-native";

import { scale, verticalScale, moderateScale } from "@/utils/responsive";

export default function ScanResultScreen() {
  const { machineId, taskId, assetMasterId, taskDescription } =
    useLocalSearchParams();
  const router = useRouter();

  const handleNavigation = (screen: string) => {
    const params = { machineId, taskId, assetMasterId };
    switch (screen) {
      case "guidance":
        router.push({ pathname: "/image-video-guidance", params });
        break;
      case "chatbot":
        router.push({
          pathname: "/chat",
          params: {
            ...params,
            scannedData: `Machine ID: ${machineId}${
              taskId ? `, Task ID: ${taskId}` : ""
            }`,
            taskName: taskDescription,
          },
        });

        break;
      case "inventory":
        router.push({ pathname: "/inventory-management", params });
        break;
      case "skip":
        router.push({
          pathname: "/final-review",
          params: { ...params, source: "direct" },
        });
        break;
    }
  };

  const mainOptions = [
    {
      id: "guidance",
      title: "Visual Guidance",
      description:
        "Access image and video tutorials for maintenance procedures",
      icon: Video,
      color: "#4F46E5",
    },
    {
      id: "chatbot",
      title: "AI Assistant",
      description: "Get instant help from our AI maintenance expert",
      icon: MessageCircle,
      color: "#059669",
    },
    {
      id: "inventory",
      title: "Parts & Inventory",
      description:
        "Check parts availability and manage inventory for this machine",
      icon: Package,
      color: "#DC2626",
    },
    {
      id: "skip",
      title: "Review and Complete",
      description:
        "Proceed directly to the final check if you know the details.",
      icon: CheckCircle,
      color: "#7C3AED",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#1E293B" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={scale(24)} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Maintenance Hub</Text>
          <Text style={styles.headerSubtitle}>Choose your assistance type</Text>
        </View>
      </View>

      {/* Main fixed content */}
      <View style={styles.content}>
        {/* Machine Info Section */}
        <View style={styles.machineSection}>
          <View style={styles.machineCard}>
            <View style={styles.successBadge}>
              <CheckCircle size={scale(16)} color="#10B981" />
              <Text style={styles.successText}>Scan Successful</Text>
            </View>
            <View style={styles.machineInfo}>
              <View style={styles.machineIcon}>
                <Monitor size={scale(20)} color="#4F46E5" />
              </View>
              <Text style={styles.machineLabel}>Machine Name</Text>
              <Text style={styles.machineId}>{machineId || "Unknown"}</Text>
              {taskId && <Text style={styles.taskId}>Task: {taskId}</Text>}
            </View>
          </View>
        </View>

        {/* Main Options */}
        <View style={styles.optionsSection}>
          <Text style={styles.sectionTitle}>Choose Service</Text>
          {mainOptions.map((option) => {
            const IconComponent = option.icon;
            return (
              <TouchableOpacity
                key={option.id}
                style={styles.optionCard}
                onPress={() => handleNavigation(option.id)}
                activeOpacity={0.9}
              >
                <View
                  style={[styles.optionIcon, { backgroundColor: option.color }]}
                >
                  <IconComponent size={scale(20)} color="#FFF" />
                </View>
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>
                    {option.description}
                  </Text>
                </View>
                <ArrowLeft
                  size={scale(16)}
                  color="#94A3B8"
                  style={{ transform: [{ rotate: "180deg" }] }}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push("/(tabs)/home")}
          >
            <Monitor size={scale(18)} color="#4F46E5" />
            <Text style={styles.quickActionText}>Go To Dashboard</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: verticalScale(30),
    paddingBottom: verticalScale(20),
    paddingHorizontal: scale(20),
    backgroundColor: "#fff",
    elevation: 8,
  },
  backButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  headerCenter: { flex: 1 },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: "800",
    color: "#000",
  },
  headerSubtitle: {
    fontSize: moderateScale(12),
    color: "rgba(0,0,0,0.8)",
    marginTop: verticalScale(2),
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(20),
  },
  machineSection: {
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(24),
  },
  machineCard: {
    backgroundColor: "#fff",
    borderRadius: scale(16),
    padding: scale(5),
    borderWidth: 1,
    borderColor: "#F1F5F9",
    elevation: 4,
  },
  successBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: scale(20),
    alignSelf: "flex-start",
    marginBottom: verticalScale(10),
  },
  successText: {
    fontSize: moderateScale(12),
    color: "#065F46",
    marginLeft: scale(6),
  },
  machineInfo: { alignItems: "center" },
  machineIcon: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(12),
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(12),
  },
  machineLabel: {
    fontSize: moderateScale(12),
    color: "#64748B",
    marginBottom: verticalScale(6),
  },
  machineId: {
    fontSize: moderateScale(20),
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: verticalScale(4),
  },
  taskId: { fontSize: moderateScale(14), fontWeight: "600", color: "#4F46E5" },
  optionsSection: { marginBottom: verticalScale(-2) },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: verticalScale(5),
  },
  optionCard: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: verticalScale(10),
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    elevation: 3,
  },
  optionIcon: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(12),
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(16),
  },
  optionContent: { flex: 1 },
  optionTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1E293B",
  },
  optionDescription: { fontSize: moderateScale(13), color: "#64748B" },
  quickActionsSection: { marginTop: verticalScale(10) },
  quickActionCard: {
    backgroundColor: "#fff",
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(20),
    borderRadius: scale(12),
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
  },
  quickActionText: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#1E293B",
    marginLeft: scale(8),
  },
});
