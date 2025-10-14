import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  StatusBar,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
} from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import { useLocalSearchParams, router } from "expo-router";
import apiClient from "@/lib/apiClient";
import { ArrowLeft, Search, ClipboardList } from "lucide-react-native";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import type { AxiosError } from "axios";
import { moderateScale, verticalScale, scale } from "@/utils/responsive";

interface InventoryItem {
  inventory_id: number;
  part_name: string;
}

interface TaskSummary {
  task_id: number;
  machine_number: string;
  machine_name: string;
  assigned_to: number;
  username: string;
  issue: string;
  action_taken: string | null;
  pending_action: string | null;
  updated_at: string;
  inventory: InventoryItem[];
}

const formatDateTime = (isoDate: string) => {
  const date = new Date(isoDate);
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  };
  return date
    .toLocaleString("en-IN", options)
    .replace("am", "AM")
    .replace("pm", "PM");
};

const UserActivityLog = () => {
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<TaskSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filterRange, setFilterRange] = useState<
    "today" | "last7" | "last30" | "all"
  >("all");

  const fetchTasks = useCallback(async (showToast = true) => {
    try {
      if (!refreshing) setLoading(true);
      const response = await apiClient.post(
        "maintenance/fetch-item/tasksummary",
        {
          params: { range: filterRange },
        }
      );

      const rawData = response.data;
      const cleanedData = rawData.map((item: TaskSummary) => ({
        ...item,
        username: item.username || "Unknown User",
        machine_number: item.machine_number || "Unknown",
        machine_name: item.machine_name || "Unnamed Machine",
        issue: item.issue || "No issue reported",
        action_taken: item.action_taken?.trim() || "No completed action",
        pending_action: item.pending_action?.trim() || "No pending action",
        updated_at: item.updated_at || new Date().toISOString(),
        inventory: item.inventory || [],
      }));

      setTasks(cleanedData);
      setFilteredTasks(cleanedData);

      if (showToast) {
        Toast.show({
          type: "success",
          text1: "Loaded",
          text2: `${cleanedData.length} activity records fetched successfully.`,
        });
      }
    } catch (error: unknown) {
      const err = error as AxiosError;
      Toast.show({
        type: "error",
        text1: "Fetch Error",
        text2: "Failed to load user activity log.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filterRange, refreshing]);

  useEffect(() => {
    fetchTasks();
  }, [filterRange, fetchTasks]);

  useEffect(() => {
    let filtered = tasks;
    const now = new Date();

    filtered = filtered.filter((item) => {
      const updatedDate = new Date(item.updated_at);
      if (filterRange === "today") {
        return updatedDate.toDateString() === now.toDateString();
      } else if (filterRange === "last7") {
        const lastWeek = new Date(now);
        lastWeek.setDate(lastWeek.getDate() - 7);
        return updatedDate >= lastWeek;
      } else if (filterRange === "last30") {
        const lastMonth = new Date(now);
        lastMonth.setDate(lastMonth.getDate() - 30);
        return updatedDate >= lastMonth;
      }
      return true;
    });

    if (search.trim()) {
      filtered = filtered.filter((item) =>
        item.username.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredTasks(filtered);
  }, [search, filterRange, tasks]);

  const renderItem = ({ item }: { item: TaskSummary }) => (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.username}>{item.username}</Text>
        <Text style={styles.timeText}>{formatDateTime(item.updated_at)}</Text>
      </View>
      <Text style={styles.activity}>🔧 Issue: {item.issue}</Text>
      <View style={styles.detailsWrapper}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Machine No.:</Text>
          <Text style={styles.detailValue}>{item.machine_number}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Machine:</Text>
          <Text style={styles.detailValue}>{item.machine_name}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Completed:</Text>
          <Text style={styles.detailValue}>{item.action_taken}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Pending:</Text>
          <Text style={styles.detailValue}>{item.pending_action}</Text>
        </View>
        <View style={{ marginTop: 6 }}>
          <Text style={styles.detailLabel}>Inventory :</Text>
          {item.inventory.length ? (
            item.inventory.map((inv, idx) => (
              <Text key={idx} style={styles.detailValue}>
                • {inv.part_name}
              </Text>
            ))
          ) : (
            <Text style={styles.detailValue}>No inventory recorded.</Text>
          )}
        </View>
      </View>
    </View>
  );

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
          <Text style={styles.headerTitle}>Log Book</Text>
          <Text style={styles.headerSubtitle}>Track user actions</Text>
        </View>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchInputWrapper}>
          <Search size={16} color="#64748B" style={{ marginRight: 4 }} />
          <TextInput
            placeholder="Search by username..."
            placeholderTextColor="#999"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* 🔹 Date Range Filter Tabs */}
        <View style={styles.filterTabs}>
          {["today", "last7", "last30", "all"].map((range) => {
            const isActive = filterRange === range;
            return (
              <TouchableOpacity
                key={range}
                style={[styles.filterButton, isActive && styles.activeFilter]}
                onPress={() => setFilterRange(range as any)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.filterText, isActive && styles.activeFilterText]}
                >
                  {range === "today"
                    ? "Today"
                    : range === "last7"
                    ? "Last 7 Days"
                    : range === "last30"
                    ? "Last 30 Days"
                    : "All"}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.task_id.toString()}
        contentContainerStyle={[
          styles.list,
          filteredTasks.length === 0 && { flex: 1 },
        ]}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchTasks(false);
            }}
            colors={["#1E40AF"]}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1E40AF" />
              <Text style={styles.loadingText}>Loading activity logs...</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <ClipboardList
                size={moderateScale(60)}
                color="#94A3B8"
                strokeWidth={1.5}
              />
              <Text style={styles.emptyText}>
                {search.trim()
                  ? "No activities found for your search"
                  : filterRange === "today"
                  ? "No activities today"
                  : filterRange === "last7"
                  ? "No activities in last 7 days"
                  : filterRange === "last30"
                  ? "No activities in last 30 days"
                  : "No activity records available"}
              </Text>
            </View>
          )
        }
      />

      <Toast
        config={{
          success: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: "#10B981" }}
              text1Style={{ fontWeight: "bold" }}
              text2Style={{ fontSize: 13 }}
            />
          ),
          error: (props) => (
            <ErrorToast
              {...props}
              style={{ borderLeftColor: "#EF4444" }}
              text1Style={{ fontWeight: "bold" }}
              text2Style={{ fontSize: 13 }}
            />
          ),
        }}
      />
    </SafeAreaView>
  );
};

