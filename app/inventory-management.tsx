import React, { createContext, useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  Package,
  Search,
  Plus,
  Minus,
  CircleCheck as CheckCircle,
  TriangleAlert as AlertTriangle,
  ShoppingCart,
} from "lucide-react-native";
import apiClient from "@/lib/apiClient";
import { useInventoryStore } from "../src/store/inventoryStore";
import FinalReviewScreen from "./final-review";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { scale, verticalScale, moderateScale } from ".././src/utils/responsive";
import ToastMessage from "@/components/toastmessage";

// import { useInventoryContext } from '../../src/context/InventoryContext';

interface InventoryItem {
  id: number;
  part_id: string;
  part_name: string;
  quantity: number;
}

interface SelectedItem {
  id: number;
  part_id: string;
  part_name: string;
  available: number;
  selected: number;
}

export default function InventoryManagementScreen() {
  const router = useRouter();
  const store = useInventoryStore();
  const { machineId, taskId } = useLocalSearchParams();

  // CHANGED: Added fallback taskId
  const currentTaskId = taskId?.toString() || "maintenance-chat";
  const [toast, setToast]=useState ({
    visible:false,
    type:"success"as "success" |"error",
    message:""
  })
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ visible: true, type, message });
  };

  const selectedInventoryByTask = useInventoryStore(
    (state) => state.selectedInventoryByTask
  );

  // CHANGED: Using currentTaskId instead of taskId
  const previousSelected = selectedInventoryByTask?.[currentTaskId]?.items ?? [];

  // CHANGED: Added debugging to sessionSelectedMap initialization
  const [sessionSelectedMap, setSessionSelectedMap] = useState<Record<string, number>>(
    () => {
      return previousSelected.reduce((map, item) => {
        map[item.part_id] = item.quantity_used;
        return map;
      }, {} as Record<string, number>)
    }
  );

  const previousTotalSelected = previousSelected?.reduce(
    (sum: number, it: any) => sum + (it.quantity_used || 0),
    0
  );

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "critical" | "low" | "normal"
  >("all");
  const [refreshing, setRefreshing] = useState(false);
  
  // ADDED: Error state
  const [error, setError] = useState<string | null>(null);

  const [showFinalReview, setShowFinalReview] = useState(false);
  const [finalInventory, setFinalInventory] = useState([]);

  // useEffect(() => {
  //   setSessionSelectedMap({});
  // }, [taskId]);

  // ADDED: Debug navigation params
  useEffect(() => {
    console.log("Navigation params received:", { machineId, taskId, currentTaskId });
    console.log("Previous selected items:", previousSelected);
    console.log("All selected inventory:", selectedInventoryByTask);
  }, [machineId, taskId, currentTaskId]);

  useEffect(() => {
    fetchInventoryItems();
  }, []);


  const fetchInventoryItems = async () => {
    try {
      setLoading(true);
      setError(null); // ADDED: Reset error state
      console.log("Fetching inventory items..."); // ADDED: Debug log
      
      const response = await apiClient.get(
        "maintenance/fetch-item/inventory-app"
      );

      console.log("Inventory items fetched:", response.data.length); // ADDED: Debug log
      setItems(response.data);
        // showToast("success", `${response.data.length} items fetched successfully.`);

    } catch (error) {
      showToast("error", "Unable to load inventory items. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getItemStatus = (count: number): "critical" | "low" | "normal" => {
    if (count === 0) return "critical";
    if (count <= 10) return "low";
    return "normal";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "#EF4444";
      case "low":
        return "#F59E0B";
      case "normal":
        return "#10B981";
      default:
        return "#6B7280";
    }
  };

  const getReorderLevel = (quantity: number) => {
    if (quantity <= 10) return Math.ceil(quantity * 2);
    if (quantity <= 30) return Math.ceil(quantity * 1.5);
    return Math.ceil(quantity * 0.3);
  };

  const handleSelectItem = (item: InventoryItem, quantity: number) => {
    const prevQtyForItem =
      previousSelected?.find((p: any) => p.part_id === item.part_id)
        ?.quantity_used || 0;

    const maxSelectableNow = Math.max(0, item.quantity - prevQtyForItem);

    if (quantity > maxSelectableNow) {
      Alert.alert(
        "Error",
        `Only ${maxSelectableNow} items available (after previous selections)`
      );
      return;
    }

    if (quantity < 0) {
      Alert.alert("Error", "Cannot select negative quantity");
      return;
    }

    setSelectedItems((prevSelected) => {
      const existingIndex = prevSelected.findIndex(
        (selected) => selected.id === item.id
      );

      if (quantity === 0) {
        return prevSelected.filter((selected) => selected.id !== item.id);
      }

      if (existingIndex >= 0) {
        return prevSelected.map((selected, idx) =>
          idx === existingIndex ? { ...selected, selected: quantity } : selected
        );
      }

      return [
        ...prevSelected,
        {
          id: item.id,
          part_id: item.part_id,
          part_name: item.part_name,
          available: item.quantity,
          selected: quantity,
        },
      ];
    });
  };

  const getSelectedQuantity = (itemId: number): number => {
    const selected = selectedItems.find((item) => item.id === itemId);
    return selected ? selected.selected : 0;
  };

  const getTotalQuantityForItem = (part_id: string) => {
    const prevQty =
      previousSelected?.find((it) => it.part_id === part_id)?.quantity_used || 0;
    const sessionQty = sessionSelectedMap[part_id] || 0;
    return sessionQty;
  };

  const getSessionSelected = (part_id: string) =>
    sessionSelectedMap[part_id] ?? 0;

  const incrementSession = (item: InventoryItem) => {
    const sessionQty = getSessionSelected(item.part_id);
    const maxSelectableNow = Math.max(0, item.quantity ?? 0);

    if (sessionQty >= maxSelectableNow) {
      Alert.alert("Error", `Only ${maxSelectableNow} items available.`);
      return;
    }

    setSessionSelectedMap((prev) => {
      const newMap = { ...prev };
      newMap[item.part_id] = (newMap[item.part_id] ?? 0) + 1;
      return newMap;
    });
  };


  const decrementSession = (item: InventoryItem) => {
    const sessionQty = getSessionSelected(item.part_id);
    if (sessionQty <= 0) return;

    setSessionSelectedMap((prev) => {
      const newMap = { ...prev };
      const newVal = (newMap[item.part_id] ?? 0) - 1;
      if (newVal < 0) {
        delete newMap[item.part_id];
      } else {
        newMap[item.part_id] = newVal;
      }
      return newMap;
    });
  };

  const handleConfirmSelection = () => {
    if (Object.keys(sessionSelectedMap).length === 0) {
      Alert.alert("No Items Selected", "Please select at least one item for maintenance.");
      return;
    }

    // CHANGED: Using currentTaskId instead of taskId
    if (!currentTaskId) {
      Alert.alert("Error", "taskId is missing. Cannot save selection.");
      return;
    }

    const map = new Map();

    previousSelected.forEach((it) => {
      map.set(it.part_id, { ...it });
    });

    Object.entries(sessionSelectedMap).forEach(([part_id, qty]) => {
      const existing = map.get(part_id);
      if (existing) {
        existing.quantity_used = qty;
        existing.source = "chat";
      } else {
        const inventoryItem = items.find((i) => i.part_id === part_id);
        map.set(part_id, {
          id: inventoryItem?.id ?? part_id,
          part_id,
          part_name: inventoryItem?.part_name ?? "",
          quantity_used: qty,
          source: "chat",
        });
      }
    });

    const mergedSelections = Array.from(map.values());

    Alert.alert(
      "Confirm Selection",
      `You are about to save ${Object.values(sessionSelectedMap).reduce((s, v) => s + v, 0)} items.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => {
            mergedSelections.forEach((item) => {
              // CHANGED: Using currentTaskId in store update
              store.updateItemQuantity(String(currentTaskId), item, item.quantity_used);
            });
            setSessionSelectedMap({});
            // showToast("success", "Selections saved successfully.");
            if (router.canGoBack?.()) {
              router.back();
            }
          },
        },
      ]
    );
  };


  const allSelectedItems = React.useMemo(() => {
    return Object.entries(selectedInventoryByTask)
      .filter(([tid]) => tid !== String(currentTaskId)) // CHANGED: Using currentTaskId
      .flatMap(([_, task]) => task.items);
  }, [selectedInventoryByTask, currentTaskId]); // CHANGED: Using currentTaskId

  // CHANGED: Commented out the filtering that was excluding items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.part_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.part_id.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedCategory !== "all") {
      const status = getItemStatus(item.quantity);
      if (status !== selectedCategory) return false;
    }

    // COMMENTED OUT: This was likely causing items to not show up
    // const isUsedInAnotherTask = allSelectedItems.some(
    //   (sel) => sel.part_id === item.part_id
    // );
    // if (isUsedInAnotherTask) return false;

    return matchesSearch;
  });

  // ADDED: Debug filtered items
  useEffect(() => {
    console.log("Filtered items count:", filteredItems.length);
    console.log("All items count:", items.length);
    console.log("Search query:", searchQuery);
    console.log("Selected category:", selectedCategory);
  }, [filteredItems, items, searchQuery, selectedCategory]);

  const InventoryItemCard = ({ item }: { item: InventoryItem }) => {
    const status = getItemStatus(item.quantity);
    const statusColor = getStatusColor(status);
    const sessionQty = getSessionSelected(item.part_id);

    const StatusIcon =
      status === "critical"
        ? AlertTriangle
        : status === "low"
          ? AlertTriangle
          : CheckCircle;
    const reorderLevel = getReorderLevel(item.quantity);
    const totalQuantityForItem = getTotalQuantityForItem(String(item.part_id));

    const availableForNow = Math.max(
      0,
      item.quantity - sessionQty
    );

    return (
      <View style={styles.itemCard}>
        <View style={styles.itemHeader}>
          <View style={styles.itemInfo}>
            <View style={styles.statusIndicator}>
              <StatusIcon size={20} color={statusColor} strokeWidth={2} />
            </View>
            <View style={styles.itemDetails}>
              <Text style={styles.itemName}>{item.part_name}</Text>
              <Text style={styles.itemId}>ID: {item.part_id}</Text>
              <Text style={styles.itemLocation}>
                Available: {item.quantity}
              </Text>
              {/* {previousSelectedQuantity > 0 && (
              <Text style={{ color: '#4F46E5', fontSize: 12 }}>
                Already Selected: {previousSelectedQuantity}
              </Text>
            )} */}
              <Text style={styles.reorderText}>
                Reorder Level: {reorderLevel}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.selectionSection}>
          <View style={styles.quantityInfo}>
            <Text style={styles.quantityLabel}>Select for Maintenance</Text>
            <Text
              style={[
                styles.selectedQuantity,
                { color: totalQuantityForItem > 0 ? "#4F46E5" : "#94A3B8" },
              ]}
            >
              {totalQuantityForItem} selected
            </Text>
          </View>

          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={[
                styles.quantityButton,
                sessionQty === 0 && styles.quantityButtonDisabled,
              ]}
              // onPress={() => handleSelectItem(item, Math.max(0, selectedQuantity - 1))}
              onPress={() => decrementSession(item)}
              disabled={sessionQty == 0 && totalQuantityForItem == 0}
            >
              <Minus
                size={16}
                color={sessionQty === 0 ? "#94A3B8" : "#64748B"}
                strokeWidth={2}
              />
            </TouchableOpacity>

            <View style={styles.quantityDisplay}>
              <Text style={styles.quantityDisplayText}>
                {totalQuantityForItem}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.quantityButton,
                sessionQty >= availableForNow && styles.quantityButtonDisabled,
              ]}
              // onPress={() => handleSelectItem(item, Math.min(availableForNow , selectedQuantity + 1))}
              onPress={() => incrementSession(item)}
              disabled={sessionQty >= availableForNow}
            >
              <Plus
                size={16}
                color={sessionQty >= availableForNow ? "#94A3B8" : "#64748B"}
                strokeWidth={2}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.itemFooter}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + "15" },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </View>
          {totalQuantityForItem > 0 && (
            <View style={styles.selectedBadge}>
              <CheckCircle size={12} color="#10B981" strokeWidth={2} />
              <Text style={styles.selectedBadgeText}>Selected</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const FilterButton = ({
    filter,
    label,
    count,
  }: {
    filter: "all" | "critical" | "low" | "normal";
    label: string;
    count: number;
  }) => {
    const isActive = selectedCategory === filter;
    const color = filter === "all" ? "#4F46E5" : getStatusColor(filter);

    return (
      <TouchableOpacity
        style={[
          styles.filterButton,
          isActive && { backgroundColor: color + "15", borderColor: color },
        ]}
        onPress={() => setSelectedCategory(filter)}
      >
        <Text
          style={[
            styles.filterButtonText,
            isActive && { color: color, fontWeight: "600" },
          ]}
        >
          {label}
        </Text>
        <View
          style={[
            styles.filterCount,
            { backgroundColor: isActive ? color : "#E5E7EB" },
          ]}
        >
          <Text
            style={[
              styles.filterCountText,
              { color: isActive ? "#FFFFFF" : "#6B7280" },
            ]}
          >
            {count}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  // for bottom summary
  const totalSessionSelected = Object.values(sessionSelectedMap).reduce(
    (s, v) => s + v,
    0
  );

  const mergedTotalSelected = Object.entries(sessionSelectedMap).reduce((sum, [part_id, qty]) => {
    return sum + qty;
  }, 0);
  
  const typesSelected = Object.keys(sessionSelectedMap).length;
  // const combinedTotalSelected = previousTotalSelected + totalSessionSelected;

  // ADDED: Error state rendering
  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <AlertTriangle size={48} color="#EF4444" />
        <Text style={styles.loadingText}>Failed to Load Inventory</Text>
        <Text style={[styles.loadingText, {fontSize: moderateScale(14), marginTop: verticalScale(8)}]}>{error}</Text>
        <TouchableOpacity 
          style={[styles.confirmButton, {marginTop: verticalScale(16)}]}
          onPress={fetchInventoryItems}
        >
          <Text style={styles.confirmButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading Inventory...</Text>
      </View>
    );
  }

  const criticalCount = items.filter(
    (item) => getItemStatus(item.quantity) === "critical"
  ).length;
  const lowCount = items.filter(
    (item) => getItemStatus(item.quantity) === "low"
  ).length;
  const normalCount = items.filter(
    (item) => getItemStatus(item.quantity) === "normal"
  ).length;
  const totalSelected = selectedItems.reduce(
    (sum, item) => sum + item.selected,
    0
  );
  const combinedTotalSelected = previousTotalSelected + totalSelected;

  // {showFinalReview ? (
  //  <FinalReviewScreen selectedInventory={finalInventory} />

  // ) : (
  //   <InventoryManagementScreen/>
  // )}

  return (
    <>
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={20} color="#1E293B" strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Select Parts</Text>
            <Text style={styles.headerSubtitle}>
              {machineId
                ? `Machine: ${machineId}`
                : "Choose items for maintenance"}
            </Text>
          </View>
          {(previousTotalSelected > 0 || totalSessionSelected > 0) && (
            <View style={styles.selectedIndicator}>
              <Text style={styles.selectedCount}>{mergedTotalSelected}</Text>
            </View>
          )}
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search size={16} color="#9CA3AF" strokeWidth={2} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search parts or IDs..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterButtons}>
              <FilterButton filter="all" label="All" count={items.length} />
              <FilterButton
                filter="critical"
                label="Critical"
                count={criticalCount}
              />
              <FilterButton filter="low" label="Low Stock" count={lowCount} />
              <FilterButton
                filter="normal"
                label="Normal"
                count={normalCount}
              />
            </View>
          </ScrollView>
        </View>

        {/* Items List */}
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchInventoryItems();
              }}
            />
          }
        >
          <View style={styles.itemsSection}>
            <Text style={styles.sectionTitle}>
              Available Parts ({filteredItems.length})
            </Text>

            {filteredItems.length > 0 ? (
              <FlatList
                data={filteredItems}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => <InventoryItemCard item={item} />}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View style={styles.emptyState}>
                <Package size={40} color="#9CA3AF" strokeWidth={1.5} />
                <Text style={styles.emptyTitle}>No Items Found</Text>
                <Text style={styles.emptySubtitle}>
                  {searchQuery || selectedCategory !== "all"
                    ? "Try adjusting your search or filters"
                    : "No inventory items available."}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Selected Items Summary & Confirm Button */}
       
        <View style={styles.bottomSection}>
          <View style={styles.selectedSummary}>
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryTitle}>Selected Items</Text>
              <Text style={styles.summarySubtitle}>
                {typesSelected} types, {totalSessionSelected} total items
              </Text>
            </View>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmSelection}
            >
              <ShoppingCart size={16} color="#FFFFFF" strokeWidth={2} />
              <Text style={styles.confirmButtonText}>Confirm Selection</Text>
            </TouchableOpacity>
          </View>
        </View>
        <ToastMessage
          visible={toast.visible}
          type={toast.type}
          message={toast.message}
          onHide={() => setToast({ ...toast, visible: false })}
        />
        
      </SafeAreaView>
    </>
  );
}

// ALL STYLES REMAIN EXACTLY THE SAME - NO CHANGES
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
    marginTop: verticalScale(16),
    fontSize: moderateScale(16),
    color: "#64748B",
    fontWeight: "500",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: verticalScale(40),
    paddingBottom: verticalScale(16),
    paddingHorizontal: scale(16),
    backgroundColor: "#FFFFFF",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: verticalScale(2) },
    shadowOpacity: 0.05,
    shadowRadius: scale(8),
    elevation: 3,
  },
  backButton: {
    width: scale(36),
    height: verticalScale(36),
    borderRadius: scale(18),
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#1E293B",
    letterSpacing: scale(1.5),
  },
  headerSubtitle: {
    fontSize: moderateScale(12),
    color: "#64748B",
    fontWeight: "500",
    marginTop: verticalScale(1),
  },

  listContainer: {
    padding: scale(15),
  },
  selectedIndicator: {
    width: scale(32),
    height: verticalScale(32),
    borderRadius: scale(16),
    backgroundColor: "#4F46E5",
    justifyContent: "center",
    alignItems: "center",
  },
  selectedCount: {
    color: "#FFFFFF",
    fontSize: moderateScale(12),
    fontWeight: "700",
  },

  // Search
  searchSection: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    backgroundColor: "#FFFFFF",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(10),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  searchInput: {
    flex: 1,
    marginLeft: scale(8),
    fontSize: moderateScale(14),
    color: "#1E293B",
    fontWeight: "500",
  },

  // Filters
  filterSection: {
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(12),
    backgroundColor: "#FFFFFF",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#F1F5F9",
  },
  filterButtons: {
    flexDirection: "row",
    gap: scale(8),
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterButtonText: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#64748B",
    marginRight: scale(6),
  },
  filterCount: {
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(2),
    borderRadius: scale(8),
    minWidth: scale(18),
    alignItems: "center",
  },
  filterCountText: {
    fontSize: moderateScale(10),
    fontWeight: "600",
  },

  // Content
  content: {
    flex: 1,
  },
  itemsSection: {
    padding: scale(16),
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: verticalScale(12),
    letterSpacing: scale(1.5),
  },

  // Item Card
  itemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: verticalScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: verticalScale(2) },
    shadowOpacity: 0.04,
    shadowRadius: scale(8),
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  itemHeader: {
    marginBottom: verticalScale(12),
  },
  itemInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  statusIndicator: {
    marginRight: scale(12),
    marginTop: verticalScale(2),
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: verticalScale(4),
  },
  itemId: {
    fontSize: moderateScale(12),
    color: "#64748B",
    fontWeight: "500",
    marginBottom: verticalScale(2),
  },
  itemLocation: {
    fontSize: moderateScale(12),
    color: "#94A3B8",
    fontWeight: "500",
    marginBottom: verticalScale(2),
  },
  reorderText: {
    fontSize: moderateScale(11),
    color: "#94A3B8",
    fontWeight: "500",
  },
  selectionSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(12),
    paddingTop: verticalScale(12),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#F1F5F9",
  },
  quantityInfo: {
    flex: 1,
  },
  quantityLabel: {
    fontSize: moderateScale(12),
    color: "#64748B",
    fontWeight: "500",
    marginBottom: verticalScale(4),
  },
  selectedQuantity: {
    fontSize: moderateScale(14),
    fontWeight: "700",
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
  },
  quantityButton: {
    width: scale(32),
    height: verticalScale(32),
    borderRadius: scale(16),
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  quantityButtonDisabled: {
    backgroundColor: "#F1F5F9",
    borderColor: "#E2E8F0",
  },
  quantityDisplay: {
    minWidth: scale(40),
    alignItems: "center",
  },
  quantityDisplayText: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1E293B",
  },
  itemFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: scale(8),
  },
  statusText: {
    fontSize: moderateScale(10),
    fontWeight: "600",
  },
  selectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: scale(8),
  },
  selectedBadgeText: {
    fontSize: moderateScale(10),
    fontWeight: "600",
    color: "#10B981",
    marginLeft: scale(4),
  },

  // Bottom Section
  bottomSection: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: verticalScale(-2) },
    shadowOpacity: 0.05,
    shadowRadius: scale(8),
    elevation: 3,
  },
  selectedSummary: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
  },
  summaryInfo: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: verticalScale(2),
  },
  summarySubtitle: {
    fontSize: moderateScale(12),
    color: "#64748B",
    fontWeight: "500",
  },
  confirmButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4F46E5",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
    borderRadius: scale(10),
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: verticalScale(2) },
    shadowOpacity: 0.3,
    shadowRadius: scale(4),
    elevation: 3,
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: moderateScale(12),
    fontWeight: "600",
    marginLeft: scale(6),
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    paddingVertical: verticalScale(32),
  },
  emptyTitle: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#374151",
    marginTop: verticalScale(12),
    marginBottom: verticalScale(6),
  },
  emptySubtitle: {
    fontSize: moderateScale(12),
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: verticalScale(16),
  },
});

// /*
//  * INVENTORY MANAGEMENT PAGE
//  * This page allows users to select and manage inventory items for maintenance tasks.
//  * Currently accessible through the maintenance assistant chat.
//  * Fully functional and integrated with the chat workflow.
//  */

// import React, { createContext, useContext, useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   SafeAreaView,
//   ScrollView,
//   TextInput,
//   Alert,
//   FlatList,
//   ActivityIndicator,
//   RefreshControl,
// } from "react-native";
// import { useRouter, useLocalSearchParams } from "expo-router";
// import { StatusBar } from "expo-status-bar";
// import {
//   ArrowLeft,
//   Package,
//   Search,
//   Plus,
//   Minus,
//   CircleCheck as CheckCircle,
//   TriangleAlert as AlertTriangle,
//   ShoppingCart,
// } from "lucide-react-native";
// import apiClient from "@/lib/apiClient";
// import { useInventoryStore } from "../src/store/inventoryStore";
// import FinalReviewScreen from "./final-review";
// import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
// import { scale, verticalScale, moderateScale } from ".././src/utils/responsive";

// // import { useInventoryContext } from '../../src/context/InventoryContext';

// interface InventoryItem {
//   id: number;
//   part_id: string;
//   part_name: string;
//   quantity: number;
// }

// interface SelectedItem {
//   id: number;
//   part_id: string;
//   part_name: string;
//   available: number;
//   selected: number;
// }

// export default function InventoryManagementScreen() {
//   const router = useRouter();
//   const store = useInventoryStore();
//   const { machineId, taskId } = useLocalSearchParams();

//   const selectedInventoryByTask = useInventoryStore(
//     (state) => state.selectedInventoryByTask
//   );

//   const previousSelected = selectedInventoryByTask?.[taskId?.toString()]?.items ?? [];

//   const [sessionSelectedMap, setSessionSelectedMap] = useState<Record<string, number>>(
//     () =>
//       previousSelected.reduce((map, item) => {
//         map[item.part_id] = item.quantity_used;
//         return map;
//       }, {} as Record<string, number>)
//   );

//   const previousTotalSelected = previousSelected?.reduce(
//     (sum: number, it: any) => sum + (it.quantity_used || 0),
//     0
//   );

//   const [items, setItems] = useState<InventoryItem[]>([]);
//   const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState<
//     "all" | "critical" | "low" | "normal"
//   >("all");
//   const [refreshing, setRefreshing] = useState(false);

//   const [showFinalReview, setShowFinalReview] = useState(false);
//   const [finalInventory, setFinalInventory] = useState([]);

//   // useEffect(() => {
//   //   setSessionSelectedMap({});
//   // }, [taskId]);

//   useEffect(() => {
//     fetchInventoryItems();
//   }, []);


//   const fetchInventoryItems = async () => {
//     try {
//       setLoading(true);
//       const response = await apiClient.get(
//         "maintenance/fetch-item/inventory-app"
//       );

//       setItems(response.data);
//       Toast.show({
//         type: "success",
//         text1: "Items Loaded",
//         text2: `${response.data.length} Items(s) fetched successfully.`,
//       });
//     } catch (error) {
//       Toast.show({
//         type: "error",
//         text1: "Fetch Failed",
//         text2: "Unable to load your tasks. Please try again.",
//       });
//       console.error("Error fetching inventory items:", error);
//       Alert.alert("Error", "Failed to fetch inventory items");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   const getItemStatus = (count: number): "critical" | "low" | "normal" => {
//     if (count === 0) return "critical";
//     if (count <= 10) return "low";
//     return "normal";
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case "critical":
//         return "#EF4444";
//       case "low":
//         return "#F59E0B";
//       case "normal":
//         return "#10B981";
//       default:
//         return "#6B7280";
//     }
//   };

//   const getReorderLevel = (quantity: number) => {
//     if (quantity <= 10) return Math.ceil(quantity * 2);
//     if (quantity <= 30) return Math.ceil(quantity * 1.5);
//     return Math.ceil(quantity * 0.3);
//   };

//   const handleSelectItem = (item: InventoryItem, quantity: number) => {
//     const prevQtyForItem =
//       previousSelected?.find((p: any) => p.part_id === item.part_id)
//         ?.quantity_used || 0;

//     const maxSelectableNow = Math.max(0, item.quantity - prevQtyForItem);

//     if (quantity > maxSelectableNow) {
//       Alert.alert(
//         "Error",
//         `Only ${maxSelectableNow} items available (after previous selections)`
//       );
//       return;
//     }

//     if (quantity < 0) {
//       Alert.alert("Error", "Cannot select negative quantity");
//       return;
//     }

//     setSelectedItems((prevSelected) => {
//       const existingIndex = prevSelected.findIndex(
//         (selected) => selected.id === item.id
//       );

//       if (quantity === 0) {
//         return prevSelected.filter((selected) => selected.id !== item.id);
//       }

//       if (existingIndex >= 0) {
//         return prevSelected.map((selected, idx) =>
//           idx === existingIndex ? { ...selected, selected: quantity } : selected
//         );
//       }

//       return [
//         ...prevSelected,
//         {
//           id: item.id,
//           part_id: item.part_id,
//           part_name: item.part_name,
//           available: item.quantity,
//           selected: quantity,
//         },
//       ];
//     });
//   };

//   const getSelectedQuantity = (itemId: number): number => {
//     const selected = selectedItems.find((item) => item.id === itemId);
//     return selected ? selected.selected : 0;
//   };

//   const getTotalQuantityForItem = (part_id: string) => {
//     const prevQty =
//       previousSelected?.find((it) => it.part_id === part_id)?.quantity_used || 0;
//     const sessionQty = sessionSelectedMap[part_id] || 0;
//     return sessionQty;
//   };

//   const getSessionSelected = (part_id: string) =>
//     sessionSelectedMap[part_id] ?? 0;

//   const incrementSession = (item: InventoryItem) => {
//     const sessionQty = getSessionSelected(item.part_id);
//     const maxSelectableNow = Math.max(0, item.quantity ?? 0);

//     if (sessionQty >= maxSelectableNow) {
//       Alert.alert("Error", `Only ${maxSelectableNow} items available.`);
//       return;
//     }

//     setSessionSelectedMap((prev) => {
//       const newMap = { ...prev };
//       newMap[item.part_id] = (newMap[item.part_id] ?? 0) + 1;
//       return newMap;
//     });
//   };


//   const decrementSession = (item: InventoryItem) => {
//     const sessionQty = getSessionSelected(item.part_id);
//     if (sessionQty <= 0) return;

//     setSessionSelectedMap((prev) => {
//       const newMap = { ...prev };
//       const newVal = (newMap[item.part_id] ?? 0) - 1;
//       if (newVal < 0) {
//         delete newMap[item.part_id];
//       } else {
//         newMap[item.part_id] = newVal;
//       }
//       return newMap;
//     });
//   };

//   const handleConfirmSelection = () => {
//     if (Object.keys(sessionSelectedMap).length === 0) {
//       Alert.alert("No Items Selected", "Please select at least one item for maintenance.");
//       return;
//     }

//     if (!taskId) {
//       Alert.alert("Error", "taskId is missing. Cannot save selection.");
//       return;
//     }

//     const map = new Map();

//     previousSelected.forEach((it) => {
//       map.set(it.part_id, { ...it });
//     });

//     Object.entries(sessionSelectedMap).forEach(([part_id, qty]) => {
//       const existing = map.get(part_id);
//       if (existing) {
//         existing.quantity_used = qty;
//         existing.source = "chat";
//       } else {
//         const inventoryItem = items.find((i) => i.part_id === part_id);
//         map.set(part_id, {
//           id: inventoryItem?.id ?? part_id,
//           part_id,
//           part_name: inventoryItem?.part_name ?? "",
//           quantity_used: qty,
//           source: "chat",
//         });
//       }
//     });

//     const mergedSelections = Array.from(map.values());

//     Alert.alert(
//       "Confirm Selection",
//       `You are about to save ${Object.values(sessionSelectedMap).reduce((s, v) => s + v, 0)} items.`,
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Confirm",
//           onPress: () => {
//             mergedSelections.forEach((item) => {
//               store.updateItemQuantity(String(taskId), item, item.quantity_used);
//             });
//             setSessionSelectedMap({});
//             Toast.show({ type: "success", text1: "Saved", text2: "Selections saved." });
//             if (router.canGoBack?.()) {
//               router.back();
//             }
//           },
//         },
//       ]
//     );
//   };


//   const allSelectedItems = React.useMemo(() => {
//     return Object.entries(selectedInventoryByTask)
//       .filter(([tid]) => tid !== String(taskId))
//       .flatMap(([_, task]) => task.items);
//   }, [selectedInventoryByTask, taskId]);

//   const filteredItems = items.filter((item) => {
//     const matchesSearch =
//       item.part_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       item.part_id.toLowerCase().includes(searchQuery.toLowerCase());

//     if (selectedCategory !== "all") {
//       const status = getItemStatus(item.quantity);
//       if (status !== selectedCategory) return false;
//     }

//     const isUsedInAnotherTask = allSelectedItems.some(
//       (sel) => sel.part_id === item.part_id
//     );
//     if (isUsedInAnotherTask) return false;

//     return matchesSearch;
//   });

//   const InventoryItemCard = ({ item }: { item: InventoryItem }) => {
//     const status = getItemStatus(item.quantity);
//     const statusColor = getStatusColor(status);
//     const sessionQty = getSessionSelected(item.part_id);

//     const StatusIcon =
//       status === "critical"
//         ? AlertTriangle
//         : status === "low"
//           ? AlertTriangle
//           : CheckCircle;
//     const reorderLevel = getReorderLevel(item.quantity);
//     const totalQuantityForItem = getTotalQuantityForItem(String(item.part_id));

//     const availableForNow = Math.max(
//       0,
//       item.quantity - sessionQty
//     );

//     return (
//       <View style={styles.itemCard}>
//         <View style={styles.itemHeader}>
//           <View style={styles.itemInfo}>
//             <View style={styles.statusIndicator}>
//               <StatusIcon size={20} color={statusColor} strokeWidth={2} />
//             </View>
//             <View style={styles.itemDetails}>
//               <Text style={styles.itemName}>{item.part_name}</Text>
//               <Text style={styles.itemId}>ID: {item.part_id}</Text>
//               <Text style={styles.itemLocation}>
//                 Available: {item.quantity}
//               </Text>
//               {/* {previousSelectedQuantity > 0 && (
//               <Text style={{ color: '#4F46E5', fontSize: 12 }}>
//                 Already Selected: {previousSelectedQuantity}
//               </Text>
//             )} */}
//               <Text style={styles.reorderText}>
//                 Reorder Level: {reorderLevel}
//               </Text>
//             </View>
//           </View>
//         </View>

//         <View style={styles.selectionSection}>
//           <View style={styles.quantityInfo}>
//             <Text style={styles.quantityLabel}>Select for Maintenance</Text>
//             <Text
//               style={[
//                 styles.selectedQuantity,
//                 { color: totalQuantityForItem > 0 ? "#4F46E5" : "#94A3B8" },
//               ]}
//             >
//               {totalQuantityForItem} selected
//             </Text>
//           </View>

//           <View style={styles.quantityControls}>
//             <TouchableOpacity
//               style={[
//                 styles.quantityButton,
//                 sessionQty === 0 && styles.quantityButtonDisabled,
//               ]}
//               // onPress={() => handleSelectItem(item, Math.max(0, selectedQuantity - 1))}
//               onPress={() => decrementSession(item)}
//               disabled={sessionQty == 0 && totalQuantityForItem == 0}
//             >
//               <Minus
//                 size={16}
//                 color={sessionQty === 0 ? "#94A3B8" : "#64748B"}
//                 strokeWidth={2}
//               />
//             </TouchableOpacity>

//             <View style={styles.quantityDisplay}>
//               <Text style={styles.quantityDisplayText}>
//                 {totalQuantityForItem}
//               </Text>
//             </View>

//             <TouchableOpacity
//               style={[
//                 styles.quantityButton,
//                 sessionQty >= availableForNow && styles.quantityButtonDisabled,
//               ]}
//               // onPress={() => handleSelectItem(item, Math.min(availableForNow , selectedQuantity + 1))}
//               onPress={() => incrementSession(item)}
//               disabled={sessionQty >= availableForNow}
//             >
//               <Plus
//                 size={16}
//                 color={sessionQty >= availableForNow ? "#94A3B8" : "#64748B"}
//                 strokeWidth={2}
//               />
//             </TouchableOpacity>
//           </View>
//         </View>

//         <View style={styles.itemFooter}>
//           <View
//             style={[
//               styles.statusBadge,
//               { backgroundColor: statusColor + "15" },
//             ]}
//           >
//             <Text style={[styles.statusText, { color: statusColor }]}>
//               {status.charAt(0).toUpperCase() + status.slice(1)}
//             </Text>
//           </View>
//           {totalQuantityForItem > 0 && (
//             <View style={styles.selectedBadge}>
//               <CheckCircle size={12} color="#10B981" strokeWidth={2} />
//               <Text style={styles.selectedBadgeText}>Selected</Text>
//             </View>
//           )}
//         </View>
//       </View>
//     );
//   };

//   const FilterButton = ({
//     filter,
//     label,
//     count,
//   }: {
//     filter: "all" | "critical" | "low" | "normal";
//     label: string;
//     count: number;
//   }) => {
//     const isActive = selectedCategory === filter;
//     const color = filter === "all" ? "#4F46E5" : getStatusColor(filter);

//     return (
//       <TouchableOpacity
//         style={[
//           styles.filterButton,
//           isActive && { backgroundColor: color + "15", borderColor: color },
//         ]}
//         onPress={() => setSelectedCategory(filter)}
//       >
//         <Text
//           style={[
//             styles.filterButtonText,
//             isActive && { color: color, fontWeight: "600" },
//           ]}
//         >
//           {label}
//         </Text>
//         <View
//           style={[
//             styles.filterCount,
//             { backgroundColor: isActive ? color : "#E5E7EB" },
//           ]}
//         >
//           <Text
//             style={[
//               styles.filterCountText,
//               { color: isActive ? "#FFFFFF" : "#6B7280" },
//             ]}
//           >
//             {count}
//           </Text>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // for bottom summary
//   const totalSessionSelected = Object.values(sessionSelectedMap).reduce(
//     (s, v) => s + v,
//     0
//   );

//   const mergedTotalSelected = Object.entries(sessionSelectedMap).reduce((sum, [part_id, qty]) => {
//     return sum + qty;
//   }, 0);
  
//   const typesSelected = Object.keys(sessionSelectedMap).length;
//   // const combinedTotalSelected = previousTotalSelected + totalSessionSelected;

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <StatusBar style="dark" />
//         <ActivityIndicator size="large" color="#4F46E5" />
//         <Text style={styles.loadingText}>Loading Inventory...</Text>
//       </View>
//     );
//   }

//   const criticalCount = items.filter(
//     (item) => getItemStatus(item.quantity) === "critical"
//   ).length;
//   const lowCount = items.filter(
//     (item) => getItemStatus(item.quantity) === "low"
//   ).length;
//   const normalCount = items.filter(
//     (item) => getItemStatus(item.quantity) === "normal"
//   ).length;
//   const totalSelected = selectedItems.reduce(
//     (sum, item) => sum + item.selected,
//     0
//   );
//   const combinedTotalSelected = previousTotalSelected + totalSelected;

//   // {showFinalReview ? (
//   //  <FinalReviewScreen selectedInventory={finalInventory} />

//   // ) : (
//   //   <InventoryManagementScreen/>
//   // )}

//   return (
//     <>
//       <SafeAreaView style={styles.container}>
//         <StatusBar style="dark" />

//         {/* Header */}
//         <View style={styles.header}>
//           <TouchableOpacity
//             style={styles.backButton}
//             onPress={() => router.back()}
//           >
//             <ArrowLeft size={20} color="#1E293B" strokeWidth={2} />
//           </TouchableOpacity>
//           <View style={styles.headerCenter}>
//             <Text style={styles.headerTitle}>Select Parts</Text>
//             <Text style={styles.headerSubtitle}>
//               {machineId
//                 ? `Machine: ${machineId}`
//                 : "Choose items for maintenance"}
//             </Text>
//           </View>
//           {(previousTotalSelected > 0 || totalSessionSelected > 0) && (
//             <View style={styles.selectedIndicator}>
//               <Text style={styles.selectedCount}>{mergedTotalSelected}</Text>
//             </View>
//           )}
//         </View>

//         {/* Search Bar */}
//         <View style={styles.searchSection}>
//           <View style={styles.searchContainer}>
//             <Search size={16} color="#9CA3AF" strokeWidth={2} />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search parts or IDs..."
//               value={searchQuery}
//               onChangeText={setSearchQuery}
//               placeholderTextColor="#9CA3AF"
//             />
//           </View>
//         </View>

//         {/* Filter Buttons */}
//         <View style={styles.filterSection}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             <View style={styles.filterButtons}>
//               <FilterButton filter="all" label="All" count={items.length} />
//               <FilterButton
//                 filter="critical"
//                 label="Critical"
//                 count={criticalCount}
//               />
//               <FilterButton filter="low" label="Low Stock" count={lowCount} />
//               <FilterButton
//                 filter="normal"
//                 label="Normal"
//                 count={normalCount}
//               />
//             </View>
//           </ScrollView>
//         </View>

//         {/* Items List */}
//         <ScrollView
//           style={styles.content}
//           showsVerticalScrollIndicator={false}
//           refreshControl={
//             <RefreshControl
//               refreshing={refreshing}
//               onRefresh={() => {
//                 setRefreshing(true);
//                 fetchInventoryItems();
//               }}
//             />
//           }
//         >
//           <View style={styles.itemsSection}>
//             <Text style={styles.sectionTitle}>
//               Available Parts ({filteredItems.length})
//             </Text>

//             {filteredItems.length > 0 ? (
//               <FlatList
//                 data={filteredItems}
//                 keyExtractor={(item) => item.id.toString()}
//                 renderItem={({ item }) => <InventoryItemCard item={item} />}
//                 scrollEnabled={false}
//                 showsVerticalScrollIndicator={false}
//               />
//             ) : (
//               <View style={styles.emptyState}>
//                 <Package size={40} color="#9CA3AF" strokeWidth={1.5} />
//                 <Text style={styles.emptyTitle}>No Items Found</Text>
//                 <Text style={styles.emptySubtitle}>
//                   {searchQuery || selectedCategory !== "all"
//                     ? "Try adjusting your search or filters"
//                     : "No inventory items available."}
//                 </Text>
//               </View>
//             )}
//           </View>
//         </ScrollView>

//         {/* Selected Items Summary & Confirm Button */}
       
//         <View style={styles.bottomSection}>
//           <View style={styles.selectedSummary}>
//             <View style={styles.summaryInfo}>
//               <Text style={styles.summaryTitle}>Selected Items</Text>
//               <Text style={styles.summarySubtitle}>
//                 {typesSelected} types, {totalSessionSelected} total items
//               </Text>
//             </View>
//             <TouchableOpacity
//               style={styles.confirmButton}
//               onPress={handleConfirmSelection}
//             >
//               <ShoppingCart size={16} color="#FFFFFF" strokeWidth={2} />
//               <Text style={styles.confirmButtonText}>Confirm Selection</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
        
//       </SafeAreaView>
//     </>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F8FAFC",
//   },

//   // Loading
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

//   // Header
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingTop: verticalScale(40),
//     paddingBottom: verticalScale(16),
//     paddingHorizontal: scale(16),
//     backgroundColor: "#FFFFFF",
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: verticalScale(2) },
//     shadowOpacity: 0.05,
//     shadowRadius: scale(8),
//     elevation: 3,
//   },
//   backButton: {
//     width: scale(36),
//     height: verticalScale(36),
//     borderRadius: scale(18),
//     backgroundColor: "#F8FAFC",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: scale(12),
//   },
//   headerCenter: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: moderateScale(18),
//     fontWeight: "700",
//     color: "#1E293B",
//     letterSpacing: scale(-0.3),
//   },
//   headerSubtitle: {
//     fontSize: moderateScale(12),
//     color: "#64748B",
//     fontWeight: "500",
//     marginTop: verticalScale(1),
//   },

//   listContainer: {
//     padding: scale(15),
//   },
//   selectedIndicator: {
//     width: scale(32),
//     height: verticalScale(32),
//     borderRadius: scale(16),
//     backgroundColor: "#4F46E5",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   selectedCount: {
//     color: "#FFFFFF",
//     fontSize: moderateScale(12),
//     fontWeight: "700",
//   },

//   // Search
//   searchSection: {
//     paddingHorizontal: scale(16),
//     paddingVertical: verticalScale(12),
//     backgroundColor: "#FFFFFF",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     paddingHorizontal: scale(12),
//     paddingVertical: verticalScale(10),
//     borderRadius: scale(10),
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   searchInput: {
//     flex: 1,
//     marginLeft: scale(8),
//     fontSize: moderateScale(14),
//     color: "#1E293B",
//     fontWeight: "500",
//   },

//   // Filters
//   filterSection: {
//     paddingHorizontal: scale(16),
//     paddingBottom: verticalScale(12),
//     backgroundColor: "#FFFFFF",
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: "#F1F5F9",
//   },
//   filterButtons: {
//     flexDirection: "row",
//     gap: scale(8),
//   },
//   filterButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     paddingHorizontal: scale(12),
//     paddingVertical: verticalScale(6),
//     borderRadius: scale(16),
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   filterButtonText: {
//     fontSize: moderateScale(12),
//     fontWeight: "500",
//     color: "#64748B",
//     marginRight: scale(6),
//   },
//   filterCount: {
//     paddingHorizontal: scale(6),
//     paddingVertical: verticalScale(2),
//     borderRadius: scale(8),
//     minWidth: scale(18),
//     alignItems: "center",
//   },
//   filterCountText: {
//     fontSize: moderateScale(10),
//     fontWeight: "600",
//   },

//   // Content
//   content: {
//     flex: 1,
//   },
//   itemsSection: {
//     padding: scale(16),
//   },
//   sectionTitle: {
//     fontSize: moderateScale(16),
//     fontWeight: "700",
//     color: "#1E293B",
//     marginBottom: verticalScale(12),
//     letterSpacing: scale(-0.3),
//   },

//   // Item Card
//   itemCard: {
//     backgroundColor: "#FFFFFF",
//     borderRadius: scale(12),
//     padding: scale(16),
//     marginBottom: verticalScale(12),
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: verticalScale(2) },
//     shadowOpacity: 0.04,
//     shadowRadius: scale(8),
//     elevation: 2,
//     borderWidth: 1,
//     borderColor: "#F1F5F9",
//   },
//   itemHeader: {
//     marginBottom: verticalScale(12),
//   },
//   itemInfo: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//   },
//   statusIndicator: {
//     marginRight: scale(12),
//     marginTop: verticalScale(2),
//   },
//   itemDetails: {
//     flex: 1,
//   },
//   itemName: {
//     fontSize: moderateScale(16),
//     fontWeight: "600",
//     color: "#1E293B",
//     marginBottom: verticalScale(4),
//   },
//   itemId: {
//     fontSize: moderateScale(12),
//     color: "#64748B",
//     fontWeight: "500",
//     marginBottom: verticalScale(2),
//   },
//   itemLocation: {
//     fontSize: moderateScale(12),
//     color: "#94A3B8",
//     fontWeight: "500",
//     marginBottom: verticalScale(2),
//   },
//   reorderText: {
//     fontSize: moderateScale(11),
//     color: "#94A3B8",
//     fontWeight: "500",
//   },
//   selectionSection: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: verticalScale(12),
//     paddingTop: verticalScale(12),
//     borderTopWidth: StyleSheet.hairlineWidth,
//     borderTopColor: "#F1F5F9",
//   },
//   quantityInfo: {
//     flex: 1,
//   },
//   quantityLabel: {
//     fontSize: moderateScale(12),
//     color: "#64748B",
//     fontWeight: "500",
//     marginBottom: verticalScale(4),
//   },
//   selectedQuantity: {
//     fontSize: moderateScale(14),
//     fontWeight: "700",
//   },
//   quantityControls: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: scale(8),
//   },
//   quantityButton: {
//     width: scale(32),
//     height: verticalScale(32),
//     borderRadius: scale(16),
//     backgroundColor: "#F8FAFC",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   quantityButtonDisabled: {
//     backgroundColor: "#F1F5F9",
//     borderColor: "#E2E8F0",
//   },
//   quantityDisplay: {
//     minWidth: scale(40),
//     alignItems: "center",
//   },
//   quantityDisplayText: {
//     fontSize: moderateScale(16),
//     fontWeight: "700",
//     color: "#1E293B",
//   },
//   itemFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   statusBadge: {
//     paddingHorizontal: scale(8),
//     paddingVertical: verticalScale(4),
//     borderRadius: scale(8),
//   },
//   statusText: {
//     fontSize: moderateScale(10),
//     fontWeight: "600",
//   },
//   selectedBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F0FDF4",
//     paddingHorizontal: scale(8),
//     paddingVertical: verticalScale(4),
//     borderRadius: scale(8),
//   },
//   selectedBadgeText: {
//     fontSize: moderateScale(10),
//     fontWeight: "600",
//     color: "#10B981",
//     marginLeft: scale(4),
//   },

//   // Bottom Section
//   bottomSection: {
//     backgroundColor: "#FFFFFF",
//     borderTopWidth: StyleSheet.hairlineWidth,
//     borderTopColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: verticalScale(-2) },
//     shadowOpacity: 0.05,
//     shadowRadius: scale(8),
//     elevation: 3,
//   },
//   selectedSummary: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: scale(16),
//     paddingVertical: verticalScale(16),
//   },
//   summaryInfo: {
//     flex: 1,
//   },
//   summaryTitle: {
//     fontSize: moderateScale(14),
//     fontWeight: "600",
//     color: "#1E293B",
//     marginBottom: verticalScale(2),
//   },
//   summarySubtitle: {
//     fontSize: moderateScale(12),
//     color: "#64748B",
//     fontWeight: "500",
//   },
//   confirmButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#4F46E5",
//     paddingHorizontal: scale(16),
//     paddingVertical: verticalScale(10),
//     borderRadius: scale(10),
//     shadowColor: "#4F46E5",
//     shadowOffset: { width: 0, height: verticalScale(2) },
//     shadowOpacity: 0.3,
//     shadowRadius: scale(4),
//     elevation: 3,
//   },
//   confirmButtonText: {
//     color: "#FFFFFF",
//     fontSize: moderateScale(12),
//     fontWeight: "600",
//     marginLeft: scale(6),
//   },

//   // Empty State
//   emptyState: {
//     alignItems: "center",
//     paddingVertical: verticalScale(32),
//   },
//   emptyTitle: {
//     fontSize: moderateScale(16),
//     fontWeight: "600",
//     color: "#374151",
//     marginTop: verticalScale(12),
//     marginBottom: verticalScale(6),
//   },
//   emptySubtitle: {
//     fontSize: moderateScale(12),
//     color: "#9CA3AF",
//     textAlign: "center",
//     lineHeight: verticalScale(16),
//   },
// });
/*
 * INVENTORY MANAGEMENT PAGE
 * This page allows users to select and manage inventory items for maintenance tasks.
 * Currently accessible through the maintenance assistant chat.
 * Fully functional and integrated with the chat workflow.
 */
