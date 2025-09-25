// import {
//   StyleSheet,
//   Text,
//   View,
//   FlatList,
//   TouchableOpacity,
//   StatusBar,
//   ActivityIndicator,
//   SafeAreaView,
// } from "react-native";
// import React, { useEffect, useState } from "react";
// import { useLocalSearchParams, router } from "expo-router";
// import apiClient from "@/lib/apiClient";
// import { ArrowLeft, Search, Filter } from "lucide-react-native";
// import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";

// interface Task {
//   task_id: number;
//   model_id: string;
//   machine_id: number;
//   machine_name: string;
//   service_name: string;
//   assigned_to: number;
//   username: string;
//   description: string;
//   status: number;
//   date: string;
//   assigned_at: string;
// }

// const MachineWiseTask = () => {
//   const params = useLocalSearchParams();
//   const {
//     model_id,
//     machine_name,
//     status,
//     assigned_to,
//     description,
//     assigned_at,
//   } = params;

//   const [tasks, setTasks] = useState<Task[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [filter, setFilter] = useState<
//     "all" | "pending" | "inprogress" | "completed"
//   >("all");

//   const fetchTasks = async () => {
//     try {
//       const res = await apiClient.get("maintenance/fetch-item/machine_task");
//       const allTasks: Task[] = res.data;
//       let filtered = [...allTasks];

//       if (model_id)
//         filtered = filtered.filter((task) => task.model_id === model_id);
//       if (machine_name && typeof machine_name === "string")
//         filtered = filtered.filter((task) =>
//           task.machine_name?.toLowerCase().includes(machine_name.toLowerCase())
//         );
//       if (status !== undefined)
//         filtered = filtered.filter((task) => task.status === Number(status));
//       if (assigned_to !== undefined)
//         filtered = filtered.filter(
//           (task) => task.assigned_to === Number(assigned_to)
//         );
//       if (description && typeof description === "string")
//         filtered = filtered.filter((task) =>
//           task.description?.toLowerCase().includes(description.toLowerCase())
//         );
//       if (assigned_at && !isNaN(Date.parse(assigned_at as string)))
//         filtered = filtered.filter(
//           (task) =>
//             new Date(task.assigned_at).toLocaleDateString() ===
//             new Date(assigned_at as string).toLocaleDateString()
//         );

//       setTasks(filtered);
//       Toast.show({
//         type: "success",
//         text1: "Tasks loaded",
//         text2: `Fetched ${filtered.length} tasks.`,
//       });
//     } catch (error) {
//       Toast.show({
//         type: "error",
//         text1: "Fetch Failed",
//         text2: "Failed to load tasks.",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchTasks();
//   }, []);

//   const getStatusInfo = (status: number) => {
//     switch (status) {
//       case 0:
//         return { text: "Pending", color: "#FFA500" };
//       case 1:
//         return { text: "In Progress", color: "#1E90FF" };
//       case 2:
//         return { text: "Completed", color: "#32CD32" };
//       case 3:
//         return { text: "Yet to be approved", color: "#A9A9A9" };
//       default:
//         return { text: "Unknown", color: "#A9A9A9" };
//     }
//   };

//   const filteredTasks = tasks.filter((task) => {
//     if (filter === "all") return true;
//     if (filter === "pending") return task.status === 0;
//     if (filter === "inprogress") return task.status === 1;
//     if (filter === "completed") return task.status === 2;
//     return true;
//   });

//   const TaskItem = ({ item }: { item: Task }) => {
//     const statusInfo = getStatusInfo(item.status);
//     const [expanded, setExpanded] = useState(false);

//     return (
//       <TouchableOpacity
//         style={styles.taskItem}
//         onPress={() => setExpanded(!expanded)}
//         activeOpacity={0.8}
//       >
//         <View style={styles.taskHeader}>
//           <View>
//             <Text style={styles.machineName}>{item.machine_name}</Text>
//             {/* <Text style={styles.taskId}>Task ID: {item.task_id}</Text> */}
//           </View>
//           <View
//             style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}
//           >
//             <Text style={styles.statusText}>{statusInfo.text}</Text>
//           </View>
//         </View>

//         <Text
//           style={styles.description}
//           numberOfLines={expanded ? undefined : 2}
//         >
//           {item.description || "No description provided"}
//         </Text>

