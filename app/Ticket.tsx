import { StyleSheet, Text, View, FlatList } from 'react-native';
import React from 'react';

const activities = [
  { id: '1', action: 'Logged in', timestamp: '2025-07-17 09:12 AM' },
  { id: '2', action: 'Started maintenance task: VMC001', timestamp: '2025-07-17 09:15 AM' },
  { id: '3', action: 'Uploaded machine report', timestamp: '2025-07-17 09:45 AM' },
  { id: '4', action: 'Logged out', timestamp: '2025-07-17 10:00 AM' },
];

const UserActivityLog = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>User Activity Log</Text>

      <FlatList
        data={activities}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.action}>{item.action}</Text>
            <Text style={styles.timestamp}>{item.timestamp}</Text>
          </View>
        )}
      />
    </View>
  );
};

export default UserActivityLog;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F4',
    paddingHorizontal: 16,
    paddingTop: 60,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 12,
  },
  action: {
    fontSize: 16,
    fontWeight: '600',
    color: '#444',
  },
  timestamp: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
});
