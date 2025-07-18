import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Button } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Header from '@/components/home/Header';
import StatsCard from '@/components/home/StatsCard';
import ModuleCard from '@/components/home/ModuleCard';
import { modules, stats } from '../../data/moduleData';
import { useAuthStore } from '@/store/useAuthStore';
import LoaderScreen from 'app/LoaderScreen';

export default function SilverManufacturingApp() {
  const logout = useAuthStore((s) => s.logout);
  // const [isLoading, setIsLoading] = useState(true);

  //   useEffect(() => {
  //   // Show loading screen for 2.5 seconds
  //   const timer = setTimeout(() => {
  //     setIsLoading(false);
  //   }, 2500);
  //   return () => clearTimeout(timer);
  // }, []);

  // if (isLoading) return <LoaderScreen />;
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
        {/* Stats Section */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          
          <View style={styles.statsContainer}>
            {stats.map((stat, index) => (
              <StatsCard key={index} stat={stat} />
            ))}
          </View>
        </View>

        {/* Modules Section */}
        <View style={styles.modulesSection}>
          
          <View style={styles.modulesGrid}>
            {modules.map((module) => (
              <ModuleCard key={module.id} module={module} />
            ))}
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  
  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContainer: {
    paddingBottom: 20,
  },

  // Stats Section
  statsSection: {
    paddingHorizontal: 20,
    marginTop: 19,
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  // Modules Section
  modulesSection: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  seeAllText: {
    fontSize: 15,
    color: '#4F46E5',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  bottomSpacing: {
    height: 20,
  },
});