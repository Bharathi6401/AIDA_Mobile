import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  TouchableWithoutFeedback,
} from "react-native";
import { IconButton, Menu } from "react-native-paper";
import React, { useEffect, useState } from "react";
import apiClient from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { ArrowLeft } from "lucide-react-native";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { router } from "expo-router";
import { scale, verticalScale, moderateScale } from "@/utils/responsive";
import ToastMessage from "./../../app/../src/components/toastmessage"; 
import { useLocalSearchParams } from "expo-router";
import { ClipboardList, CheckCircle2 } from "lucide-react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback,useRef } from "react";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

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
  user_type?: string;
  notes?: string[]; 
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const TaskItem = ({
  item,
  onStatusUpdate,
  showToast,
}: {
  item: Task;
  onStatusUpdate: (id: number, status: number) => void;
  showToast: (type: "success" | "error", message: string) => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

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

  



  const handleStart = async () => {
    try {
      await apiClient.post("maintenance/upsert-item/starttask", {
        task_id: item.task_id,
        user_id: item.assigned_to,
      });

      onStatusUpdate(item.task_id, 1);

      // showToast(
      //   "success",
      //   item.status === 4
      //     ? "Task Restarted and now In Progress"
      //     : "Task Started - now In Progress"
      // );


      router.push({
        pathname: "/scan-result",
        params: {
          taskId: item.task_id.toString(),
          machineId: item.machine_name,
          assetMasterId: item.asset_master_id.toString(),
          taskDescription: item.description,
        },
      });
    } catch {
      showToast("error", "Failed to Start Task. Please try again later.");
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
        <Text style={styles.machineName} numberOfLines={1} ellipsizeMode="tail">
          {item.machine_name}
        </Text>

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
          {item.notes && item.notes.length > 0 && (
            <View style={{ marginTop: 10 }}>
              <TouchableOpacity
                onPress={() => setShowNotes(!showNotes)}
                style={styles.notesButton}
              >
                <Text style={styles.notesButtonText}>
                  {showNotes ? "Hide details" : "Task details"}
                </Text>
              </TouchableOpacity>

              {showNotes && (
                <View style={styles.notesContainer}>
                  {item.notes.map((note, index) => (
                    <Text key={index} style={styles.noteText}>
                      • {note}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          )}

          {(item.status === 0 || item.status === 1 || item.status === 4) && (
            <TouchableOpacity
              style={styles.startButton}
              onPress={handleStart}
              activeOpacity={0.8}
            >
              <Text style={styles.startButtonText}>
                {item.status === 0
                  ? "Start Task"
                  : item.status === 1
                  ? "Resume Task"
                  : "Start Again"}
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






const Tasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [filterRange, setFilterRange] = useState<"today" | "last7" | "last30" | "all">("all");
  const menuAnchorRef = useRef<View>(null);
  const anchorRef = useRef(null);

  // const openMenu = () => setMenuVisible(true);
  // const closeMenu = () => setMenuVisible(false);


  console.log(menuVisible,'menuVisible');
  
  const [filter, setFilter] = useState<
    "all" | "pending" | "inprogress" | "Yet to approved" | "completed" | "Rejected"
  >("all");
  const [toast, setToast] = useState({
    visible: false,
    type: "success" as "success" | "error",
    message: "",
  });
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ visible: true, type, message });
  };
  const { userData } = useAuthStore();
  const { showFiltered } = useLocalSearchParams<{ showFiltered?: string }>();


  const toggleMenu = () => setMenuVisible((prev) => !prev); // This should toggle the visibility




  useFocusEffect(
    useCallback(() => {
      setFilter("all");
    }, [])
  );

  const fetchTasks = async () => {
    try {
      setLoading(true); 
      const res = await apiClient.post("maintenance/fetch-item/task_by_user", {
        user_id: userData?.id,
        usertype: userData?.usertype,
        range: filterRange 
      });

      setTasks(res.data);
      // ✅ Use custom toast
      // showToast("success", `${res.data.length} task(s) fetched successfully.`);
    } catch {
      showToast("error", "Unable to load your tasks. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (userData?.id) {
      setLoading(true);
      fetchTasks();
    }
  }, [userData?.id, filterRange]);

  const filteredTasks = tasks.filter((task) => {
    if (showFiltered === "true") {
      return task.status === 0 || task.status === 1; // Pending & In Progress only
    }
    if (filter === "all") return true;
    if (filter === "pending") return task.status === 0;
    if (filter === "inprogress") return task.status === 1;
    if (filter === "Yet to approved") return task.status === 2;
    if (filter === "completed") return task.status === 3;
    if (filter === "Rejected") return task.status === 4;
    return true;
  });

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
     
      {menuVisible && (
          <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 998,
              }}
            />
          </TouchableWithoutFeedback>
        )}

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={moderateScale(24)} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>My Tasks</Text>
          <Text style={styles.headerSubtitle}>
            {filteredTasks.length} tasks assigned to you
          </Text>
        </View>


        
       
        <View style={{ position: "relative", zIndex: 999 }}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setMenuVisible((prev) => !prev)}
            style={{
              padding: 6,
              borderRadius: 8,
              backgroundColor: menuVisible ? "#EEF2FF" : "transparent",
            }}
          >
            <IconButton
              icon="filter-variant"
              size={24}
              iconColor={menuVisible ? "#4F46E5" : "#1E293B"}
              onPress={() => setMenuVisible((prev) => !prev)}
            />
          </TouchableOpacity>

          {menuVisible && (
            <Animated.View
              entering={FadeIn.duration(150)}
              // entering={FadeIn.duration(150).springify()}
              exiting={FadeOut.duration(150)}
              style={styles.dropdownMenu}
            >
              {[
                { key: "all", label: "All" },
                { key: "pending", label: "Pending" },
                { key: "inprogress", label: "In Progress" },
                { key: "yet_to_approved", label: "Yet to be Approved" },
                { key: "Rejected", label: "Rejected" },
                { key: "completed", label: "Completed" },
              ].map((item) => {
                const isSelected = filter === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    activeOpacity={0.8}
                    onPress={() => {
                      setFilter(item.key as any);
                      setMenuVisible(false);
                    }}
                    style={[
                      styles.dropdownItem,
                      isSelected && styles.dropdownItemSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        isSelected && styles.dropdownItemTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </Animated.View>
          )}
        </View>

          {/* <Menu
            visible={menuVisible}
            anchor={
              <IconButton
                icon="filter-variant"
                size={24}
                // onPress={() => setMenuVisible(true)}
                onPress={() => setMenuVisible((prev) => !prev)}
                // onPress={function() { setMenuVisible(prev => !prev); }}
                // onPress={() => setMenuVisible(!menuVisible)}
                iconColor="#1E293B"
              />

            }
            onDismiss={() => setMenuVisible(false)}
            contentStyle={{
              backgroundColor: "#ffffff",
              borderRadius: 12,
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
              // { key: "Yet to approved", label: "Yet to be approved" },
              { key: "yet_to_approved", label: "Yet to be approved" },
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
          </Menu> */}
        
      </View>
      

      {/* 🔹 Date Range Filter Tabs */}
      <View style={styles.filterTabs}>
        {["today", "last7", "last30", "all"].map((range) => {
          const isActive = filterRange === range;
          return (
            <TouchableOpacity
              key={range}
              style={[styles.filterButton1, isActive && styles.activeFilter1]}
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

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E90FF" />
          <Text style={styles.loadingText}>Loading your tasks...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          renderItem={({ item }) => (
            <TaskItem
              item={item}
              onStatusUpdate={(id, status) => {
                setTasks((prev) =>
                  prev.map((t) => (t.task_id === id ? { ...t, status } : t))
                );
              }}
              showToast={showToast}
            />
          )}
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
                fetchTasks();
              }}
            />
          }
          ListEmptyComponent={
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
          }
        />
      )}

      <ToastMessage
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </View>
  );
};

export default Tasks;

const styles = StyleSheet.create({

dropdownMenu: {
    position: "absolute",
    top: 50,
    right: 0,
    width: 180,
    backgroundColor: "#ffffff",
    borderRadius: 4,
    paddingVertical: 6,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    zIndex: 999,
  },
  dropdownItem: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 0,
    marginVertical: 0,
  },
  dropdownItemSelected: {
    backgroundColor: "#dde2ecff",
    // backgroundColor: "#EEF2FF",
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#1E293B",
    fontWeight: "500",
  },
  dropdownItemTextSelected: {
    color: "#4F46E5",
    fontWeight: "700",
  },



  container: { 
    flex: 1, 
    backgroundColor: "#f5f5f5" 
  },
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
  filterTabs: {
  flexDirection: "row",
  justifyContent: "space-around",
  paddingVertical: 10,
  backgroundColor: "#fff",
},


filterButton1: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: "#E2E8F0",
},

activeFilter1: {
  backgroundColor: "#1E40AF",
},
filterText: {
  color: "#1E293B",
  fontWeight: "500",
  fontSize: 14,
},
activeFilterText: {
  color: "#fff",
},


  backButton: { padding: scale(4) },
  headerCenter: { flex: 1, marginLeft: scale(8) },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: { 
    fontSize: moderateScale(12), 
    color: "#666" 
  },
  listContainer: { 
    padding: scale(15) 
  },
  taskItem: {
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
  statusBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(12),
  },
  statusText: { 
    color: "#fff", 
    fontSize: moderateScale(12), 
    fontWeight: "500" 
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
    marginBottom: verticalScale(5) 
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
    flex: 1 
  },
  collapsedFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(5),
  },
  collapsedText: { 
    fontSize: moderateScale(12), 
    color: "#666" 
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
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  activeFilter: { 
    backgroundColor: "#e0e0e0" 
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },
  emptyText: {
    fontSize: moderateScale(16),
    color: "#666",
    marginTop: verticalScale(12),
    textAlign: "center",
  },
  startButton: {
    marginTop: verticalScale(15),
    backgroundColor: "#1E90FF",
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(8),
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
  notesButton: {
    marginTop: verticalScale(10),
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(10),
    backgroundColor: "#F1F5F9",
    borderRadius: moderateScale(6),
    alignSelf: "flex-start",
  },
  notesButtonText: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#1E293B",
  },
  notesContainer: {
    marginTop: verticalScale(8),
    backgroundColor: "#F8FAFC",
    padding: scale(10),
    borderRadius: moderateScale(6),
  },
  noteText: {
    fontSize: moderateScale(13),
    color: "#374151",
    marginBottom: verticalScale(4),
  },
});