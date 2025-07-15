import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  ActivityIndicator, 
  TouchableOpacity, 
  ScrollView,
  RefreshControl,
  Dimensions,
  TextInput,
  Modal
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ArrowLeft, Search, Filter, ShoppingCart, Package, Star, Heart, Grid3x3 as Grid, List } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface InventoryItem {
  id: number;
  name: string;
  partNumber: string;
  category: string;
  unitPrice: number;
  supplier: string;
  description: string;
  machineCompatibility: string[];
  availability: 'available' | 'limited' | 'unavailable';
  rating: number;
  image?: string;
  specifications: {
    material?: string;
    dimensions?: string;
    weight?: string;
    warranty?: string;
  };
}

const InventoryPage = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [cart, setCart] = useState<number[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);

  // Mock inventory catalog data
  const mockInventoryData: InventoryItem[] = [
    {
      id: 1,
      name: 'Industrial Gearbox - Type A',
      partNumber: 'GB-001-A',
      category: 'Gearboxes',
      unitPrice: 2500.00,
      supplier: 'MechTech Solutions',
      description: 'Heavy-duty industrial gearbox for manufacturing equipment with high torque capacity',
      machineCompatibility: ['CNC Machine 1', 'Press Machine A', 'Conveyor System'],
      availability: 'available',
      rating: 4.8,
      specifications: {
        material: 'Cast Iron',
        dimensions: '300x200x150mm',
        weight: '45kg',
        warranty: '2 years'
      }
    },
    {
      id: 2,
      name: 'Hydraulic Pump Assembly',
      partNumber: 'HP-205-B',
      category: 'Hydraulics',
      unitPrice: 1800.00,
      supplier: 'HydroMax Industries',
      description: 'High-pressure hydraulic pump for press operations with variable displacement',
      machineCompatibility: ['Hydraulic Press 1', 'Hydraulic Press 2'],
      availability: 'limited',
      rating: 4.6,
      specifications: {
        material: 'Steel Alloy',
        dimensions: '250x180x120mm',
        weight: '32kg',
        warranty: '18 months'
      }
    },
    {
      id: 3,
      name: 'Motor Bearing Set',
      partNumber: 'BR-150-C',
      category: 'Bearings',
      unitPrice: 125.00,
      supplier: 'Precision Bearings Co.',
      description: 'Precision ball bearings for electric motors with sealed design',
      machineCompatibility: ['Motor Assembly 1', 'Motor Assembly 2', 'Conveyor Motor'],
      availability: 'available',
      rating: 4.9,
      specifications: {
        material: 'Chrome Steel',
        dimensions: '50x25x15mm',
        weight: '0.8kg',
        warranty: '1 year'
      }
    },
    {
      id: 4,
      name: 'Control Valve - Pneumatic',
      partNumber: 'CV-300-D',
      category: 'Valves',
      unitPrice: 350.00,
      supplier: 'AirFlow Systems',
      description: 'Pneumatic control valve for automated systems with quick response',
      machineCompatibility: ['Pneumatic System A', 'Assembly Line 1'],
      availability: 'available',
      rating: 4.7,
      specifications: {
        material: 'Brass',
        dimensions: '80x60x40mm',
        weight: '1.2kg',
        warranty: '3 years'
      }
    },
    {
      id: 5,
      name: 'Drive Belt - Heavy Duty',
      partNumber: 'DB-450-E',
      category: 'Belts',
      unitPrice: 85.00,
      supplier: 'Industrial Belts Ltd',
      description: 'Reinforced drive belt for heavy machinery with extended life',
      machineCompatibility: ['Conveyor System', 'Packaging Machine'],
      availability: 'available',
      rating: 4.5,
      specifications: {
        material: 'Rubber Composite',
        dimensions: '2000x50x12mm',
        weight: '2.5kg',
        warranty: '6 months'
      }
    },
    {
      id: 6,
      name: 'Servo Motor Controller',
      partNumber: 'SM-600-F',
      category: 'Electronics',
      unitPrice: 950.00,
      supplier: 'AutoTech Electronics',
      description: 'Digital servo motor controller with feedback and programmable settings',
      machineCompatibility: ['CNC Machine 1', 'CNC Machine 2', 'Robotic Arm'],
      availability: 'available',
      rating: 4.8,
      specifications: {
        material: 'Aluminum Housing',
        dimensions: '150x100x60mm',
        weight: '1.8kg',
        warranty: '2 years'
      }
    },
    {
      id: 7,
      name: 'Cooling System Radiator',
      partNumber: 'CR-800-G',
      category: 'Cooling',
      unitPrice: 680.00,
      supplier: 'CoolTech Industries',
      description: 'Industrial radiator for machine cooling systems with high efficiency',
      machineCompatibility: ['Injection Molding Machine', 'Furnace System'],
      availability: 'limited',
      rating: 4.4,
      specifications: {
        material: 'Aluminum',
        dimensions: '400x300x50mm',
        weight: '8.5kg',
        warranty: '1 year'
      }
    },
    {
      id: 8,
      name: 'Safety Switch Assembly',
      partNumber: 'SS-100-H',
      category: 'Safety',
      unitPrice: 45.00,
      supplier: 'SafeGuard Components',
      description: 'Emergency safety switch for machine operations with tamper-proof design',
      machineCompatibility: ['All Machines'],
      availability: 'available',
      rating: 4.9,
      specifications: {
        material: 'Plastic Housing',
        dimensions: '60x40x30mm',
        weight: '0.3kg',
        warranty: '5 years'
      }
    }
  ];

  const categories = ['All', 'Gearboxes', 'Hydraulics', 'Bearings', 'Valves', 'Belts', 'Electronics', 'Cooling', 'Safety'];

  const fetchInventoryData = async () => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setItems(mockInventoryData);
      setFilteredItems(mockInventoryData);
    } catch (error) {
      console.error('Error fetching inventory data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);

  useEffect(() => {
    filterItems();
  }, [searchQuery, selectedCategory, items]);

  const filterItems = () => {
    let filtered = items;
    
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.partNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.supplier.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }
    
    setFilteredItems(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchInventoryData();
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'available': return '#10B981';
      case 'limited': return '#F59E0B';
      case 'unavailable': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getAvailabilityText = (availability: string) => {
    switch (availability) {
      case 'available': return 'Available';
      case 'limited': return 'Limited Stock';
      case 'unavailable': return 'Out of Stock';
      default: return 'Unknown';
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'Gearboxes': '#4F46E5',
      'Hydraulics': '#DC2626',
      'Bearings': '#059669',
      'Valves': '#7C3AED',
      'Belts': '#EA580C',
      'Electronics': '#0891B2',
      'Cooling': '#0D9488',
      'Safety': '#BE123C'
    };
    return colors[category] || '#6B7280';
  };

  const toggleCart = (itemId: number) => {
    setCart(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const toggleFavorite = (itemId: number) => {
    setFavorites(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={12}
        color={index < Math.floor(rating) ? '#F59E0B' : '#E5E7EB'}
        fill={index < Math.floor(rating) ? '#F59E0B' : 'transparent'}
        strokeWidth={1}
      />
    ));
  };

  const InventoryItemCard = ({ item }: { item: InventoryItem }) => {
    const availabilityColor = getAvailabilityColor(item.availability);
    const categoryColor = getCategoryColor(item.category);
    const isInCart = cart.includes(item.id);
    const isFavorite = favorites.includes(item.id);

    return (
      <TouchableOpacity style={styles.itemCard} activeOpacity={0.7}>
        <View style={styles.itemHeader}>
          <View style={styles.itemTitleContainer}>
            <View style={[styles.categoryIcon, { backgroundColor: categoryColor + '15' }]}>
              <Package size={20} color={categoryColor} strokeWidth={2} />
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPartNumber}>Part #: {item.partNumber}</Text>
              <View style={styles.ratingContainer}>
                <View style={styles.stars}>
                  {renderStars(item.rating)}
                </View>
                <Text style={styles.ratingText}>({item.rating})</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.favoriteButton}
            onPress={() => toggleFavorite(item.id)}
          >
            <Heart 
              size={20} 
              color={isFavorite ? '#EF4444' : '#9CA3AF'} 
              fill={isFavorite ? '#EF4444' : 'transparent'}
              strokeWidth={2} 
            />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.itemDescription}>{item.description}</Text>
        
        <View style={styles.compatibilitySection}>
          <Text style={styles.compatibilityLabel}>Compatible with:</Text>
          <Text style={styles.compatibilityText}>
            {item.machineCompatibility.slice(0, 2).join(', ')}
            {item.machineCompatibility.length > 2 && ` +${item.machineCompatibility.length - 2} more`}
          </Text>
        </View>

        <View style={styles.specificationsSection}>
          <Text style={styles.specificationsLabel}>Specifications:</Text>
          <View style={styles.specGrid}>
            {item.specifications.material && (
              <Text style={styles.specItem}>Material: {item.specifications.material}</Text>
            )}
            {item.specifications.dimensions && (
              <Text style={styles.specItem}>Size: {item.specifications.dimensions}</Text>
            )}
            {item.specifications.warranty && (
              <Text style={styles.specItem}>Warranty: {item.specifications.warranty}</Text>
            )}
          </View>
        </View>

        <View style={styles.itemFooter}>
          <View style={styles.priceSection}>
            <Text style={styles.priceLabel}>Price</Text>
            <Text style={styles.priceValue}>${item.unitPrice.toFixed(2)}</Text>
            <View style={[styles.availabilityBadge, { backgroundColor: availabilityColor + '15' }]}>
              <Text style={[styles.availabilityText, { color: availabilityColor }]}>
                {getAvailabilityText(item.availability)}
              </Text>
            </View>
          </View>
          <TouchableOpacity 
            style={[styles.cartButton, isInCart && styles.cartButtonActive]}
            onPress={() => toggleCart(item.id)}
            disabled={item.availability === 'unavailable'}
          >
            <ShoppingCart 
              size={18} 
              color={isInCart ? '#FFFFFF' : '#4F46E5'} 
              strokeWidth={2} 
            />
            <Text style={[styles.cartButtonText, isInCart && styles.cartButtonTextActive]}>
              {isInCart ? 'Added' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const FilterModal = () => (
    <Modal
      visible={showFilters}
      transparent
      animationType="slide"
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.filterModal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter by Category</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <Text style={styles.modalClose}>Done</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.categoryList}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryItem,
                  selectedCategory === category && styles.selectedCategory
                ]}
                onPress={() => {
                  setSelectedCategory(category);
                  setShowFilters(false);
                }}
              >
                <Text style={[
                  styles.categoryText,
                  selectedCategory === category && styles.selectedCategoryText
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading Parts Catalog...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Parts Catalog</Text>
          <Text style={styles.headerSubtitle}>Browse & Purchase</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.headerAction}
            onPress={() => setShowFilters(true)}
          >
            <Filter size={20} color="#64748B" strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.cartIconContainer}>
            <ShoppingCart size={20} color="#64748B" strokeWidth={2} />
            {cart.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cart.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search size={20} color="#9CA3AF" strokeWidth={2} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search parts, numbers, or suppliers..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>

        {/* Category Filter Pills */}
        <View style={styles.categoryPills}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryPill,
                  selectedCategory === category && styles.activeCategoryPill
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text style={[
                  styles.categoryPillText,
                  selectedCategory === category && styles.activeCategoryPillText
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Parts List */}
        <View style={styles.itemsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Available Parts ({filteredItems.length})
            </Text>
            <View style={styles.viewToggle}>
              <TouchableOpacity 
                style={[styles.viewButton, viewMode === 'list' && styles.activeViewButton]}
                onPress={() => setViewMode('list')}
              >
                <List size={16} color={viewMode === 'list' ? '#FFFFFF' : '#64748B'} strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.viewButton, viewMode === 'grid' && styles.activeViewButton]}
                onPress={() => setViewMode('grid')}
              >
                <Grid size={16} color={viewMode === 'grid' ? '#FFFFFF' : '#64748B'} strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
          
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
              <Text style={styles.emptyTitle}>No Parts Found</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery || selectedCategory !== 'All' 
                  ? 'Try adjusting your search or filters'
                  : 'No parts available at the moment.'
                }
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <FilterModal />
    </View>
  );
};

