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
import axios from "axios";
import apiClient from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

interface Task {
  task_id: number;
  asset_master_id: number;
  assigned_to: string;
  assigned_to_id: number;
  assigned_at: string;
  description: string;
  is_active: boolean;
  is_scheduled: boolean;
  maintanence_type: string;
  machine_name: string;
  date: string;
  status: number;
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
        return { text: "Completed", color: "#32CD32" };
      default:
        return { text: "Unknown", color: "#A9A9A9" };
    }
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
          <Text style={styles.taskId}>Task ID: {item.task_id}</Text>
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
            <Text style={styles.detailValue}>{item.assigned_to}</Text>
          </View>

          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Maintenance:</Text>
            <Text style={styles.detailValue}>{item.maintanence_type}</Text>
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
            <Text style={styles.detailLabel}>Asset ID:</Text>
            <Text style={styles.detailValue}>{item.asset_master_id}</Text>
          </View>

          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Status:</Text>
            <Text style={styles.detailValue}>{statusInfo.text}</Text>
          </View>
        </View>
      )}

      {!expanded && (
        <View style={styles.collapsedFooter}>
          <Text style={styles.collapsedText}>{item.maintanence_type}</Text>
          <Text style={styles.collapsedText}>{formatDate(item.date)}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const Tasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "pending" | "inprogress" | "completed"
  >("all");
  const { userData } = useAuthStore();

  const fetchTasks = async () => {
    try {
      const res = await apiClient.get("maintenance/fetch-item/tasks");
      const filtered = res.data.filter(
        (task: Task) =>
          task.maintanence_type === "Breakdown" &&
          task.assigned_to_id === userData?.id
      );
      setTasks(filtered);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setError("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [userData?.id]);

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "pending") return task.status === 0;
    if (filter === "inprogress") return task.status === 1;
    if (filter === "completed") return task.status === 2;
    return true;
  });

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" style={{ marginTop: 50 }} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchTasks}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tasks</Text>
        <Text style={styles.headerSubtitle}>
          {filteredTasks.length} tasks assigned to you
        </Text>
      </View>

      {filteredTasks.length > 0 ? (
        <FlatList
          data={filteredTasks}
          renderItem={({ item }) => <TaskItem item={item} />}
          keyExtractor={(item) => item.task_id.toString()}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No tasks assigned to you</Text>
        </View>
      )}

      <View style={styles.filters}>
        <TouchableOpacity
          style={[styles.filterButton, filter === "all" && styles.activeFilter]}
          onPress={() => setFilter("all")}
        >
          <Text>All</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "pending" && styles.activeFilter,
          ]}
          onPress={() => setFilter("pending")}
        >
          <Text>Pending</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "inprogress" && styles.activeFilter,
          ]}
          onPress={() => setFilter("inprogress")}
        >
          <Text>In Progress</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "completed" && styles.activeFilter,
          ]}
          onPress={() => setFilter("completed")}
        >
          <Text>Completed</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Tasks;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
  },
  listContainer: {
    padding: 15,
  },
  taskItem: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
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
    marginBottom: 10,
  },
  machineName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  taskId: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  description: {
    fontSize: 14,
    color: "#555",
    marginBottom: 12,
    fontStyle: "normal",
  },
  expandedContent: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 10,
  },
  detailsRow: {
    flexDirection: "row",
    marginBottom: 5,
  },
  detailLabel: {
    fontSize: 13,
    color: "#666",
    width: 100,
    fontWeight: "500",
  },
  detailValue: {
    fontSize: 13,
    color: "#333",
    flex: 1,
  },
  collapsedFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  collapsedText: {
    fontSize: 12,
    color: "#666",
  },
  filters: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 15,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  filterButton: {
    padding: 8,
    borderRadius: 8,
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
    fontSize: 16,
    color: "#666",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 20,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: "#1E90FF",
    padding: 10,
    borderRadius: 5,
    alignSelf: "center",
  },
  retryButtonText: {
    color: "white",
  },
});
