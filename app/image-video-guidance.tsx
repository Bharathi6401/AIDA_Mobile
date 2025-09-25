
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
  // type Status = "viewed" | "completed";
  // const [seenKeys, setSeenKeys] = useState<Record<string, Status>>({});
  // type StatusMap = Record<string, Status>;
  // const [lastOpenedKey, setLastOpenedKey] = useState<string | null>(null); // Track last opened key
  const router = useRouter();
  const params = useLocalSearchParams();

  // console.log(machineData,'machineData');
  
  // const STORAGE_KEY = "seen_keys";

  // const resetSeenKeys = async () => {
  //   try {
  //     await AsyncStorage.removeItem(STORAGE_KEY);
  //     setSeenKeys({});
  //   } catch (error) {
  //     console.error("Failed to reset seen keys", error);
  //   }
  // };

//   const loadSeenKeys = async () => {
//   try {
//     const saved = await AsyncStorage.getItem(STORAGE_KEY);
//     if (saved) {
//       setSeenKeys(JSON.parse(saved));
//     } else {
//       setSeenKeys({});
//     }
//   } catch (e) {
//     console.error("Failed to load seen keys", e);
//   }
// };

// const saveSeenKeys = async (keys: Record<string, Status>) => {
//   try {
//     await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
//   } catch (e) {
//     console.error("Failed to save seen keys", e);
//   }
// };
//     const markKeyAsSeen = async (key: string) => {
//       if (seenKeys[key] === "completed") return; // don't downgrade
//       const updated = { ...seenKeys, [key]: "viewed" as Status };
//       setSeenKeys(updated);
//       await saveSeenKeys(updated);
//     };

//     const markKeyAsCompleted = async (key: string) => {
//       const updated = { ...seenKeys, [key]: "completed" as Status };
//       setSeenKeys(updated);
//       await saveSeenKeys(updated);
//     };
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
  // loadSeenKeys();  // load stored seen keys on mount
}, [params.assetMasterId]);
  useFocusEffect(
    useCallback(()=>{
      fetchMachineFiles();
    },[])
    
    // useCallback(() => {
    //   if (lastOpenedKey) {
    //     markKeyAsSeen(lastOpenedKey);
    //     setLastOpenedKey(null);
    //   }
    //   loadSeenKeys();
    //   fetchMachineFiles();
    // }, [lastOpenedKey])
  );

const onRefresh = useCallback(() => {
  setRefreshing(true);
  // resetSeenKeys();  // clear seen keys only on manual refresh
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

      {/* Scrollable content with pull-to-refresh */}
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
      // const isSeen = seenKeys.includes(item.key);
      // const status = seenKeys[item.key]; // 'viewed' | 'completed' | undefined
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
              <Text style={styles.tileKey} numberOfLines={1}          // or 2 if you want 2 lines
    ellipsizeMode="tail">Step {index + 1} : {item.key}</Text>
              {/* <Text style={[styles.viewedText, !isSeen && styles.viewText]}>
                {isSeen ? "Viewed" : "View"}
              </Text> */}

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
  // paddingTop:verticalScale(300),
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

