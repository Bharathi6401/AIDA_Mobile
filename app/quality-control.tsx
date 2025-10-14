import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Dimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import {
  ArrowLeft,
  CircleCheck as CheckCircle,
  Circle as XCircle,
  Clock,
  TrendingUp,
  TriangleAlert as AlertTriangle,
  Filter,
  Search,
  Plus,
  FileText,
  ClipboardList,
} from "lucide-react-native";

import axios from "axios";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import apiClient from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

const { width } = Dimensions.get("window");

interface Task {
  task_id: number;
  machine_name: string;
  assigned_to: string;
  description: string;
  date: string;
  maintanence_type: string;
  assigned_to_id: number;
  status: number;
}

interface QualityStats {
  passed: number;
  failed: number;
  pending: number;
  total: number;
  passRate: number;
}

const QualityControlPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<QualityStats>({
    passed: 0,
    failed: 0,
    pending: 0,
    total: 0,
    passRate: 0,
  });
  const { userData } = useAuthStore();

  const fetchTasks = async () => {
    try {
      const res = await apiClient.post(
        "maintenance/upsert-item/task_by_breakdown"
      );
      const filtered = res.data.filter((task: Task) => {
        // If user is admin (type 1) or supervisor (type 4), show all breakdowns
        if (userData.usertype === 1 || userData.usertype === 4) {
          return task.maintanence_type === "Breakdown";
        }
        // Otherwise, show only their assigned breakdowns
        return (
          task.maintanence_type === "Breakdown" &&
          task.assigned_to_id === userData.id
        );
      });

      setTasks(filtered);

      // Calculate stats
      const completed = filtered.filter((task: Task) => task.status === 3).length;
      const pending = filtered.filter((task: Task) => task.status === 1).length;
      const total = filtered.length;
      const passRate = total > 0 ? (completed / total) * 100 : 0;

      setStats({
        passed: completed,
        failed: 0,
        pending: pending,
        total: total,
        passRate: passRate,
      });
      Toast.show({
        type: "success",
        text1: "Data Loaded",
        text2: `Loaded ${total} tasks`,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to load tasks",
        text2: "Please try again later",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTasks();
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0:
        return "#2C68E0";
      case 1:
        return "#F59E0B"; // In Progress
      case 2:
        return "#BC77C9"; // Pending Approval
      case 3:
        return "#10B981"; // Completed
      case 4:
        return "#EF4444"; // Rejected
      default:
        return "#6B7280"; // fallback gray
    }
  };

  const getStatusIcon = (status: number) => {
    switch (status) {
      case 0:
        return Clock; 
      case 1:
        return Clock;
      case 2:
        return AlertTriangle;
      case 3:
        return CheckCircle;
      case 4:
        return XCircle;
      default:
        return CheckCircle;
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 0:
        return "Pending";
      case 1:
        return "In Progress";
      case 2:
        return "Pending Approval";
      case 3:
        return "Completed";
      case 4:
        return "Rejected";
      default:
        return "";
    }
  };

  const getPriorityColor = (description: string) => {
    if (
      description.toLowerCase().includes("urgent") ||
      description.toLowerCase().includes("critical")
    ) {
      return "#EF4444";
    } else if (description.toLowerCase().includes("high")) {
      return "#F59E0B";
    }
    return "#6B7280";
  };

  const StatCard = ({ title, value, subtitle, color, icon: Icon }: any) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <View style={[styles.iconContainer, { backgroundColor: color + "15" }]}>
          <Icon size={20} color={color} strokeWidth={2} />
        </View>
        <Text style={styles.statValue}>{value}</Text>
      </View>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  const TaskCard = ({ item }: { item: Task }) => {
    const StatusIcon = getStatusIcon(item.status);
    const statusColor = getStatusColor(item.status);
    const priorityColor = getPriorityColor(item.description);

    return (
      <TouchableOpacity style={styles.taskCard} activeOpacity={0.7}>
        <View style={styles.taskHeader}>
          <View style={styles.taskTitleContainer}>
            <View
              style={[
                styles.machineIcon,
                { backgroundColor: priorityColor + "15" },
              ]}
            >
              <Text style={[styles.machineIconText, { color: priorityColor }]}>
                {item.machine_name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.taskInfo}>
              <Text style={styles.taskTitle}>{item.machine_name}</Text>
            </View>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + "15" },
            ]}
          >
            <StatusIcon size={14} color={statusColor} strokeWidth={2} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>

        <Text style={styles.taskDescription}>{item.description}</Text>

        <View style={styles.taskFooter}>
          <View style={styles.dateContainer}>
            <Text style={styles.dateLabel}>Due Date</Text>
            <Text style={styles.dateValue}>
              {new Date(item.date).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading Quality Control Data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Quality Control</Text>
          <Text style={styles.headerSubtitle}>Inspection Dashboard</Text>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Overview */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Completed"
              value={stats.passed}
              color="#10B981"
              icon={CheckCircle}
            />
            <StatCard
              title="In Progress"
              value={stats.pending}
              color="#F59E0B"
              icon={Clock}
            />
            <StatCard
              title="Total Tasks"
              value={stats.total}
              color="#4F46E5"
              icon={TrendingUp}
            />
          </View>
        </View>

        <View style={styles.tasksSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Breakdowns</Text>
            <TouchableOpacity onPress={() => router.push("/tasks")}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {tasks.length > 0 ? (
            <FlatList
              data={tasks}
              keyExtractor={(item) => item.task_id.toString()}
              renderItem={({ item }) => <TaskCard item={item} />}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <ActivityIndicator size="large" color="#1E90FF" />
                  <Text style={styles.loadingText}>Loading your tasks...</Text>
                </View>
              }
            />
          ) : (
            <View style={styles.emptyContainer}>
              <ClipboardList size={60} color="#94A3B8" strokeWidth={1.5} />
              <Text style={styles.emptyTitle}>No Tasks Found</Text>
              <Text style={styles.emptySubtitle}>
                No quality control tasks assigned to you at the moment.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      <Toast
        config={{
          success: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: "#10B981" }}
              text1Style={{ fontSize: 16, fontWeight: "600" }}
              text2Style={{ fontSize: 14 }}
            />
          ),
          error: (props) => (
            <ErrorToast
              {...props}
              style={{ borderLeftColor: "#EF4444" }}
              text1Style={{ fontSize: 16, fontWeight: "600" }}
              text2Style={{ fontSize: 14 }}
            />
          ),
        }}
      />
    </View>
  );
};

