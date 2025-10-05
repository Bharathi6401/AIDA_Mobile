
import React, { useEffect, useState, useCallback } from "react";
import {
  ScrollView,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import apiClient from "@/lib/apiClient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scale, verticalScale, moderateScale } from ".././src/utils/responsive";

export default function MachineFilesScreen() {
  const [machineData, setMachineData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const params = useLocalSearchParams();
  const fetchMachineFiles = async () => {
    try {
      const res = await apiClient.post("/maintenance/fetch-item/getfiles", {
        id: params.assetMasterId,
      });

      if (Array.isArray(res.data)) {
        setMachineData(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch machines:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

useEffect(() => {
  fetchMachineFiles();
}, [params.assetMasterId]);
  useFocusEffect(
    useCallback(()=>{
      fetchMachineFiles();
    },[])
  );

const onRefresh = useCallback(() => {
  setRefreshing(true);
  fetchMachineFiles();
}, []);

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Image Video Guidance</Text>
      </View>
      <ScrollView
  contentContainerStyle={styles.container}
  refreshControl={
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  }
>
  {loading && !refreshing ? (
    <ActivityIndicator size="large" color="#000000ff" />
  ) : machineData.length === 0 ? (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No image or video to show</Text>
    </View>
  ) : (
    machineData.map((item: any, index: number) => {
      return (
        <TouchableOpacity
          key={index}
          style={styles.machineInfo}
          activeOpacity={1}
          onPress={() => {
            // setLastOpenedKey(item.key);
            router.push({
              pathname: "/image_view",
              params: {
                files: JSON.stringify(item.files),
                keyName: item.key,
                stepNumber: index + 1,
                referenceId:item.id.toString(),
              },
            });
          }}
        >
          <View style={styles.tileBox}>
            <View style={styles.keyRow}>
              <Text style={styles.tileKey} numberOfLines={1}          
    ellipsizeMode="tail">Step {index + 1} : {item.key}</Text>
              <Text
                style={[
                  styles.viewedText, item.is_completed ? {color : "green"} :{color : "blue"}
                ]}
              >
                 {item.is_completed ? "Completed" : "View"}
              </Text>
               
            </View>

            <View style={styles.separator} />
            <Text style={styles.tileDescription}>{item.description}</Text>
          </View>
        </TouchableOpacity>
      );
    })
  )}
</ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: verticalScale(30),
    justifyContent: "flex-start",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(14),
    backgroundColor: "#fff",
    elevation: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  backButton: {
    marginRight: scale(8),
    padding: scale(4),
  },
  emptyContainer: {
  flex: 1,
  alignItems: "center",
  justifyContent: "center",
  paddingVertical: verticalScale(40),
},
emptyText: {
  fontSize: moderateScale(16),
  color: "#666",
  fontWeight: "500",
},

  
  itemContainer: {
    marginBottom: 16,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  keyText: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#ccc',
    marginVertical: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: '#555',
  },

  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "bold",
    color: "#000",
  },
  container: {
     paddingHorizontal: scale(16),   // keep side space
  paddingTop: verticalScale(8),   // small top padding
  paddingBottom: verticalScale(5),
  },
  machineInfo: {
  backgroundColor: "#f1f1f1",
  padding: scale(5),
  borderRadius: scale(10),
  marginBottom: verticalScale(6),  // reduce from 12 → 6
},
  tileBox: {
    backgroundColor: "#fff",
    borderRadius: scale(8),
    padding: scale(10),
    paddingBottom:verticalScale(20),
    paddingVertical: scale(10),  // keep top/bottom
    paddingHorizontal: scale(20),
    borderWidth: 1,
    borderColor: "#ddd",

    elevation: 1,
  },
  tileKey: {
    fontWeight: "bold",
    fontSize: moderateScale(16),
    marginBottom: verticalScale(5),
    color: "#000000cc",
    // backgroundColor: "#8db888cc",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: scale(10),
    alignSelf: "flex-start",
    // shadowColor: "#000",
    // shadowOpacity: 0.2,
    // shadowRadius: scale(2),
    // shadowOffset: { width: 0, height: verticalScale(1) },
    // elevation: 2,
    letterSpacing: moderateScale(0.5),
    flex: 1,                   // allow it to shrink
    maxWidth: '60%', 
  },
  tileDescription: {
    fontSize: moderateScale(14),
    color: "#555",
    lineHeight: verticalScale(20),
  },
  viewedText: {
    color: "#4caf50", 
    fontWeight: "bold",
    fontSize: moderateScale(14),
    alignSelf: "flex-end" 
  },
  keyRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  },
  viewText: {
  color: "#7db1e8ff", // blue for 'View'
},



});