//         {expanded && (
//           <View style={styles.expandedContent}>
//             <View style={styles.detailsRow}>
//               <Text style={styles.detailLabel}>Assigned To:</Text>
//               <Text style={styles.detailValue}>{item.username}</Text>
//             </View>
//             <View style={styles.detailsRow}>
//               <Text style={styles.detailLabel}>Service:</Text>
//               <Text style={styles.detailValue}>{item.service_name}</Text>
//             </View>
//             <View style={styles.detailsRow}>
//               <Text style={styles.detailLabel}>Date:</Text>
//               <Text style={styles.detailValue}>{item.date}</Text>
//             </View>
//             <View style={styles.detailsRow}>
//               <Text style={styles.detailLabel}>Assigned At:</Text>
//               <Text style={styles.detailValue}>
//                 {new Date(item.assigned_at).toLocaleString()}
//               </Text>
//             </View>
//             <View style={styles.detailsRow}>
//               <Text style={styles.detailLabel}>Model ID:</Text>
//               <Text style={styles.detailValue}>{item.model_id}</Text>
//             </View>
//           </View>
//         )}

//         {!expanded && (
//           <View style={styles.collapsedFooter}>
//             <Text style={styles.collapsedText}>{item.service_name}</Text>
//             <Text style={styles.collapsedText}>{item.date}</Text>
//           </View>
//         )}
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar backgroundColor="#fff" barStyle="dark-content" />
//       <View style={styles.header}>
//         <TouchableOpacity
//           style={styles.backButton}
//           onPress={() => router.back()}
//         >
//           <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
//         </TouchableOpacity>
//         <View style={styles.headerCenter}>
//           <Text style={styles.headerTitle}>Machine Wise Tasks</Text>
//           <Text style={styles.headerSubtitle}>Inspection Dashboard</Text>
//         </View>
//         <View style={styles.headerActions}>
//           <TouchableOpacity style={styles.headerAction}>
//             <Search size={20} color="#64748B" strokeWidth={2} />
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.headerAction}>
//             <Filter size={20} color="#64748B" strokeWidth={2} />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {loading ? (
//         <ActivityIndicator size="large" style={{ marginTop: 20 }} />
//       ) : error ? (
//         <View style={styles.errorContainer}>
//           <Text style={styles.errorText}>{error}</Text>
//           <TouchableOpacity style={styles.retryButton} onPress={fetchTasks}>
//             <Text style={styles.retryButtonText}>Retry</Text>
//           </TouchableOpacity>
//         </View>
//       ) : filteredTasks.length > 0 ? (
//         <FlatList
//           data={filteredTasks}
//           renderItem={({ item }) => <TaskItem item={item} />}
//           keyExtractor={(item) => item.task_id.toString()}
//           contentContainerStyle={styles.listContainer}
//         />
//       ) : (
//         <View style={styles.emptyContainer}>
//           <Text style={styles.emptyText}>No tasks found</Text>
//         </View>
//       )}

//       <View style={styles.filters}>
//         {["all", "pending", "inprogress", "completed"].map((type) => (
//           <TouchableOpacity
//             key={type}
//             style={[
//               styles.filterButton,
//               filter === type && styles.activeFilter,
//             ]}
//             onPress={() => setFilter(type as typeof filter)}
//           >
//             <Text style={styles.collapsedText}>
//               {type.charAt(0).toUpperCase() + type.slice(1)}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </View>
//       <Toast
//         config={{
//           success: (props) => (
//             <BaseToast
//               {...props}
//               style={{ borderLeftColor: "#10B981" }}
//               text1Style={{ fontSize: 16, fontWeight: "600" }}
//               text2Style={{ fontSize: 14 }}
//             />
//           ),
//           error: (props) => (
//             <ErrorToast
//               {...props}
//               style={{ borderLeftColor: "#EF4444" }}
//               text1Style={{ fontSize: 16, fontWeight: "600" }}
//               text2Style={{ fontSize: 14 }}
//             />
//           ),
//         }}
//       />
//     </SafeAreaView>
//   );
// };

