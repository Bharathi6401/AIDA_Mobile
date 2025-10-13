import React from 'react';
import { TouchableOpacity, StyleSheet, Dimensions, Text, View, Image } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
const { width } = Dimensions.get('window');

interface ModuleCardProps {
  module: {
    id: number;
    title: string;
    subtitle: string;
    icon: any;
    image: any;
    iconColor: string;
    bgColor: string;
  };
}

export default function ModuleCard({ module }: ModuleCardProps) {
  const handlePress = () => {
    requestAnimationFrame(() => {
      if (module.id === 1) {
        router.push('/(tabs)/tasks');
      } else if (module.id === 2) {
        router.push('/(tabs)/machine_wise_task');
      } else if (module.id === 3) {
        router.push('/quality-control');
      } else if (module.id === 4) {
        router.push('/inventory');
      } else if (module.id === 5) {
        router.push('/guided_maintenance');
      } else if (module.id === 6) {
        router.push('/Ticket');
      }
    });
  };

  const IconComponent = module.icon;

  return (
    <TouchableOpacity 
      style={styles.moduleCard}
      onPress={handlePress}
      activeOpacity={0.7}
      delayPressIn={0} 
    >
      {/* Image Container */}
      <View style={styles.imageContainer}>
        <Image 
          source={module.image} 
          style={styles.moduleImage}
          resizeMode="cover"
        />
        {/* Gradient Overlay */}
        <View style={styles.imageOverlay} />
         {module.badgeCount !== undefined && module.badgeCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {module.badgeCount > 99 ? '99+' : module.badgeCount}
          </Text>
        </View>
      )}
        
        {/* Icon Badge */}
        {/* <View style={[styles.iconBadge, { backgroundColor: module.iconColor }]}>
          <IconComponent size={18} color="#FFFFFF" strokeWidth={2.5} />
        </View> */}
      </View>

      {/* Content Container */}
      <View style={styles.contentContainer}>
        <View style={styles.textContent}>
          <Text style={styles.moduleTitle} >
            {module.title}
          </Text>
          {/* <Text style={styles.moduleSubtitle} numberOfLines={1}>
            {module.subtitle}
          </Text> */}
        </View>

      </View>

      {/* Status Indicator */}
      {/* <View style={styles.statusContainer}>
        <View style={[styles.statusDot, { backgroundColor: module.iconColor }]} />
        <Text style={styles.statusText}>Active</Text>
      </View> */}

      {/* Bottom Accent Line */}
      {/* <View style={[styles.accentLine, { backgroundColor: module.iconColor }]} /> */}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  moduleCard: {
  flexBasis: (width - 60) / 2, // adjusts automatically for device width
  height: width * 0.35, // proportional height
  // backgroundColor: '#FFFFFF',
  // borderRadius: 16,
  marginBottom: 20,
  // overflow: 'hidden',
  // shadowColor: '#000000',
  // shadowOffset: { width: 0, height: 8 },
  // shadowOpacity: 0.12,
  // shadowRadius: 16,
  // elevation: 8,
  // borderWidth: 1,
  // borderColor: '#d3d2d2ff',
},

  // Image Section
  imageContainer: {
    height: '70%',
    position: 'relative',
    // overflow: 'hidden',
  },

  moduleImage: {
    width: '100%',
    height: '100%',
    objectFit: "contain"
  },

  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    // backgroundColor: 'rgba(112, 110, 110, 0.25)',
  },

  iconBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  // Content Section
  contentContainer: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
    alignItems:'center'
  },

  textContent: {
    flex: 1,
  },

  moduleTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1E293B',
    marginBottom: 2,
    letterSpacing: 0.3,
    // lineHeight: 18,
  },

  moduleSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
    lineHeight: 14,
  },

  actionContainer: {
    alignItems: 'flex-end',
    marginTop: 4,
  },

  arrowButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Status Section
  statusContainer: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },

  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginRight: 4,
  },

  statusText: {
    fontSize: 8,
    fontWeight: '600',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Accent Elements
  accentLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
  },
 badge: {
    position: "absolute",
    top: 1,
    right: 35,
    backgroundColor: "#ce2121ff",
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    zIndex: 10,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
});
