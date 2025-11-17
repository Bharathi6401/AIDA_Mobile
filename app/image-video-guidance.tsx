import React, { useEffect, useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, ClipboardList } from "lucide-react-native";
import { IconButton, Menu } from "react-native-paper";
import apiClient from "@/lib/apiClient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scale, verticalScale, moderateScale } from ".././src/utils/responsive";
import ToastMessage from "@/components/toastmessage";

interface MachineFile {
  id: number;
  fault_name: string;
  description: string;
  files: any[];
  is_completed: boolean;
}

export default function MachineFilesScreen() {
  const [machineData, setMachineData] = useState<MachineFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  const router = useRouter();
  const params = useLocalSearchParams();
  const [toast, setToast] = useState({
      visible: false,
      type: "success" as "success" | "error",
      message: "",
    });
  
    const showToast = (type: "success" | "error", message: string) => {
      setToast({ visible: true, type, message });
    };
  

  const fetchMachineFiles = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      
      const res = await apiClient.post("/maintenance/fetch-item/getfiles", {
        id: params.assetMasterId,
      });
       
      let result = [];

      if (Array.isArray(res.data)) {
        result = res.data;
      } else if (Array.isArray(res.data.data)) {
        result = res.data.data;
      }

setMachineData(result);

    } catch (error) {
      showToast("error","Failed to load faults.Please check your connection or try again later.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMachineFiles();
  }, [params.assetMasterId]);
  

  useFocusEffect(
    useCallback(() => {
      fetchMachineFiles();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchMachineFiles(true);
  }, []);

  const filteredData = machineData.filter((item) => {
    if (filter === "all") return true;
    if (filter === "completed") return item.is_completed;
    if (filter === "pending") return !item.is_completed;
    return true;
  });

  const FileItem = ({ item, index }: { item: MachineFile; index: number }) => {
    return (
      <TouchableOpacity
        style={styles.taskItem}
        onPress={() => {
          router.push({
            pathname: "/image_view",
            params: {
              files: JSON.stringify(item.files),
              FaultName: item.fault_name,
              stepNumber: index + 1,
              referenceId: item.id.toString(),
            },
          });
        }}
        activeOpacity={0.8}
      >
        <View style={styles.taskHeader}>
          <Text style={styles.machineName} numberOfLines={1} ellipsizeMode="tail">
            Step {index + 1} : {item.fault_name}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { 
                backgroundColor: item.is_completed ? "#32CD32" : "#1E90FF",
                paddingHorizontal: scale(12),
                paddingVertical: verticalScale(4),
              }
            ]}
          >
            <Text style={styles.statusText}>
              {item.is_completed ? "Completed" : "View"}
            </Text>
          </View>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {item.description || "No description provided"}
        </Text>

        <View style={styles.collapsedFooter}>
          <Text style={styles.collapsedText}>
            {item.files?.length || 0} files
          </Text>
          <Text style={styles.collapsedText}>
            Step {index + 1}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Image Video Guidance</Text>
          <Text style={styles.headerSubtitle}>
            {filteredData.length} Steps Available
          </Text>
        </View>

        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <IconButton
              icon="filter-variant"
              size={24}
              onPress={() => setMenuVisible(true)}
              iconColor="#1E293B"
            />
          }
          contentStyle={{
            backgroundColor: "#ffffff",
            borderRadius: 8,
            paddingVertical: 4,
            elevation: 6,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 6,
          }}
        >
          {[
            { key: "all", label: "All" },
            { key: "pending", label: "Pending" },
            { key: "completed", label: "Completed" },
          ].map((menuItem) => {
            const isSelected = filter === menuItem.key;
            return (
              <View
                key={menuItem.key}
                style={{
                  backgroundColor: isSelected ? "#4e46e531" : "transparent",
                  borderRadius: 0,
                  marginVertical: 4,
                }}
              >
                <Menu.Item
                  onPress={() => {
                    setMenuVisible(false);
                    setFilter(menuItem.key as any);
                  }}
                  title={menuItem.label}
                  titleStyle={{
                    fontSize: 14,
                    fontWeight: isSelected ? "700" : "500",
                    color: isSelected ? "#4F46E5" : "#000",
                  }}
                  style={{
                    borderRadius: 6,
                  }}
                />
              </View>
            );
          })}
        </Menu>
      </View>

      <FlatList
        data={filteredData}
        renderItem={({ item, index }) => <FileItem item={item} index={index} />}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={[
          styles.listContainer,
          filteredData.length === 0 && { flex: 1 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1E90FF" />
              <Text style={styles.loadingText}>Loading files...</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <ClipboardList
                size={moderateScale(60)}
                color="#94A3B8"
                strokeWidth={1.5}
              />
              <Text style={styles.emptyText}>
                {filter === "completed"
                  ? "No completed steps"
                  : filter === "pending"
                  ? "No pending steps"
                  : "No image or video guidance available"}
              </Text>
            </View>
          )
        }
      />
      <ToastMessage
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f5f5f5" 
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 0,
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: { 
    padding: scale(4) 
  },
  headerCenter: { 
    flex: 1, 
    marginLeft: scale(8) 
  },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: moderateScale(12),
    color: "#666",
  },
  listContainer: {
    padding: scale(15),
  },
  taskItem: {
    backgroundColor: "#fff",
    borderRadius: scale(10),
    padding: scale(15),
    marginBottom: verticalScale(15),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  machineName: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#333",
    flex: 1,
    marginRight: scale(8),
  },
  statusBadge: {
    borderRadius: scale(12),
  },
  statusText: {
    color: "#fff",
    fontSize: moderateScale(12),
    fontWeight: "500",
  },
  description: {
    fontSize: moderateScale(14),
    color: "#555",
    marginBottom: verticalScale(12),
    lineHeight: verticalScale(20),
  },
  collapsedFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(5),
  },
  collapsedText: {
    fontSize: moderateScale(12),
    color: "#666",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    marginTop: verticalScale(16),
    fontSize: moderateScale(16),
    color: "#64748B",
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(40),
  },
  emptyText: {
    fontSize: moderateScale(16),
    color: "#666",
    fontWeight: "500",
    marginTop: verticalScale(16),
    textAlign: "center",
  },
});