export default InventoryPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  
  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000',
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
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAction: {
    padding: 8,
    marginLeft: 8,
  },
  cartIconContainer: {
    padding: 8,
    marginLeft: 8,
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  // Content
  content: {
    flex: 1,
  },

  // Search Section
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '500',
  },

  // Category Pills
  categoryPills: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  categoryPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeCategoryPill: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  categoryPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  activeCategoryPillText: {
    color: '#FFFFFF',
  },

  // Items Section
  itemsSection: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: -0.3,
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 2,
  },
  viewButton: {
    padding: 8,
    borderRadius: 6,
  },
  activeViewButton: {
    backgroundColor: '#4F46E5',
  },

  // Item Card
  itemCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemTitleContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  itemPartNumber: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stars: {
    flexDirection: 'row',
    marginRight: 6,
  },
  ratingText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  favoriteButton: {
    padding: 4,
  },
  itemDescription: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    marginBottom: 16,
  },
  compatibilitySection: {
    marginBottom: 16,
  },
  compatibilityLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  compatibilityText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  specificationsSection: {
    marginBottom: 20,
  },
  specificationsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  specItem: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 4,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceSection: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
    marginBottom: 2,
  },
  priceValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 6,
  },
  availabilityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  availabilityText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4F46E5',
  },
  cartButtonActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  cartButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
    marginLeft: 6,
  },
  cartButtonTextActive: {
    color: '#FFFFFF',
  },

  // Filter Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  filterModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },
  modalClose: {
    fontSize: 16,
    color: '#4F46E5',
    fontWeight: '600',
  },
  categoryList: {
    paddingHorizontal: 20,
  },
  categoryItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  selectedCategory: {
    backgroundColor: '#4F46E515',
  },
  categoryText: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: '#4F46E5',
    fontWeight: '600',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
  },
});
