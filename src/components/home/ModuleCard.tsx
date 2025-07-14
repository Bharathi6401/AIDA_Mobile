import React from 'react';
import { TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native';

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
  return (
    <TouchableOpacity key={module.id} style={styles.moduleCard}>
      <Image 
        source={module.image}
        style={styles.moduleImage}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  moduleCard: {
    width: (width - 52) / 2,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  moduleImage: {
    width: '100%',
    height: 140,
    borderRadius: 16,
  },
});