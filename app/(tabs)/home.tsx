// import React, { useEffect, useState } from "react";
// import { View, Text, StyleSheet, ScrollView } from "react-native";
// import { StatusBar } from "expo-status-bar";
// import Header from "@/components/home/Header";
// import StatsCard from "@/components/home/StatsCard";
// import ModuleCard from "@/components/home/ModuleCard";
// import { modules } from "../../data/moduleData";
// import { useAuthStore } from "@/store/useAuthStore";
// // import LoaderScreen from "app/LoaderScreen";
// import apiClient from "@/lib/apiClient";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { Redirect } from "expo-router";

// export default function SilverManufacturingApp() {
//   const { token } = useAuthStore();
//   const [statsData, setStatsData] = useState({
//     completed: 0,
//     pending_regular_maintenance: 0,
//     total_machine_count: 0,
//   });
//   const [loading, setLoading] = useState(true);

//   const fetchStats = async () => {
//     try {
//       const [taskRes, machineRes] = await Promise.all([
//         apiClient.get("maintenance/fetch-item/completed_pending_task_count"),
//         apiClient.get("maintenance/fetch-item/total_machine_count"),
//       ]);

//       setStatsData({
//         completed: taskRes.data?.completed ?? 0,
//         pending_regular_maintenance:
//           taskRes.data?.pending_regular_maintanence ?? 0,
//         total_machine_count: machineRes.data?.total_machine_count ?? 0,
//       });
//     } catch (err) {
//       console.error("Failed to fetch stats", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (token) {
//       fetchStats();
//     }
//   }, [token]);

//   if (token === null) {
//     return <Redirect href="/LoginScreen" />;
//   }

//   const dynamicStats = [
//     {
//       label: "Completed Tasks",
//       value: (statsData.completed ?? 0).toString(),
//       color: "#10B981",
//     },
//     {
//       label: "Pending & Regular Maintenance",
//       value: (statsData.pending_regular_maintenance ?? 0).toString(),
//       color: "#F59E0B",
//     },
//     {
//       label: "Total Machines",
//       value: (statsData.total_machine_count ?? 0).toString(),
//       color: "#3B82F6",
//     },
//   ];

//   // if (loading) return <LoaderScreen />;

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar style="dark" />
//       <Header />
//       <View style={styles.content}>
//         <View style={styles.statsSection}>
//           <Text style={styles.sectionTitle}>Today's Overview</Text>
//           <View style={styles.statsContainer}>
//             {dynamicStats.map((stat, index) => (
//               <StatsCard key={index} stat={stat} />
//             ))}
//           </View>
//         </View>

//         <View style={styles.modulesSection}>
//           <View style={styles.modulesGrid}>
//             {modules.map((module) => (
//               <ModuleCard key={module.id} module={module} />
//             ))}
//           </View>
//         </View>

//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   content: {
//     flex: 1,
//   },
//   container: {
//     flex: 1,
//     backgroundColor: "#F8FAFC",
//   },
//   scrollView: {
//     flex: 1,
//   },
//   scrollContainer: {
//     paddingBottom: 20,
//   },
//   statsSection: {
//     paddingHorizontal: 20,
//     marginTop: 19,
//   },
//   sectionTitle: {
//     fontSize: 24,
//     fontWeight: "800",
//     color: "#1E293B",
//     marginBottom: 20,
//     letterSpacing: -0.5,
//   },
//   statsContainer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//   },
//   modulesSection: {
//     paddingHorizontal: 20,
//     flex: 1,
//     justifyContent: 'center',
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 24,
//   },
//   seeAllText: {
//     fontSize: 15,
//     color: "#4F46E5",
//     fontWeight: "700",
//     letterSpacing: 0.2,
//   },
//   modulesGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     alignItems: 'center',
//     gap: 5
//   },
// });


import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from "react-native";
import { StatusBar } from "expo-status-bar";
import Header from "@/components/home/Header";
import StatsCard from "@/components/home/StatsCard";
import ModuleCard from "@/components/home/ModuleCard";
import { modules } from "../../data/moduleData";
import { useAuthStore } from "@/store/useAuthStore";
import apiClient from "@/lib/apiClient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect } from "expo-router";
import { scale, verticalScale, moderateScale } from '../.././src/utils/responsive';



export default function SilverManufacturingApp() {
  const { token } = useAuthStore();
  const [statsData, setStatsData] = useState({
    completed: 0,
    pending_regular_maintenance: 0,
    total_machine_count: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch stats function
  const fetchStats = async () => {
    try {
      const [taskRes, machineRes] = await Promise.all([
        apiClient.get("maintenance/fetch-item/completed_pending_task_count"),
        apiClient.get("maintenance/fetch-item/total_machine_count"),
      ]);

      console.log(taskRes.data,'taskRes.data--------');
      
      setStatsData({
        completed: taskRes.data?.completed ?? 0,
        pending_regular_maintenance:
          taskRes.data?.pending_regular_maintanence ?? 0,
        total_machine_count: machineRes.data?.total_machine_count ?? 0,
      });
    } catch (err) {
      console.error("Failed to fetch stats", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchStats();
    }
  }, [token]);

  // Handle pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true); // Show loading spinner when refreshing
    await fetchStats();
    setRefreshing(false); // Hide spinner once refreshing is complete
  }, []);

  if (token === null) {
    return <Redirect href="/LoginScreen" />;
  }

  const dynamicStats = [
    {
      label: "Completed Tasks",
      value: (statsData.completed ?? 0).toString(),
      color: "#10B981",
    },
    {
      label: "Pending & Regular Maintenance",
      value: (statsData.pending_regular_maintenance ?? 0).toString(),
      color: "#F59E0B",
    },
    {
      label: "Total Machines",
      value: (statsData.total_machine_count ?? 0).toString(),
      color: "#3B82F6",
    },
  ];

  // Show loading spinner if data is being fetched
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <Header />
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <Header />
      <ScrollView scrollEnabled={false} contentContainerStyle={{ flex: 1 }}
        
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.content}>
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Today's Overview</Text>
            <View style={styles.statsContainer}>
              {dynamicStats.map((stat, index) => (
                <StatsCard key={index} stat={stat} />
              ))}
            </View>
          </View>

          <View style={styles.modulesSection}>
            <View style={styles.modulesGrid}>
              {modules.map((module) => (
                <ModuleCard key={module.id} module={module} />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
  },
  scrollContainer: {
    paddingBottom: verticalScale(20),
  },
  statsSection: {
    paddingHorizontal: scale(20),
    marginTop: verticalScale(1),
    marginBottom: verticalScale(-5),
  },
  sectionTitle: {
    fontSize: moderateScale(24),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: verticalScale(15),
    letterSpacing: -0.5,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modulesSection: {
    paddingHorizontal: scale(15),
    flex: 1,
    marginTop: verticalScale(6),
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  seeAllText: {
    fontSize: moderateScale(15),
    color: '#4F46E5',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: scale(5), // Note: gap is not supported in React Native, consider margin/padding on children if needed
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});