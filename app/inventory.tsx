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
  TextInput,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import {
  ArrowLeft,
  Search,
  Filter,
  Package,
  TriangleAlert as AlertTriangle,
  CircleCheck as CheckCircle,
} from "lucide-react-native";
import apiClient from "@/lib/apiClient";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";

interface InventoryItem {
  id: number;
  part_id: string;
  part_name: string;
  quantity: number;
  maximum_qty: number;
  minimum_qty: number;
}

const InventoryPage = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "critical" | "low" | "others"
  >("all");

  const fetchInventoryData = async () => {
    try {
      const response = await apiClient.get(
        "maintenance/fetch-item/inventory-app"
      );
      setItems(response.data);
      setFilteredItems(response.data);
      Toast.show({
        type: "success",
        text1: "Inventory loaded successfully",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to load inventory",
        text2: "Please check your connection or try again later.",
      });
      console.error("Error fetching inventory data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  const fetchInventoryfilter = async () => {
    try {
      const response = await apiClient.post(
        "maintenance/fetch-item/inventory_filter",
        { filter: selectedFilter === "others" ? "all" : selectedFilter }
      );

      setItems(response.data);
      setFilteredItems(response.data);

      Toast.show({
        type: "success",
        text1: "Inventory loaded successfully",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to load inventory",
        text2: "Please check your connection or try again later.",
      });
      console.error("Error fetching inventory data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);
  useEffect(() => {
    fetchInventoryfilter();
  }, [selectedFilter]);

  useEffect(() => {
    filterItems();
  }, [searchQuery, items]);
  const filterItems = () => {
    let filtered = items;

    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.part_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.part_id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredItems(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchInventoryfilter();
  };

  // const getItemStatus = (quantity: number): "critical" | "low" | "others" => {
  //   if (quantity <= 10) return "critical";
  //   if (quantity <= 30) return "low";
  //   return "others";
  // };
  const getItemStatus = (
    quantity: number,
    minimum_qty: number,
    maximum_qty: number
  ): "critical" | "low" | "others" => {
    if (quantity <= minimum_qty) return "critical";
    const lowThreshold = minimum_qty + 0.2 * (maximum_qty - minimum_qty);
    if (quantity <= lowThreshold) return "low";
    return "others";
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "#EF4444";
      case "low":
        return "#F59E0B";
      case "others":
        return "#10B981";
      default:
        return "#6B7280";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "critical":
        return AlertTriangle;
      case "low":
        return AlertTriangle;
      case "others":
        return CheckCircle;
      default:
        return Package;
    }
  };

  const getReorderLevel = (quantity: number) => {
    if (quantity <= 10) return Math.ceil(quantity * 2);
    if (quantity <= 30) return Math.ceil(quantity * 1.5);
    return Math.ceil(quantity * 0.3);
  };

  const InventoryItemCard = ({ item }: { item: InventoryItem }) => {
    const status = getItemStatus(
      item.quantity,
      item.minimum_qty,
      item.maximum_qty
    );
    // const status = getItemStatus(item.quantity);
    const statusColor = getStatusColor(status);
    const StatusIcon = getStatusIcon(status);
    const reorderLevel = getReorderLevel(item.quantity);
    const needsReorder = item.quantity <= reorderLevel || status === "critical";
    const handleReorder = () => {
      console.log(`Reordering ${item.part_name} (ID: ${item.part_id})`);
    };

    return (
      <TouchableOpacity style={styles.itemCard} activeOpacity={0.7}>
        <View style={styles.cardContent}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.part_name}</Text>
            <Text style={styles.itemId}>ID: {item.part_id}</Text>
          </View>

          <View style={styles.statusIndicator}>
            <StatusIcon size={20} color={statusColor} strokeWidth={2} />
          </View>
        </View>

        <View style={styles.quantityRow}>
          <View style={styles.quantityItem}>
            <Text style={styles.quantityText}>
              Available:{" "}
              <Text style={[styles.quantityValue, { color: statusColor }]}>
                {item.quantity}
              </Text>
            </Text>
          </View>
          <View style={styles.quantityItem}>
            <Text style={styles.quantityText}>
              Reorder Level:{" "}
              <Text style={styles.reorderValue}>{reorderLevel}</Text>
            </Text>
          </View>
        </View>

        {needsReorder && (
          <View style={styles.reorderButtonContainer}>
            <TouchableOpacity
              style={styles.reorderButton}
              onPress={handleReorder}
              activeOpacity={0.8}
            >
              <Text style={styles.reorderButtonText}>Reorder Required</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const FilterButton = ({
    filter,
    label,
    // count,
  }: {
    filter: "all" | "critical" | "low" | "others";
    label: string;
    // count: number;
  }) => {
    const isActive = selectedFilter === filter;
    const color = filter === "all" ? "#4F46E5" : getStatusColor(filter);

    return (
      <TouchableOpacity
        style={[
          styles.filterButton,
          isActive && { backgroundColor: color + "15", borderColor: color },
        ]}
        onPress={() => setSelectedFilter(filter)}
      >
        <Text
          style={[
            styles.filterButtonText,
            isActive && { color: color, fontWeight: "600" },
          ]}
        >
          {label}
        </Text>
        {/* <View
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
        </View> */}
      </TouchableOpacity>
    );
  };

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
    (item) =>
      getItemStatus(item.quantity, item.minimum_qty, item.maximum_qty) ===
      "critical"
  ).length;
  const lowCount = selectedFilter === "low" ? filteredItems.length : 0;
  const othersCount = selectedFilter === "others" ? filteredItems.length : 0;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Inventory</Text>
          <Text style={styles.headerSubtitle}>Parts & Stock Management</Text>
        </View>
        <TouchableOpacity style={styles.headerAction}>
          <Filter size={20} color="#64748B" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search size={20} color="#9CA3AF" strokeWidth={2} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search parts or IDs..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>
        <View style={styles.filterSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterButtons}>
              <FilterButton filter="all" label="All" />
              <FilterButton filter="critical" label="Critical" />
              <FilterButton filter="low" label="Low Qty" />
              <FilterButton filter="others" label="Others" />
            </View>
          </ScrollView>
        </View>
        <View style={styles.inventorySection}>
          <Text style={styles.sectionTitle}>
            Stock Items ({filteredItems.length})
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
              <Package size={48} color="#9CA3AF" strokeWidth={1.5} />
              <Text style={styles.emptyTitle}>No Items Found</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery || selectedFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : "No inventory items available."}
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
              contentContainerStyle={{ paddingHorizontal: 15 }}
              text1Style={{
                fontSize: 16,
                fontWeight: "600",
              }}
            />
          ),
          error: (props) => (
            <ErrorToast
              {...props}
              style={{ borderLeftColor: "#EF4444" }}
              text1Style={{
                fontSize: 16,
                fontWeight: "600",
              }}
              text2Style={{
                fontSize: 14,
              }}
            />
          ),
        }}
      />
    </View>
  );
};

export default InventoryPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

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
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1E293B",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
    marginTop: 2,
  },
  headerAction: {
    padding: 8,
  },
  content: {
    flex: 1,
  },

  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: "#1E293B",
    fontWeight: "500",
  },

  // Filter Section
  filterSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  filterButtons: {
    flexDirection: "row",
    gap: 12,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748B",
    marginRight: 8,
  },
  filterCount: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 24,
    alignItems: "center",
  },
  filterCountText: {
    fontSize: 12,
    fontWeight: "600",
  },

  inventorySection: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 16,
    letterSpacing: -0.3,
  },

  itemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 4,
  },
  itemId: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  statusIndicator: {
    padding: 4,
  },

  quantityRow: {
    flexDirection: "column",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  quantityItem: {
    flex: 1,
  },
  quantityText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  quantityValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  reorderValue: {
    fontSize: 16,
    color: "#1E293B",
    fontWeight: "700",
  },

  // Reorder Button Styles
  reorderButtonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  reorderButton: {
    backgroundColor: "#EF4444",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  reorderButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  emptyState: {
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