export default QualityControlPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748B",
    fontWeight: "500",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 45,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    padding: 4,
  },
  headerCenter: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#666",
  },
  headerActions: {
    flexDirection: "row",
  },
  headerAction: {
    padding: 8,
    marginLeft: 4,
  },

  // Content
  content: {
    flex: 1,
  },

  // Stats Section
  statsSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 5,
    borderRadius: 16,
    marginHorizontal: 4,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  statHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  statValue: {
    fontSize:18,
    fontWeight: "800",
    color: "#1E293B",
  },
  statTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 4,
  },
  statSubtitle: {
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "500",
  },

  // Actions Section
  actionsSection: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  actionsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    marginHorizontal: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    textAlign: "center",
  },

  // Tasks Section
  tasksSection: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    flex: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    color: "#4F46E5",
    fontWeight: "600",
  },

  // Task Card
  taskCard: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  taskTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  machineIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  machineIconText: {
    fontSize: 16,
    fontWeight: "700",
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 4,
  },
  taskAssignee: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  taskDescription: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
    marginBottom: 16,
  },
  taskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "500",
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 14,
    color: "#1E293B",
    fontWeight: "600",
  },
  priorityIndicator: {
    width: 4,
    height: 24,
    borderRadius: 2,
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: 20,
  },
});

export const navigationOptions = {
  headerShown: false,
};