import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import axios from 'axios';
import apiClient from '@/lib/apiClient';
import { useAuthStore } from '@/store/useAuthStore';

interface Task {
  task_id: number;
  machine_name: string;
  assigned_to: string;
  description: string;
  date: string;
  maintanence_type: string;
  status: number;
}

const BreakdownTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const { userData } = useAuthStore();

  alert(userData.id)

  const fetchTasks = async () => {
    try {
      const res = await apiClient.get('maintenance/fetch-item/tasks');
      const filtered = res.data.filter((task: Task) => task.maintanence_type === 'Breakdown');
      setTasks(filtered);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const renderItem = ({ item }: { item: Task }) => (
    <View style={styles.card}>
      <Text style={styles.title}>🛠️ {item.machine_name}</Text>
      <Text>👨 Assigned to: {item.assigned_to}</Text>
      <Text>📅 Date: {item.date}</Text>
      <Text>📝 Description: {item.description}</Text>
      <Text>Status: {item.status === 1 ? '✅ Completed' : '⏳ Pending'}</Text>
    </View>
  );

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;
  }

  return (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.task_id.toString()}
      renderItem={renderItem}
      contentContainerStyle={styles.container}
    />
  );
};

export default BreakdownTasks;

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  card: {
    backgroundColor: '#f2f2f2',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
});