export default UserActivityLog;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: verticalScale(40),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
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
  searchRow: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: "#1E293B",
  },
  filterTabs: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: "#E2E8F0",
  },
  activeFilter: {
    backgroundColor: "#1E40AF",
  },
  filterText: {
    color: "#1E293B",
    fontSize: 12,
  },
  activeFilterText: {
    color: "#fff",
    fontWeight: "600",
  },
  list: {
    backgroundColor: "#f0f0f0ff",
        borderRadius: moderateScale(10),
        padding: scale(15),
        marginBottom: verticalScale(15),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 5},
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(10),
    padding: scale(15),
    marginBottom: verticalScale(15),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  username: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#1E293B",
  },
  timeText: {
    fontSize: 12,
    color: "#64748B",
  },
  activity: {
    fontSize: 14,
    marginTop: 4,
    color: "#334155",
  },
  summaryText: {
    fontSize: 13,
    marginTop: 6,
    color: "#475569",
  },
  detailsWrapper: {
    marginTop: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  detailLabel: {
    width: 90,
    fontWeight: "600",
    color: "#1E293B",
  },
  detailValue: {
    flex: 1,
    color: "#475569",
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
    paddingVertical: verticalScale(50),
  },
  emptyText: {
    marginTop: verticalScale(16),
    fontSize: moderateScale(16),
    color: "#64748B",
    textAlign: "center",
    paddingHorizontal: 20,
  },
});