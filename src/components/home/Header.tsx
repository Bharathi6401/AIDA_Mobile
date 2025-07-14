import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Menu, Search, ShoppingBag } from 'lucide-react-native';

export default function Header({logout}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity style={styles.headerButton}>
          <Menu size={24} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <Text onPress={logout} style={styles.logoText}>AIDA</Text>
      </View>
      
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.headerButton}>
          <Search size={24} color="#64748B" strokeWidth={2} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <ShoppingBag size={24} color="#64748B" strokeWidth={2} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 16,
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    marginRight: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: 0.5,
    marginLeft: 12,
  },
});