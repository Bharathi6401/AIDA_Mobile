import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { StatusBar } from "expo-status-bar";
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';
import Header from "@/components/home/Header";
import StatsCard from "@/components/home/StatsCard";
import ModuleCard from "@/components/home/ModuleCard";
import { modules } from "../../data/moduleData";
import { useAuthStore } from "@/store/useAuthStore";
import LoaderScreen from "app/LoaderScreen";
import apiClient from "@/lib/apiClient";

export default function SilverManufacturingApp() {
  const [statsData, setStatsData] = useState({
    completed: 0,
    pending_regular_maintenance: 0,
    total_machine_count: 0,
  });
  const [loading, setLoading] = useState(true);

  const showErrorToast = (message: string) => {
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: message,
      position: 'top',
      visibilityTime: 4000,
      topOffset: 60,
    });
  };

  const showSuccessToast = () => {
    Toast.show({
      type: 'success',
      text1: 'Data loaded',
      position: 'top',
      visibilityTime: 2000,
      topOffset: 60,  
    });
  };

  const fetchStats = async () => {
    try {
      const [taskRes, machineRes] = await Promise.all([
        apiClient.get("maintenance/fetch-item/completed_pending_task_count"),
        apiClient.get("maintenance/fetch-item/total_machine_count"),
      ]);

      setStatsData({
        completed: taskRes.data?.completed ?? 0,
        pending_regular_maintenance:
          taskRes.data?.pending_regular_maintanence ?? 0,
        total_machine_count: machineRes.data?.total_machine_count ?? 0,
      });

      showSuccessToast();
    } catch (err) {
      console.error("Failed to fetch stats", err);
      showErrorToast("Failed to load statistics. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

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

  if (loading) return <LoaderScreen />;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Header />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false} 
      >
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

        <View style={styles.bottomSpacing} />
      </ScrollView>
      <Toast
        config={{
          success: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: 'green' }}
              contentContainerStyle={{ paddingHorizontal: 15 }}
              text1Style={{ fontSize: 15, fontWeight: 'bold' }}
              text2Style={{ fontSize: 13 }}
            />
          ),
          error: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: 'red' }}
              contentContainerStyle={{ paddingHorizontal: 15 }}
              text1Style={{ fontSize: 15, fontWeight: 'bold' }}
              text2Style={{ fontSize: 13 }}
            />
          ),
        }}
        position='top'
        topOffset={60}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollView: {
    flex: 1,
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  statsSection: {
    paddingHorizontal: 20,
    marginTop: 19,
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modulesSection: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  seeAllText: {
    fontSize: 15,
    color: "#4F46E5",
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  modulesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  bottomSpacing: {
    height: 20,
  },
});