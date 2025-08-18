// import {
//   StyleSheet,
//   Text,
//   View,
//   FlatList,
//   TouchableOpacity,
//   StatusBar,
//   ActivityIndicator,
//   RefreshControl, 
// } from "react-native";
// import React, { useEffect, useState } from "react";
// import apiClient from "@/lib/apiClient";
// import { useAuthStore } from "@/store/useAuthStore";
// import { ArrowLeft, Search, Filter } from "lucide-react-native";
// import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
// import { router } from "expo-router";


// interface Task {
//   task_id: number;
//   asset_master_id: number;
//   assigned_to: number;
//   assigned_at: string;
//   description: string;
//   is_active: boolean;
//   is_scheduled: boolean;
//   maintanence_type: number;
//   machine_name: string;
//   date: string;
//   status: number;
//   username: string;
//   service_name: string;
// }

// const formatDate = (dateString: string) => {
//   const date = new Date(dateString);
//   const day = date.getDate().toString().padStart(2, "0");
//   const month = (date.getMonth() + 1).toString().padStart(2, "0");
//   const year = date.getFullYear();
//   return `${day}-${month}-${year}`;
// };

// const TaskItem = ({
//   item,
// }: {
//   item: Task;
// }) => {
//   const [expanded, setExpanded] = useState(false);

//   const getStatusInfo = () => {
//     switch (item.status) {
//       case 0:
//         return { text: "Pending", color: "#d45f3eff" };
//       case 1:
//         return { text: "In Progress", color: "#1E90FF" };
//       case 2:
//         return { text: "Yet to be approved", color: "#FFA500" };
//       case 3:  
//         return { text: "Completed", color: "#32CD32" };
//       default:
//         return { text: "Unknown", color: "#A9A9A9" };
//     }
//   };

//   const handleStart = () => {
//     // Navigate to scanner with task information
//     router.push({
//       pathname: '/scan-result',
//       params: {
//         taskId: item.task_id.toString(),
//         machineId: item.machine_name,
//         assetMasterId: item.asset_master_id.toString(),
//         taskDescription: item.description,
//       }
//     });
//   };

//   const statusInfo = getStatusInfo();

//   return (
//     <TouchableOpacity
//       style={styles.taskItem}
//       onPress={() => setExpanded(!expanded)}
//       activeOpacity={0.8}
//     >
//       <View style={styles.taskHeader}>
//         <View>
//           <Text style={styles.machineName}>{item.machine_name}</Text>
//           {/* <Text style={styles.taskId}>Task ID: {item.task_id}</Text> */}
//         </View>
//         <View
//           style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}
//         >
//           <Text style={styles.statusText}>{statusInfo.text}</Text>
//         </View>
//       </View>

//       <Text style={styles.description} numberOfLines={expanded ? undefined : 2}>
//         {item.description || "No description provided"}
//       </Text>

//       {expanded && (
//         <View style={styles.expandedContent}>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Assigned To:</Text>
//             <Text style={styles.detailValue}>{item.username}</Text>
//           </View>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Service:</Text>
//             <Text style={styles.detailValue}>{item.service_name}</Text>
//           </View>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Date:</Text>
//             <Text style={styles.detailValue}>{formatDate(item.date)}</Text>
//           </View>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Assigned At:</Text>
//             <Text style={styles.detailValue}>
//               {new Date(item.assigned_at).toLocaleString()}
//             </Text>
//           </View>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Model:</Text>
//             <Text style={styles.detailValue}>{item.machine_name}</Text>
//           </View>

//           {item.status <= 1 && (
//             <TouchableOpacity
//               style={styles.startButton}
//               onPress={handleStart}
//               activeOpacity={0.8}
//             >
//               <Text style={styles.startButtonText}>
//                 {item.status === 0 ? 'Start Task' : 'Resume Task'}
//               </Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       )}

//       {!expanded && (
//         <View style={styles.collapsedFooter}>
//           <Text style={styles.collapsedText}>{item.service_name}</Text>
//           <Text style={styles.collapsedText}>{formatDate(item.date)}</Text>
//         </View>
//       )}
//     </TouchableOpacity>
//   );
// };