// export default MachineWiseTask;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f5f5f5",
//   },
//   content: {
//     flex: 1,
//   },
//   errorContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingTop: 50,
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e0e0e0",
//   },
//   backButton: {
//     padding: 4,
//   },
//   headerCenter: {
//     flex: 1,
//     marginLeft: 8,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#333",
//   },
//   headerSubtitle: {
//     fontSize: 12,
//     color: "#666",
//   },
//   headerActions: {
//     flexDirection: "row",
//   },
//   headerAction: {
//     padding: 8,
//     marginLeft: 4,
//   },
//   listContainer: {
//     padding: 15,
//   },
//   taskItem: {
//     backgroundColor: "#fff",
//     borderRadius: 10,
//     padding: 15,
//     marginBottom: 15,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   taskHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 10,
//   },
//   machineName: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#333",
//   },
//   taskId: {
//     fontSize: 12,
//     color: "#777",
//     marginTop: 2,
//   },
//   statusBadge: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   statusText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "500",
//   },
//   description: {
//     fontSize: 14,
//     color: "#555",
//     marginBottom: 12,
//   },
//   expandedContent: {
//     marginTop: 10,
//     borderTopWidth: 1,
//     borderTopColor: "#eee",
//     paddingTop: 10,
//   },
//   detailsRow: {
//     flexDirection: "row",
//     marginBottom: 5,
//   },
//   detailLabel: {
//     fontSize: 13,
//     color: "#666",
//     width: 100,
//     fontWeight: "500",
//   },
//   detailValue: {
//     fontSize: 13,
//     color: "#333",
//     flex: 1,
//   },
//   collapsedFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 5,
//   },
//   collapsedText: {
//     fontSize: 12,
//     color: "#666",
//   },
//   filters: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     padding: 15,
//     paddingBottom: 24,
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderTopColor: "#e0e0e0",
//   },
//   filterButton: {
//     padding: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#e0e0e0",
//   },
//   activeFilter: {
//     backgroundColor: "#e0e0e0",
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   emptyText: {
//     fontSize: 16,
//     color: "#666",
//   },
//   errorText: {
//     color: "red",
//     textAlign: "center",
//     marginTop: 20,
//   },
//   retryButton: {
//     marginTop: 20,
//     backgroundColor: "#1E90FF",
//     padding: 10,
//     borderRadius: 5,
//     alignSelf: "center",
//   },
//   retryButtonText: {
//     color: "white",
//   },
// });

import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import apiClient from "@/lib/apiClient";
import { ArrowLeft, Search, Filter } from "lucide-react-native";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { IconButton, Menu } from "react-native-paper";
import { scale, verticalScale, moderateScale } from "@/utils/responsive";
import { ClipboardList, CheckCircle2 } from "lucide-react-native";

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

  const [filter, setFilter] = useState<
    | "all"
    | "pending"
    | "inprogress"
    | "Yet to approved"
    | "Rejected"
    | "completed"
  >("all");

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
      Toast.show({
        type: "success",
        text1: "Tasks loaded",
        text2: `Fetched ${filtered.length} tasks.`,
      });
    } catch (err) {
      setError("Failed to load tasks.");
      Toast.show({
        type: "error",
        text1: "Fetch Failed",
        text2: "Failed to load tasks.",
      });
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

  <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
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
        {/* <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Machine Wise Tasks</Text>
          <Text style={styles.headerSubtitle}>Inspection Dashboard</Text>
        </View> */}
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Machine Wise Tasks</Text>
          <Text style={styles.headerSubtitle}>
            {filteredTasks.length} Inspection Dashboard
          </Text>
        </View>

        {/* Filter Icon with Menu */}
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <IconButton
              icon="filter-variant"
              iconColor="#1E293B"
              size={24}
              onPress={() => setMenuVisible(true)}
            />
          }
          contentStyle={{
            backgroundColor: "#4f4f4f",
            borderRadius: 12,
            paddingVertical: 4,
            elevation: 6, // Android shadow
            shadowColor: "#000", // iOS shadow
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 6,
          }}
        >
          <Menu.Item
            onPress={() => {
              setMenuVisible(false);
              setFilter("all");
            }}
            title="All"
            titleStyle={{ fontSize: 14, fontWeight: "500" }}
          />
          <Menu.Item
            onPress={() => {
              setMenuVisible(false);
              setFilter("pending");
            }}
            title="Pending"
            titleStyle={{ fontSize: 14, fontWeight: "500" }}
          />
          <Menu.Item
            onPress={() => {
              setMenuVisible(false);
              setFilter("inprogress");
            }}
            title="In Progress"
            titleStyle={{ fontSize: 14, fontWeight: "500" }}
          />
          <Menu.Item
            onPress={() => {
              setMenuVisible(false);
              setFilter("Yet to approved");
            }}
            title="Yet to be approved"
            titleStyle={{ fontSize: 14, fontWeight: "500" }}
          />
          <Menu.Item
            onPress={() => {
              setMenuVisible(false);
              setFilter("Rejected");
            }}
            title="Rejected"
            titleStyle={{ fontSize: 14, fontWeight: "500" }}
          />
          <Menu.Item
            onPress={() => {
              setMenuVisible(false);
              setFilter("completed");
            }}
            title="Completed"
            titleStyle={{ fontSize: 14, fontWeight: "500" }}
          />
        </Menu>

        {/* <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerAction}>
            <Search size={20} color="#64748B" strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerAction}>
            <Filter size={20} color="#64748B" strokeWidth={2} />
          </TouchableOpacity>
        </View> */}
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

      {/* <View style={styles.filters}>
        {["all", "pending", "inprogress", "completed"].map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterButton,
              filter === type && styles.activeFilter,
            ]}
            onPress={() => setFilter(type as typeof filter)}
          >
            <Text style={styles.collapsedText}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View> */}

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
    padding: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 30,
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
    paddingBottom: 24,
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
