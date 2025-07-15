import React from 'react';
import { TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native';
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
<<<<<<< Updated upstream
const handlePress = () => {
  if (module.id === 3) {
    router.push('/quality-control');

  }

  if (module.id === 4) {
      router.push('/inventory');
    }
   else if (module.id === 2) {
    router.push('/machine_wise_task');
  } else if(module.id ===5){
    router.push('/guided_maintenance');

  }
     
};
=======
  const handlePress = () => {
    if (module.id === 1) {
      router.push('/tasks');
    }
    if (module.id === 3) {
      router.push('/quality-control');
    }
  };
>>>>>>> Stashed changes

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
    width: 85,
    height: 85,
    borderRadius: 16,
  },
});