// const Tasks = () => {
//   const [tasks, setTasks] = useState<Task[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [refreshing, setRefreshing] = useState(false);
//   const [filter, setFilter] = useState<
//     "all" | "pending" | "inprogress"  | "completed"
//   >("all");
//   const { userData } = useAuthStore();

//   console.log('111tasks------');
//   console.log(tasks,'tasks------');
  
//   const fetchTasks = async () => {
//     try {
//       const res = await apiClient.post("maintenance/fetch-item/task_by_user", {
//         user_id: userData?.id,
//       });
//       console.log(res.data,'res.data------');
      
//       setTasks(res.data);

//       Toast.show({
//         type: "success",
//         text1: "Tasks Loaded",
//         text2: `${res.data.length} task(s) fetched successfully.`,
//       });
//     } catch (error) {
//       Toast.show({
//         type: "error",
//         text1: "Fetch Failed",
//         text2: "Unable to load your tasks. Please try again.",
//       });
//     } finally {
//       setLoading(false);
//       setRefreshing(false); 
//     }
//   };

//   useEffect(() => {
//     if (userData?.id) fetchTasks();
//   }, [userData?.id]);

//   const filteredTasks = tasks.filter((task) => {
//     if (filter === "all") return true;
//     if (filter === "pending") return task.status === 0;
//     if (filter === "inprogress") return task.status === 1;
//     if (filter === "completed") return task.status === 3;
//     return true;
//   });

//   return (
//   <View style={styles.container}>
//     <StatusBar backgroundColor="#fff" barStyle="dark-content" />

//     {/* Header */}
//     <View style={styles.header}>
//       <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
//         <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
//       </TouchableOpacity>
//       <View style={styles.headerCenter}>
//         <Text style={styles.headerTitle}>My Tasks</Text>
//         <Text style={styles.headerSubtitle}>
//           {filteredTasks.length} tasks assigned to you
//         </Text>
//       </View>
//       {/* <View style={styles.headerActions}>
//         <TouchableOpacity style={styles.headerAction}>
//           <Search size={20} color="#64748B" />
//         </TouchableOpacity>
//         <TouchableOpacity style={styles.headerAction}>
//           <Filter size={20} color="#64748B" />
//         </TouchableOpacity>
//       </View> */}
//     </View>

//     {/* Task List */}
//     <FlatList
//       data={filteredTasks}
//       renderItem={({ item }) => <TaskItem item={item} />}
//       keyExtractor={(item) => item.task_id.toString()}
//       contentContainerStyle={[
//         styles.listContainer,
//         filteredTasks.length === 0 && { flex: 1 },
//       ]}
//       refreshControl={
//         <RefreshControl refreshing={refreshing} onRefresh={() => {
//           setRefreshing(true);
//           fetchTasks();
//         }} />
//       }
//       ListEmptyComponent={
//         loading ? (
//           <View style={styles.loadingContainer}>
//             <ActivityIndicator size="large" color="#1E90FF" />
//             <Text style={styles.loadingText}>Loading your tasks...</Text>
//           </View>
//         ) : (
//           <View style={styles.emptyContainer}>
//             <Text style={styles.emptyText}>No tasks assigned to you</Text>
//           </View>
//         )
//       }
//     />

//     {/* Filters */}
//     <View style={styles.filters}>
//       {["all", "pending", "inprogress","completed"].map((type) => (
//         <TouchableOpacity
//           key={type}
//           style={[
//             styles.filterButton,
//             filter === type && styles.activeFilter,
//           ]}
//           onPress={() => setFilter(type as typeof filter)}
//         >
//           <Text>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
//         </TouchableOpacity>
//       ))}
//     </View>

//     {/* Toasts */}
//     <Toast
//       config={{
//         success: (props) => (
//           <BaseToast
//             {...props}
//             style={{ borderLeftColor: "#10B981" }}
//             text1Style={{ fontWeight: "bold" }}
//             text2Style={{ fontSize: 13 }}
//           />
//         ),
//         error: (props) => (
//           <ErrorToast
//             {...props}
//             style={{ borderLeftColor: "#EF4444" }}
//             text1Style={{ fontWeight: "bold" }}
//             text2Style={{ fontSize: 13 }}
//           />
//         ),
//       }}
//     />
//   </View>
// );
// };

