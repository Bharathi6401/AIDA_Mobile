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
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import apiClient from "@/lib/apiClient";
import { ArrowLeft, Search, Filter } from "lucide-react-native";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { IconButton, Menu } from "react-native-paper";
import { scale, verticalScale, moderateScale } from "@/utils/responsive";
import { ClipboardList, CheckCircle2 } from "lucide-react-native";
import ToastMessage from "./../../app/../src/components/toastmessage"; 

interface Task {
  task_id: number;
  model_id: string;
  machine_id: number;
  machine_name: string;
  service_name: string;
  assigned_to: number;
  username: string;
  description: string;
  status: number;
  date: string;
  assigned_at: string;
}

const MachineWiseTask = () => {
  const params = useLocalSearchParams();
  const {
    model_id,
    machine_name,
    status,
    assigned_to,
    description,
    assigned_at,
  } = params;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const { showFiltered } = useLocalSearchParams<{ showFiltered?: string }>();
  const [toast, setToast] = useState({
    visible: false,
    type: "success" as "success" | "error",
    message: "",
  });
  const [filter, setFilter] = useState<
    | "all"
    | "pending"
    | "inprogress"
    | "Yet to approved"
    | "Rejected"
    | "completed"
  >("all");
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ visible: true, type, message });
  };

  const fetchTasks = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      setError(null);

      const res = await apiClient.get("maintenance/fetch-item/machine_task");
      const allTasks: Task[] = res.data;
      let filtered = [...allTasks];

      if (model_id)
        filtered = filtered.filter((task) => task.model_id === model_id);
      if (machine_name && typeof machine_name === "string")
        filtered = filtered.filter((task) =>
          task.machine_name?.toLowerCase().includes(machine_name.toLowerCase())
        );
      if (status !== undefined)
        filtered = filtered.filter((task) => task.status === Number(status));
      if (assigned_to !== undefined)
        filtered = filtered.filter(
          (task) => task.assigned_to === Number(assigned_to)
        );
      if (description && typeof description === "string")
        filtered = filtered.filter((task) =>
          task.description?.toLowerCase().includes(description.toLowerCase())
        );
      if (assigned_at && !isNaN(Date.parse(assigned_at as string)))
        filtered = filtered.filter(
          (task) =>
            new Date(task.assigned_at).toLocaleDateString() ===
            new Date(assigned_at as string).toLocaleDateString()
        );

      setTasks(filtered);
      // showToast("success", `Fetched ${filtered.length} tasks successfully.`);
    } catch (err) {
      showToast("error", "Failed to load tasks. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const getStatusInfo = (status: number) => {
    switch (status) {
      case 0:
        return { text: "Pending", color: "#FFA500" };
      case 1:
        return { text: "In Progress", color: "#1E90FF" };
      case 2:
        return { text: "Yet to be approved", color: "#bc77c9" };
      case 3:
        return { text: "completed", color: "#32CD32" };
      case 4:
        return { text: "Rejected", color: "#d61d29" };

      default:
        return { text: "Unknown", color: "#A9A9A9" };
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (showFiltered === "true") {
      return task.status === 0 || task.status === 1;
    }
    if (filter === "all") return true;
    if (filter === "pending") return task.status === 0;
    if (filter === "inprogress") return task.status === 1;
    if (filter === "Yet to approved") return task.status === 2;
    if (filter === "completed") return task.status === 3;
    if (filter === "Rejected") return task.status === 4;
    return true;
  });

  const TaskItem = ({ item }: { item: Task }) => {
    const statusInfo = getStatusInfo(item.status);
    const [expanded, setExpanded] = useState(false);

    return (
      <TouchableOpacity
        style={styles.taskItem}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.8}
      >
        <View style={styles.taskHeader}>
          <Text
            style={styles.machineName}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.machine_name}
          </Text>

          <View
            style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}
          >
            <Text style={styles.statusText}>{statusInfo.text}</Text>
          </View>
        </View>

        <Text
          style={styles.description}
          numberOfLines={expanded ? undefined : 2}
        >
          {item.description || "No description provided"}
        </Text>

        {expanded && (
          <View style={styles.expandedContent}>
            <View style={styles.detailsRow}>
              <Text style={styles.detailLabel}>Assigned To:</Text>
              <Text style={styles.detailValue}>{item.username}</Text>
            </View>
            <View style={styles.detailsRow}>
              <Text style={styles.detailLabel}>Service:</Text>
              <Text style={styles.detailValue}>{item.service_name}</Text>
            </View>
            <View style={styles.detailsRow}>
              <Text style={styles.detailLabel}>Date:</Text>
              <Text style={styles.detailValue}>{item.date}</Text>
            </View>
            <View style={styles.detailsRow}>
              <Text style={styles.detailLabel}>Assigned At:</Text>
              <Text style={styles.detailValue}>
                {new Date(item.assigned_at).toLocaleString()}
              </Text>
            </View>
            <View style={styles.detailsRow}>
              <Text style={styles.detailLabel}>Model ID:</Text>
              <Text style={styles.detailValue}>{item.model_id}</Text>
            </View>
          </View>
        )}

        {!expanded && (
          <View style={styles.collapsedFooter}>
            <Text style={styles.collapsedText}>{item.service_name}</Text>
            <Text style={styles.collapsedText}>{item.date}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Machine Wise Tasks</Text>
          <Text style={styles.headerSubtitle}>
            {filteredTasks.length} Inspection Dashboard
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
            { key: "inprogress", label: "In Progress" },
            { key: "Yet to approved", label: "Yet to be approved" },
            { key: "Rejected", label: "Rejected" },
            { key: "completed", label: "Completed" },
          ].map((item) => {
            const isSelected = filter === item.key;
            return (
              <View
                key={item.key}
                style={{
                  backgroundColor: isSelected ? "#4e46e531" : "transparent",
                  borderRadius: 0,
                  marginVertical: 4,
                }}
              >
                <Menu.Item
                  onPress={() => {
                    setMenuVisible(false);
                    setFilter(item.key as any);
                  }}
                  title={item.label}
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
        data={filteredTasks}
        renderItem={({ item }) => <TaskItem item={item} />}
        keyExtractor={(item) => item.task_id.toString()}
        contentContainerStyle={[
          styles.listContainer,
          filteredTasks.length === 0 && { flex: 1 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchTasks(true);
            }}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1E90FF" />
              <Text style={styles.loadingText}>Loading your tasks...</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <ClipboardList
                size={moderateScale(60)}
                color="#94A3B8"
                strokeWidth={1.5}
              />
              <Text style={styles.emptyText}>
                {showFiltered === "true"
                  ? "No pending or in-progress tasks"
                  : filter === "pending"
                  ? "No pending tasks"
                  : filter === "inprogress"
                  ? "No tasks in progress"
                  : filter === "Yet to approved"
                  ? "No tasks to approve"
                  : filter === "Rejected"
                  ? "No rejected tasks"
                  : filter === "completed"
                  ? "No completed tasks"
                  : "No tasks assigned to you"}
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
};

export default MachineWiseTask;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: scale(20),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: verticalScale(0),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    padding: scale(4),
  },
  headerCenter: {
    flex: 1,
    marginLeft: scale(8),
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
  headerActions: {
    flexDirection: "row",
  },
  headerAction: {
    padding: scale(8),
    marginLeft: scale(4),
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
  },
  machineName: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#333",
    flex: 1,
    marginRight: scale(8),
  },
  taskId: {
    fontSize: moderateScale(12),
    color: "#777",
    marginTop: verticalScale(2),
  },
  statusBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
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
  },
  expandedContent: {
    marginTop: verticalScale(10),
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: verticalScale(10),
  },
  detailsRow: {
    flexDirection: "row",
    marginBottom: verticalScale(5),
  },
  detailLabel: {
    fontSize: moderateScale(13),
    color: "#666",
    width: scale(100),
    fontWeight: "500",
  },
  detailValue: {
    fontSize: moderateScale(13),
    color: "#333",
    flex: 1,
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
  filters: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: scale(15),
    paddingBottom: verticalScale(24),
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  filterButton: {
    padding: scale(8),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  activeFilter: {
    backgroundColor: "#e0e0e0",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: moderateScale(16),
    color: "#666",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: verticalScale(20),
  },
  retryButton: {
    marginTop: verticalScale(20),
    backgroundColor: "#1E90FF",
    padding: scale(10),
    borderRadius: scale(5),
    alignSelf: "center",
  },
  retryButtonText: {
    color: "white",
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
});