import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import apiClient from '@/lib/apiClient';
import { useLocalSearchParams } from 'expo-router';

interface Task {
  task_id: number;
  asset_master_id: number;
  assigned_to: string;
  assigned_to_id: number;
  assigned_at: string;
  description: string;
  is_active: boolean;
  is_scheduled: boolean;
  maintanence_type: string;
  machine_name: string;
  date: string;
  status: number;
  reason?: string;
}

const MachineWiseTask = () => {
  const params = useLocalSearchParams();

  const {
    model_id,
    machine_name,
    status,
    assigned_to,
    description,
    reason,
    assigned_at,
  } = params;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    try {
      const res = await apiClient.get('maintenance/fetch-item/tasks');
      const allTasks: Task[] = res.data;

      let filtered = allTasks.filter(
        (task) => task.maintanence_type === 'Breakdown'
      );

      if (model_id) {
        filtered = filtered.filter(
          (task) => task.asset_master_id.toString() === model_id
        );
      }
      if (machine_name && typeof machine_name === 'string') {
        filtered = filtered.filter((task) =>
          task.machine_name
            ?.toLowerCase()
            .includes(machine_name.toLowerCase())
        );
      }
      if (status !== undefined) {
        filtered = filtered.filter((task) => task.status === Number(status));
      }
      if (assigned_to && typeof assigned_to === 'string') {
        filtered = filtered.filter((task) =>
          task.assigned_to
            ?.toLowerCase()
            .includes(assigned_to.toLowerCase())
        );
      }
      if (description && typeof description === 'string') {
        filtered = filtered.filter((task) =>
          task.description
            ?.toLowerCase()
            .includes(description.toLowerCase())
        );
      }
      if (reason && typeof reason === 'string') {
        filtered = filtered.filter((task) =>
          task.reason?.toLowerCase().includes(reason.toLowerCase())
        );
      }
      if (assigned_at && !isNaN(Date.parse(assigned_at as string))) {
        filtered = filtered.filter(
          (task) =>
            new Date(task.assigned_at).toLocaleDateString() ===
            new Date(assigned_at as string).toLocaleDateString()
        );
      }

      setTasks(filtered);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const getStatusInfo = (status: number) => {
    switch (status) {
      case 0:
        return { text: 'Pending', color: '#FFA500' };
      case 1:
        return { text: 'In Progress', color: '#1E90FF' };
      case 2:
        return { text: 'Completed', color: '#32CD32' };
      case 3:
        return { text: 'Yet to be approved', color: '#A9A9A9' };
      default:
        return { text: 'Unknown', color: '#A9A9A9' };
    }
  };

  const TaskItem = ({ item }: { item: Task }) => {
    const statusInfo = getStatusInfo(item.status);

    return (
      <TouchableOpacity style={styles.taskItem}>
        <View style={styles.taskHeader}>
          <View>
            <Text style={styles.machineName}>{item.machine_name}</Text>
            <Text style={styles.taskId}>Task ID: {item.task_id}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
            <Text style={styles.statusText}>{statusInfo.text}</Text>
          </View>
        </View>

        <Text style={styles.description}>
          {item.description || 'No description provided'}
        </Text>

        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Assigned To:</Text>
          <Text style={styles.detailValue}>{item.assigned_to}</Text>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Maintenance:</Text>
          <Text style={styles.detailValue}>{item.maintanence_type}</Text>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Date:</Text>
          <Text style={styles.detailValue}>{item.date}</Text>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Assigned At:</Text>
          <Text style={styles.detailValue}>
            {new Date(item.assigned_at).toLocaleString()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchTasks}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Machine-Wise Tasks</Text>
        <Text style={styles.headerSubtitle}>{tasks.length} tasks found</Text>
      </View>

      {tasks.length > 0 ? (
        <FlatList
          data={tasks}
          renderItem={({ item }) => <TaskItem item={item} />}
          keyExtractor={(item) => item.task_id.toString()}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No tasks found</Text>
        </View>
      )}
    </View>
  );
};

export default MachineWiseTask;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  listContainer: {
    padding: 15,
  },
  taskItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  machineName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  taskId: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    color: '#555',
    marginBottom: 12,
    fontStyle: 'normal',
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  detailLabel: {
    fontSize: 13,
    color: '#666',
    width: 100,
  },
  detailValue: {
    fontSize: 13,
    color: '#333',
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#1E90FF',
    padding: 10,
    borderRadius: 5,
    alignSelf: 'center',
  },
  retryButtonText: {
    color: 'white',
  },
});
