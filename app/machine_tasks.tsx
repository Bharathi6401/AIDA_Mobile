import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState } from "react";
import apiClient from "@/lib/apiClient";
import { ArrowLeft, Search, Filter } from "lucide-react-native";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { router, useLocalSearchParams } from "expo-router";
import ToastMessage from ".././src/components/toastmessage"; 
import { scale, verticalScale, moderateScale } from "@/utils/responsive";



interface Task {
  task_id: number;
  asset_master_id: number;
  assigned_to: number;
  assigned_at: string;
  description: string;
  is_active: boolean;
  is_scheduled: boolean;
  maintanence_type: number;
  machine_name: string;
  date: string;
  status: number;
  username: string;
  service_name: string;
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const TaskItem = ({ item }: { item: Task }) => {
  const [expanded, setExpanded] = useState(false);

  const getStatusInfo = () => {
    switch (item.status) {
      case 0:
        return { text: "Pending", color: "#FFA500" };
      case 1:
        return { text: "In Progress", color: "#1E90FF" };
      case 2:
        return { text: "Yet to be approved", color: "#bc77c9" };
      case 3:
        return { text: "Completed", color: "#32CD32" };
      case 4:
        return { text: "Rejected", color: "#d61d29" };
      default:
        return { text: "", color: "" };
    }
  };

  const handleStart = () => {
    router.push({
      pathname: '/scan-result',
      params: {
        taskId: item.task_id.toString(),
        machineId: item.machine_name,
        taskDescription: item.description,
      }
    });
  };

  const statusInfo = getStatusInfo();

  return (
    <TouchableOpacity
      style={styles.taskItem}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.8}
    >
      <View style={styles.taskHeader}>
        <View>
          <Text style={styles.machineName}>{item.machine_name}</Text>
        </View>
        <View
          style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}
        >
          <Text style={styles.statusText}>{statusInfo.text}</Text>
        </View>
      </View>

      <Text style={styles.description} numberOfLines={expanded ? undefined : 2}>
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
            <Text style={styles.detailValue}>{formatDate(item.date)}</Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Assigned At:</Text>
            <Text style={styles.detailValue}>
              {new Date(item.assigned_at).toLocaleString()}
            </Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Model:</Text>
            <Text style={styles.detailValue}>{item.machine_name}</Text>
          </View>

          {item.status <= 1 && (
            <TouchableOpacity
              style={styles.startButton}
              onPress={handleStart}
              activeOpacity={0.8}
            >
              <Text style={styles.startButtonText}>
                {item.status === 0 ? 'Start Task' : 'Resume Task'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {!expanded && (
        <View style={styles.collapsedFooter}>
          <Text style={styles.collapsedText}>{item.service_name}</Text>
          <Text style={styles.collapsedText}>{formatDate(item.date)}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const MachineTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); // NEW
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "pending" | "inprogress" | "completed"
  >("all");
  const params = useLocalSearchParams();
  const machineId = params.machineId as string;
  const [toast, setToast] = useState({
    visible: false,
    type: "success" as "success" | "error",
    message: "",
  });
    const showToast = (type: "success" | "error", message: string) => {
    setToast({ visible: true, type, message });
  };

  const fetchMachineTasks = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      else setRefreshing(true);

      if (!machineId) {
        setError("No machine ID provided");
        setLoading(false);
        return;
      }

      const res = await apiClient.post("maintenance/upsert-item/machine_by_task", {
        machine_id: machineId,
      });

      setTasks(res.data);
      setError(null);

      if (!isRefresh) {
        // showToast("success", `${res.data.length} tasks found for this machine`);
      }
    } catch (error) {
      showToast("error", "Unable to load tasks for this machine. Please try again.");

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMachineTasks();
  }, [machineId]);

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "pending") return task.status === 0;
    if (filter === "inprogress") return task.status === 1;
    if (filter === "completed") return task.status === 2;
    return true;
  });

  return (
    <View style={styles.container}>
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
          <Text style={styles.headerTitle}>Machine Tasks</Text>
          <Text style={styles.headerSubtitle}>
            {filteredTasks.length} tasks for scanned machine
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E90FF" />
          <Text style={styles.loadingText}>Loading machine tasks...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchMachineTasks()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filteredTasks.length > 0 ? (
        <FlatList
          data={filteredTasks}
          renderItem={({ item }) => <TaskItem item={item} />}
          keyExtractor={(item) => item.task_id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing} // NEW
          onRefresh={() => fetchMachineTasks(true)} // NEW
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {`No tasks found for machine ${machineId}`}
          </Text>
        </View>
      )}

      {/* Filters */}
      <View style={styles.filters}>
        {["all", "pending", "inprogress", "completed"].map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterButton,
              filter === type && styles.activeFilter,
            ]}
            onPress={() => setFilter(type as typeof filter)}
          >
            <Text>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

<ToastMessage
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </View>
  );
};


export default MachineTasks;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: verticalScale(50),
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
    alignItems: "flex-start",
    marginBottom: verticalScale(10),
  },
  machineName: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#333",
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
    marginBottom: verticalScale(16),
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: scale(20),
  },
  errorText: {
    color: "red",
    textAlign: "center",
  },
  retryButton: {
    marginTop: verticalScale(20),
    backgroundColor: "#1E90FF",
    padding: scale(10),
    borderRadius: scale(5),
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  startButton: {
    marginTop: verticalScale(15),
    backgroundColor: "#1E90FF",
    paddingVertical: verticalScale(10),
    borderRadius: scale(8),
    alignItems: "center",
  },
  startButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: moderateScale(14),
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