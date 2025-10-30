import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  ImageBackground,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Truck, Wrench, Cog, Zap } from 'lucide-react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { Asset } from 'expo-asset';

const { width, height } = Dimensions.get('window');

interface Vehicle {
  id: number;
  Icon: any;
  color: string;
  size: number;
  speed: number;
  delay: number;
}

const vehicles: Vehicle[] = [
  { id: 1, Icon: Truck, color: '#4F46E5', size: 40, speed: 3000, delay: 0 },
  { id: 2, Icon: Wrench, color: '#DC2626', size: 35, speed: 2500, delay: 800 },
  { id: 3, Icon: Cog, color: '#059669', size: 38, speed: 3500, delay: 1600 },
  { id: 4, Icon: Zap, color: '#D97706', size: 32, speed: 2800, delay: 2400 },
];

// Assets to preload for LoginScreen
const assetsToPreload = [
  require('../assets/images/test_img.png'), // LoginScreen background
  require('../assets/images/test2_img.jpg'), // ForgotPassword background
  require('../assets/images/test2_img.jpg'), // ResetPassword background
];

export default function LoaderScreen() {
  const { token } = useAuthStore();
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Initializing Maintenance System...');
  const vehicleAnimations = useRef(vehicles.map(() => new Animated.Value(-100))).current;
  const progressAnimation = useRef(new Animated.Value(0)).current;
  const fadeAnimation = useRef(new Animated.Value(0)).current;

  // Preload assets function
  const preloadAssets = async () => {
    try {
      setStatusMessage('🖼️ Loading application assets...');
      
      // Preload images
      const imageAssets = assetsToPreload.map(image => {
        return Asset.fromModule(image).downloadAsync();
      });

      await Promise.all(imageAssets);
      
      setStatusMessage('✅ Assets loaded successfully!');
      setAssetsLoaded(true);
      
      return true;
    } catch (error) {
      // console.error('Error preloading assets:', error);
      setStatusMessage('⚠️ Some assets failed to load, continuing...');
      setAssetsLoaded(true); // Continue anyway
      return false;
    }
  };

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnimation, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Start vehicle animations
    const vehicleAnimationPromises = vehicles.map((vehicle, index) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          Animated.loop(
            Animated.timing(vehicleAnimations[index], {
              toValue: width + 100,
              duration: vehicle.speed,
              useNativeDriver: true,
            }),
            { iterations: -1 }
          ).start();
          resolve();
        }, vehicle.delay);
      });
    });

    // Start asset preloading
    preloadAssets();

    // Progress animation - slower to allow time for asset loading
    Animated.timing(progressAnimation, {
      toValue: 100,
      duration: 5000, // Increased duration
      useNativeDriver: false,
    }).start();

    // Progress listener
    const progressListener = progressAnimation.addListener(({ value }) => {
      setProgress(Math.round(value));
    });

    return () => {
      progressAnimation.removeListener(progressListener);
    };
  }, []);

  // Handle navigation when both progress and assets are ready
  useEffect(() => {
    if (progress >= 95 && assetsLoaded) {
      setStatusMessage('🚀 Ready to go!');
      
      const timer = setTimeout(() => {
        Animated.timing(fadeAnimation, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => {
          router.replace('/LoginScreen');
        });
      }, 1000); // Small delay to show "Ready to go!" message

      return () => clearTimeout(timer);
    }
  }, [progress, assetsLoaded]);

  // Update status messages based on progress
  useEffect(() => {
    if (!assetsLoaded) return; // Don't update if assets are still loading

    if (progress < 25) {
      setStatusMessage('🔧 Loading maintenance modules...');
    } else if (progress >= 25 && progress < 50) {
      setStatusMessage('⚙️ Connecting to systems...');
    } else if (progress >= 50 && progress < 75) {
      setStatusMessage('🚛 Preparing data...');
    } else if (progress >= 75 && progress < 95) {
      setStatusMessage('✅ Finalizing setup...');
    } else if (progress >= 95) {
      setStatusMessage('🚀 Ready to go!');
    }
  }, [progress, assetsLoaded]);

  const VehicleComponent = ({ vehicle, index }: { vehicle: Vehicle; index: number }) => (
    <Animated.View
      style={[
        styles.vehicle,
        {
          transform: [{ translateX: vehicleAnimations[index] }],
          top: 200 + (index * 80),
        },
      ]}
    >
      <View style={[styles.vehicleContainer, { backgroundColor: vehicle.color + '15' }]}>
        <vehicle.Icon
          size={vehicle.size}
          color={vehicle.color}
          strokeWidth={2}
        />
        {/* Vehicle shadow */}
        <View style={[styles.vehicleShadow, { backgroundColor: vehicle.color + '20' }]} />
        
        {/* Dust particles */}
        <View style={styles.dustContainer}>
          <View style={[styles.dustParticle, styles.dust1, { backgroundColor: vehicle.color + '30' }]} />
          <View style={[styles.dustParticle, styles.dust2, { backgroundColor: vehicle.color + '25' }]} />
          <View style={[styles.dustParticle, styles.dust3, { backgroundColor: vehicle.color + '20' }]} />
        </View>
      </View>
    </Animated.View>
  );

  return (
    <ImageBackground
      source={require('../assets/images/factory.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnimation }]}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>AIDA</Text>
            <Text style={styles.subtitle}>Manufacturing System</Text>
          </View>

          {/* Road */}
          <View style={styles.roadContainer}>
            {/* Vehicles */}
            {vehicles.map((vehicle, index) => (
              <VehicleComponent key={vehicle.id} vehicle={vehicle} index={index} />
            ))}
          </View>

          {/* Loading Section */}
          <View style={styles.loadingSection}>
            <Text style={styles.loadingText}>{statusMessage}</Text>
            
            {/* Progress Bar */}
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                <Animated.View
                  style={[
                    styles.progressBarFill,
                    {
                      width: progressAnimation.interpolate({
                        inputRange: [0, 100],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{progress}%</Text>
            </View>

            {/* Asset Loading Status */}
            <View style={styles.statusContainer}>
              <View style={styles.statusRow}>
                <View style={[
                  styles.statusIndicator, 
                  { backgroundColor: assetsLoaded ? '#10B981' : '#F59E0B' }
                ]} />
                <Text style={styles.statusItemText}>
                  {assetsLoaded ? 'Assets Ready' : 'Loading Assets...'}
                </Text>
              </View>
              <View style={styles.statusRow}>
                <View style={[
                  styles.statusIndicator, 
                  { backgroundColor: progress >= 95 ? '#10B981' : '#F59E0B' }
                ]} />
                <Text style={styles.statusItemText}>
                  {progress >= 95 ? 'System Ready' : 'Initializing System...'}
                </Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Industrial Maintenance & Quality Control</Text>
            <View style={styles.dots}>
              <View style={[styles.dot, styles.dotActive]} />
              <View style={styles.dot} />
              <View style={styles.dot} />
            </View>
          </View>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: 'center',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  
  // Header
  header: {
    alignItems: 'center',
    marginTop: 40,
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#E2E8F0',
    fontWeight: '600',
    marginTop: 8,
    letterSpacing: 2,
  },

  // Road
  roadContainer: {
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },

  // Vehicles
  vehicle: {
    position: 'absolute',
    zIndex: 10,
  },
  vehicleContainer: {
    padding: 15,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  vehicleShadow: {
    position: 'absolute',
    bottom: -8,
    left: 5,
    right: 5,
    height: 8,
    borderRadius: 20,
    transform: [{ scaleY: 0.3 }],
  },
  dustContainer: {
    position: 'absolute',
    right: -20,
    top: '50%',
  },
  dustParticle: {
    position: 'absolute',
    borderRadius: 10,
  },
  dust1: {
    width: 6,
    height: 6,
    right: 0,
    top: -10,
  },
  dust2: {
    width: 4,
    height: 4,
    right: 8,
    top: 0,
  },
  dust3: {
    width: 8,
    height: 8,
    right: 15,
    top: 5,
  },

  // Loading Section
  loadingSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loadingText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: 30,
    textAlign: 'center',
    minHeight: 25, // Prevent layout shift
  },
  progressBarContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  progressBarBackground: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  statusContainer: {
    marginTop: 20,
    alignItems: 'center',
    gap: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusItemText: {
    fontSize: 12,
    color: '#E2E8F0',
    fontWeight: '500',
  },

  // Footer
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
    marginBottom: 15,
  },
  dots: {
    flexDirection: 'row',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#4F46E5',
  },
});