// export default Tasks;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f5f5f5",
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingTop: 30,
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
//   errorContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   errorText: {
//     color: "red",
//     textAlign: "center",
//   },
//   retryButton: {
//     marginTop: 20,
//     backgroundColor: "#1E90FF",
//     padding: 10,
//     borderRadius: 5,
//   },
//   retryButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   startButton: {
//     marginTop: 15,
//     backgroundColor: "#1E90FF",
//     paddingVertical: 10,
//     borderRadius: 8,
//     alignItems: "center",
//   },
//   startButtonText: {
//     color: "#fff",
//     fontWeight: "bold",
//     fontSize: 14,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//   },
//   loadingText: {
//     marginTop: 16,
//     fontSize: 16,
//     color: "#64748B",
//     fontWeight: "500",
//   },
// });
// import {
//   StyleSheet,
//   Text,
//   View,
//   FlatList,
//   TouchableOpacity,
//   StatusBar,
//   ActivityIndicator,
//   RefreshControl,
// } from "react-native";
// import React, { useEffect, useState } from "react";
// import apiClient from "@/lib/apiClient";
// import { useAuthStore } from "@/store/useAuthStore";
// import { ArrowLeft } from "lucide-react-native";
// import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
// import { router } from "expo-router";
// import {
//   scale,
//   verticalScale,
//   moderateScale,
//   SCREEN_WIDTH,
//   SCREEN_HEIGHT,
// } from "@/utils/responsive";

// interface Task {
//   task_id: number;
//   asset_master_id: number;
//   assigned_to: number;
//   assigned_at: string;
//   description: string;
//   is_active: boolean;
//   is_scheduled: boolean;
//   maintanence_type: number;
//   machine_name: string;
//   date: string;
//   status: number;
//   username: string;
//   service_name: string;
// }

// const formatDate = (dateString: string) => {
//   const date = new Date(dateString);
//   const day = date.getDate().toString().padStart(2, "0");
//   const month = (date.getMonth() + 1).toString().padStart(2, "0");
//   const year = date.getFullYear();
//   return `${day}-${month}-${year}`;
// };

// const TaskItem = ({ item }: { item: Task }) => {
//   const [expanded, setExpanded] = useState(false);

//   const getStatusInfo = () => {
//     switch (item.status) {
//       case 0:
//         return { text: "Pending", color: "#d45f3eff" };
//       case 1:
//         return { text: "In Progress", color: "#1E90FF" };
//       case 2:
//         return { text: "Yet to be approved", color: "#FFA500" };
//       case 3:
//         return { text: "Completed", color: "#32CD32" };
//       default:
//         return { text: "Unknown", color: "#A9A9A9" };
//     }
//   };

//   const handleStart = () => {
//     router.push({
//       pathname: "/scan-result",
//       params: {
//         taskId: item.task_id.toString(),
//         machineId: item.machine_name,
//         assetMasterId: item.asset_master_id.toString(),
//         taskDescription: item.description,
//       },
//     });
//   };

//   const statusInfo = getStatusInfo();

//   return (
//     <TouchableOpacity
//       style={styles.taskItem}
//       onPress={() => setExpanded(!expanded)}
//       activeOpacity={0.8}
//     >
//       <View style={styles.taskHeader}>
//         <View>
//           <Text style={styles.machineName}>{item.machine_name}</Text>
//         </View>
//         <View
//           style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}
//         >
//           <Text style={styles.statusText}>{statusInfo.text}</Text>
//         </View>
//       </View>

//       <Text style={styles.description} numberOfLines={expanded ? undefined : 2}>
//         {item.description || "No description provided"}
//       </Text>

//       {expanded && (
//         <View style={styles.expandedContent}>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Assigned To:</Text>
//             <Text style={styles.detailValue}>{item.username}</Text>
//           </View>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Service:</Text>
//             <Text style={styles.detailValue}>{item.service_name}</Text>
//           </View>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Date:</Text>
//             <Text style={styles.detailValue}>{formatDate(item.date)}</Text>
//           </View>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Assigned At:</Text>
//             <Text style={styles.detailValue}>
//               {new Date(item.assigned_at).toLocaleString()}
//             </Text>
//           </View>
//           <View style={styles.detailsRow}>
//             <Text style={styles.detailLabel}>Model:</Text>
//             <Text style={styles.detailValue}>{item.machine_name}</Text>
//           </View>

