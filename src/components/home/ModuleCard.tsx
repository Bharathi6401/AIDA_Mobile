import React from 'react';
import { TouchableOpacity, Image, StyleSheet, Dimensions,Text} from 'react-native';
import { router } from 'expo-router';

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



  return (
    <TouchableOpacity 
      key={module.id} 
      style={styles.moduleCard}
      onPress={handlePress}
    >
      <Image 
        source={module.image}
        style={styles.moduleImage}
        resizeMode="contain"
      />
      <Text style={styles.moduleTitle}>{module.title}</Text>
    </TouchableOpacity>
  );
}



const styles = StyleSheet.create({
  moduleCard: {
    display: 'flex',
    alignItems: 'center',
    width: (width - 52) / 2,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  moduleImage: {
    width: 65,
    height: 85,
    borderRadius: 16,
  },
  moduleTitle: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
});