//           {item.status <= 1 && (
//             <TouchableOpacity
//               style={styles.startButton}
//               onPress={handleStart}
//               activeOpacity={0.8}
//             >
//               <Text style={styles.startButtonText}>
//                 {item.status === 0 ? "Start Task" : "Resume Task"}
//               </Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       )}

//       {!expanded && (
//         <View style={styles.collapsedFooter}>
//           <Text style={styles.collapsedText}>{item.service_name}</Text>
//           <Text style={styles.collapsedText}>{formatDate(item.date)}</Text>
//         </View>
//       )}
//     </TouchableOpacity>
//   );
// };

// const Tasks = () => {
//   const [tasks, setTasks] = useState<Task[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [filter, setFilter] = useState<
//     "all" | "pending" | "inprogress" | "completed"
//   >("all");
//   const { userData } = useAuthStore();

//   const fetchTasks = async () => {
//     try {
//       const res = await apiClient.post("maintenance/fetch-item/task_by_user", {
//         user_id: userData?.id,
//       });
//       setTasks(res.data);
//       Toast.show({
//         type: "success",
//         text1: "Tasks Loaded",
//         text2: `${res.data.length} task(s) fetched successfully.`,
//       });
//     } catch {
//       Toast.show({
//         type: "error",
//         text1: "Fetch Failed",
//         text2: "Unable to load your tasks. Please try again.",
//       });
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   useEffect(() => {
//     if (userData?.id) fetchTasks();
//   }, [userData?.id]);

//   const filteredTasks = tasks.filter((task) => {
//     if (filter === "all") return true;
//     if (filter === "pending") return task.status === 0;
//     if (filter === "inprogress") return task.status === 1;
//     if (filter === "completed") return task.status === 3;
//     return true;
//   });

//   return (
//     <View style={styles.container}>
//       <StatusBar backgroundColor="#fff" barStyle="dark-content" />

//       <View style={styles.header}>
//         <TouchableOpacity
//           style={styles.backButton}
//           onPress={() => router.back()}
//         >
//           <ArrowLeft size={moderateScale(24)} color="#1E293B" strokeWidth={2} />
//         </TouchableOpacity>
//         <View style={styles.headerCenter}>
//           <Text style={styles.headerTitle}>My Tasks</Text>
//           <Text style={styles.headerSubtitle}>
//             {filteredTasks.length} tasks assigned to you
//           </Text>
//         </View>
//       </View>

//       <FlatList
//         data={filteredTasks}
//         renderItem={({ item }) => <TaskItem item={item} />}
//         keyExtractor={(item) => item.task_id.toString()}
//         contentContainerStyle={[
//           styles.listContainer,
//           filteredTasks.length === 0 && { flex: 1 },
//         ]}
//         refreshControl={
//           <RefreshControl
//             refreshing={refreshing}
//             onRefresh={() => {
//               setRefreshing(true);
//               fetchTasks();
//             }}
//           />
//         }
//         ListEmptyComponent={
//           loading ? (
//             <View style={styles.loadingContainer}>
//               <ActivityIndicator size="large" color="#1E90FF" />
//               <Text style={styles.loadingText}>Loading your tasks...</Text>
//             </View>
//           ) : (
//             <View style={styles.emptyContainer}>
//               <Text style={styles.emptyText}>No tasks assigned to you</Text>
//             </View>
//           )
//         }
//       />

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
//             <Text style={{ fontSize: moderateScale(12) }}>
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
//               text1Style={{ fontWeight: "bold" }}
//               text2Style={{ fontSize: moderateScale(13) }}
//             />
//           ),
//           error: (props) => (
//             <ErrorToast
//               {...props}
//               style={{ borderLeftColor: "#EF4444" }}
//               text1Style={{ fontWeight: "bold" }}
//               text2Style={{ fontSize: moderateScale(13) }}
//             />
//           ),
//         }}
//       />
//     </View>
//   );
// };

// export default Tasks;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f5f5f5",
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingTop: verticalScale(30),
//     paddingHorizontal: scale(16),
//     paddingVertical: verticalScale(14),
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e0e0e0",
//   },
//   backButton: {
//     padding: scale(4),
//   },
//   headerCenter: {
//     flex: 1,
//     marginLeft: scale(8),
//   },
//   headerTitle: {
//     fontSize: moderateScale(20),
//     fontWeight: "bold",
//     color: "#333",
//   },
//   headerSubtitle: {
//     fontSize: moderateScale(12),
//     color: "#666",
//   },
//   listContainer: {
//     padding: scale(15),
//   },
//   taskItem: {
//     backgroundColor: "#fff",
//     borderRadius: moderateScale(10),
//     padding: scale(15),
//     marginBottom: verticalScale(15),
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
//     marginBottom: verticalScale(10),
//   },
//   machineName: {
//     fontSize: moderateScale(16),
//     fontWeight: "600",
//     color: "#333",
//   },
//   statusBadge: {
//     paddingHorizontal: scale(10),
//     paddingVertical: verticalScale(4),
//     borderRadius: moderateScale(12),
//   },
//   statusText: {
//     color: "#fff",
//     fontSize: moderateScale(12),
//     fontWeight: "500",
//   },
//   description: {
//     fontSize: moderateScale(14),
//     color: "#555",
//     marginBottom: verticalScale(12),
//   },
//   expandedContent: {
//     marginTop: verticalScale(10),
//     borderTopWidth: 1,
//     borderTopColor: "#eee",
//     paddingTop: verticalScale(10),
//   },
//   detailsRow: {
//     flexDirection: "row",
//     marginBottom: verticalScale(5),
//   },
//   detailLabel: {
//     fontSize: moderateScale(13),
//     color: "#666",
//     width: scale(100),
//     fontWeight: "500",
//   },
//   detailValue: {
//     fontSize: moderateScale(13),
//     color: "#333",
//     flex: 1,
//   },
//   collapsedFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: verticalScale(5),
//   },
//   collapsedText: {
//     fontSize: moderateScale(12),
//     color: "#666",
//   },
//   filters: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     padding: scale(15),
//     paddingBottom: verticalScale(24),
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderTopColor: "#e0e0e0",
//   },
//   filterButton: {
//     padding: scale(8),
//     borderRadius: moderateScale(8),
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
//     fontSize: moderateScale(16),
//     color: "#666",
//   },
//   startButton: {
//     marginTop: verticalScale(15),
//     backgroundColor: "#1E90FF",
//     paddingVertical: verticalScale(10),
//     borderRadius: moderateScale(8),
//     alignItems: "center",
//   },
//   startButtonText: {
//     color: "#fff",
//     fontWeight: "bold",
//     fontSize: moderateScale(14),
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//   },
//   loadingText: {
//     marginTop: verticalScale(16),
//     fontSize: moderateScale(16),
//     color: "#64748B",
//     fontWeight: "500",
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
  RefreshControl,
} from "react-native";
import React, { useEffect, useState } from "react";
import apiClient from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { ArrowLeft } from "lucide-react-native";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { router } from "expo-router";
import {
  scale,
  verticalScale,
  moderateScale,
} from "@/utils/responsive";

import { useLocalSearchParams } from "expo-router";
import { ClipboardList, CheckCircle2 } from "lucide-react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";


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

const TaskItem = ({
  item,
  onStatusUpdate,
}: {
  item: Task;
  onStatusUpdate: (id: number, status: number) => void;
}) => {
  const [expanded, setExpanded] = useState(false);

  const getStatusInfo = () => {
    switch (item.status) {
      case 0:
        return { text: "Pending", color: "#d45f3eff" };
      case 1:
        return { text: "In Progress", color: "#1E90FF" };
      case 2:
        return { text: "Yet to be approved", color: "#FFA500" };
      case 3:
        return { text: "Completed", color: "#32CD32" };
      default:
        return { text: "Unknown", color: "#A9A9A9" };
    }
  };

  const handleStart = async () => {
    try {
      await apiClient.post("maintenance/upsert-item/starttask", {
        task_id: item.task_id,
        user_id: item.assigned_to,
      });

      onStatusUpdate(item.task_id, 1);

      Toast.show({
        type: "success",
        text1: "Task Started",
        text2: "Task status changed to In Progress",
      });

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
      Toast.show({
        type: "error",
        text1: "Failed to Start Task",
        text2: "Please try again later.",
      });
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
                {item.status === 0 ? "Start Task" : "Resume Task"}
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
  const [filter, setFilter] = useState<
    "all" | "pending" | "inprogress" | "completed"
  >("all");
  const { userData } = useAuthStore();
  const { showFiltered } = useLocalSearchParams<{ showFiltered?: string }>();

  useFocusEffect(
    useCallback(() => {
      setFilter("all");
    }, [])
  );

  const fetchTasks = async () => {
    try {
      const res = await apiClient.post("maintenance/fetch-item/task_by_user", {
        user_id: userData?.id,
      });
      setTasks(res.data);
      Toast.show({
        type: "success",
        text1: "Tasks Loaded",
        text2: `${res.data.length} task(s) fetched successfully.`,
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Fetch Failed",
        text2: "Unable to load your tasks. Please try again.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (userData?.id) fetchTasks();
  }, [userData?.id]);

  const filteredTasks = tasks.filter((task) => {
    if (showFiltered === "true") {
      return task.status === 0 || task.status === 1; // Pending & In Progress only
    }
    if (filter === "all") return true;
    if (filter === "pending") return task.status === 0;
    if (filter === "inprogress") return task.status === 1;
    if (filter === "completed") return task.status === 3;
    return true;
  });
  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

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
      </View>

      <FlatList
        data={filteredTasks}
        renderItem={({ item }) => (
          <TaskItem
            item={item}
            onStatusUpdate={(id, status) => {
              setTasks((prev) =>
                prev.map((t) =>
                  t.task_id === id ? { ...t, status } : t
                )
              );
            }}
          />
        )}
        keyExtractor={(item) => item.task_id.toString()}
        contentContainerStyle={[
          styles.listContainer,
          { flexGrow: 1 }, 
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
  loading ? (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#1E90FF" />
      <Text style={styles.loadingText}>Loading your tasks...</Text>
    </View>
  ) : (
    <View style={styles.emptyContainer}>
      <ClipboardList size={moderateScale(60)} color="#94A3B8" strokeWidth={1.5} />
      <Text style={styles.emptyText}>
        {showFiltered === "true"
          ? "No pending or in-progress tasks"
          : filter === "pending"
          ? "No pending tasks"
          : filter === "inprogress"
          ? "No tasks in progress"
          : filter === "completed"
          ? "No completed tasks"
          : "No tasks assigned to you"}
      </Text>
    </View>
  )
}


      />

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
            <Text style={{ fontSize: moderateScale(12) }}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Toast
        config={{
          success: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: "#10B981" }}
              text1Style={{ fontWeight: "bold" }}
              text2Style={{ fontSize: moderateScale(13) }}
            />
          ),
          error: (props) => (
            <ErrorToast
              {...props}
              style={{ borderLeftColor: "#EF4444" }}
              text1Style={{ fontWeight: "bold" }}
              text2Style={{ fontSize: moderateScale(13) }}
            />
          ),
        }}
      />
    </View>
  );
};

export default Tasks;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: verticalScale(30),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: { padding: scale(4) },
  headerCenter: { flex: 1, marginLeft: scale(8) },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: { fontSize: moderateScale(12), color: "#666" },
  listContainer: { padding: scale(15) },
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
    borderRadius: moderateScale(12),
  },
  statusText: { color: "#fff", fontSize: moderateScale(12), fontWeight: "500" },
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
  detailsRow: { flexDirection: "row", marginBottom: verticalScale(5) },
  detailLabel: {
    fontSize: moderateScale(13),
    color: "#666",
    width: scale(100),
    fontWeight: "500",
  },
  detailValue: { fontSize: moderateScale(13), color: "#333", flex: 1 },
  collapsedFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(5),
  },
  collapsedText: { fontSize: moderateScale(12), color: "#666" },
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
  activeFilter: { backgroundColor: "#e0e0e0" },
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
  
});

