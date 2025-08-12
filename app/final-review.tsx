/*
 * FINAL REVIEW PAGE
 * This page provides a comprehensive review of completed maintenance work.
 * Currently accessible through the maintenance assistant chat workflow.
 * Shows completed tasks, used inventory, and allows final submission.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, CircleCheck as CheckCircle, Package, FileText, Send, Clock, Wrench, User, Calendar, Hash, MessageSquare, ShoppingCart, CircleAlert as AlertCircle } from 'lucide-react-native';
import apiClient from '@/lib/apiClient';
import {useInventoryStore } from '../src/store/inventoryStore';


interface CompletedProblem {
  id: number;
  title: string;
  summary: string;
  completedSteps: string[];
  timestamp: Date;
  source: 'chat' | 'guidance';
}

interface UsedInventoryItem {
  id: number;
  part_id: string;
  part_name: string;
  quantity_used: number;
  source: 'chat' | 'guidance';
}

interface TaskReview {
  machineId: string;
  taskId?: string;
  completedProblems: CompletedProblem[];
  usedInventory: UsedInventoryItem[];
  totalTimeSpent: number;
  startTime: Date;
}

export default function FinalReviewScreen() {
  const router = useRouter();
  const { machineId, taskId, source, hasPendingTasks, completedSteps, totalSteps } = useLocalSearchParams();
  const [finalRemarks, setFinalRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taskReview, setTaskReview] = useState<TaskReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [issue, setIssue] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [pendingAction, setPendingAction] = useState('');
  // const { selectedInventory } = useLocalSearchParams();
  // const { setSelectedInventory } = useInventoryContext();
  // const { selectedInventory } = useInventoryContext();
  // const { selectedInventory } = useInventory();
  
  
  // let parsedInventory = [];

  // try {
  //   parsedInventory = JSON.parse(selectedInventory as string);
  // } catch (error) {
  //   console.error('Error parsing inventory:', error);
  // }


  //for redux 
  const selectedInventory = useInventoryStore((state) => state.selectedInventory);

  console.log('Inventory store: using Redux', selectedInventory);
  console.log('taskReview', taskReview);
  // console.log('parsedInventory', parsedInventory);

  useEffect(() => {
    loadTaskData();
  }, []);

  // if (selectedInventory) {
  //   console.log(selectedInventory.taskId);
  //   console.log(selectedInventory.items);
  // }



  const loadTaskData = async () => {
    try {
      // In a real app, this would fetch from your backend/storage
      // For now, we'll simulate the data
      const hasIncompleteWork = hasPendingTasks === 'true';
      const completed = completedSteps ? parseInt(completedSteps as string) : 2;
      const total = totalSteps ? parseInt(totalSteps as string) : 2;

      const usedInventory = selectedInventory ?? [];

      const mockTaskReview: TaskReview = {
        machineId: machineId as string,
        taskId: taskId as string,
        completedProblems: [
          {
            id: 1,
            title: "Motor Overheating",
            summary: hasIncompleteWork
              ? "Partially completed motor maintenance. Cleaned vents but connection repair is pending due to parts availability."
              : "Cleaned motor vents which were heavily clogged with dust. Found one loose connection on terminal B2 and tightened it. Motor temperature returned to normal operating range after 30 minutes of operation.",
            completedSteps: [
              "Check motor ventilation - ensure all air vents are clear of debris and dust",
              ...(hasIncompleteWork ? [] : ["Examine electrical connections for loose or corroded terminals"])
            ],
            timestamp: new Date(Date.now() - 3600000), // 1 hour ago
            source: source === 'chat' ? 'chat' : 'guidance'
          },
          
        ],
        // usedInventory : usedInventory,
        // usedInventory: parsedInventory ?? [],
        usedInventory:
          Array.isArray(selectedInventory)
            ? (selectedInventory.find(inv => inv.taskId === taskId)?.items ?? [])
            : (selectedInventory?.taskId === taskId ? selectedInventory.items ?? [] : []),

        // usedInventory:selectedInventory.taskId === taskId ?  selectedInventory.items ?? [] : [],
        
        // taskId: selectedInventory.taskId,

        totalTimeSpent: hasIncompleteWork ? 45 : 90, // minutes
        startTime: new Date(Date.now() - 5400000) // 1.5 hours ago
      };

      setTaskReview(mockTaskReview);
    } catch (error) {
      console.error('Error loading task data:', error);
      // Alert.alert('Error', 'Failed to load task data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  // useEffect(() => {
  //   if (selectedInventory && Array.isArray(selectedInventory)) {
  //     loadTaskData();
  //   }
  // }, [selectedInventory]);

  const handleCompleteTask = async () => {
    if (!taskReview) return;
    console.log('log---');
    
    if (!issue || !actionTaken || !pendingAction) {
    Alert.alert(
      "Missing Required Fields",
      "Please fill in 'Issue', 'Action Taken', and 'Pending Action' before completing the task."
    );
    return; 
    }

    setIsSubmitting(true);

    try {
      // In a real app, this would submit to your backend
      const taskData = {
        machineId: taskReview.machineId,
        taskId: taskReview.taskId,
        completedProblems: taskReview.completedProblems,
        usedInventory: taskReview.usedInventory,
        // finalRemarks: finalRemarks.trim(),
        totalTimeSpent: taskReview.totalTimeSpent,
        completedAt: new Date(),
        source: source,
        issue:issue,
        action_taken:actionTaken,
        pending_action:pendingAction,
      };

      // Simulate API 
      console.log(taskData,'-------');
      
      await apiClient.post("maintenance/fetch-item/usertaskcomplete", {
        taskData,
      });;

      Alert.alert(
        'Task Completed Successfully!',
        `Maintenance work for Machine ${taskReview.machineId} has been ${hasPendingTasks === 'true' ? 'recorded with pending items' : 'completed and recorded'}.\n\n• ${taskReview.completedProblems.length} problems ${hasPendingTasks === 'true' ? 'worked on' : 'resolved'}\n• ${taskReview.usedInventory.length} inventory items used\n• ${taskReview.totalTimeSpent} minutes total time${hasPendingTasks === 'true' ? '\n• Some tasks remain pending for follow-up' : ''}`,
        [
          {
            text: 'Return to tasks',
            onPress: () => router.push({pathname:'/tasks'})
          }
        ]
      );
    } catch (error) {
      console.error('Error completing task:', error);
      Alert.alert('Error', 'Failed to complete task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatTimestamp = (date: Date): string => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const ProblemCard = ({ problem }: { problem: CompletedProblem }) => (
    <View style={styles.problemCard}>
      <View style={styles.problemHeader}>
        <View style={styles.problemTitleContainer}>
          <View style={[styles.sourceIndicator, { backgroundColor: problem.source === 'chat' ? '#059669' : '#4F46E5' }]}>
            {problem.source === 'chat' ? (
              <MessageSquare size={12} color="#FFFFFF" strokeWidth={2} />
            ) : (
              <FileText size={12} color="#FFFFFF" strokeWidth={2} />
            )}
          </View>
          <View style={styles.problemInfo}>
            <Text style={styles.problemTitle}>{problem.title}</Text>
            <Text style={styles.problemId}>Problem ID: {problem.id}</Text>
          </View>
        </View>
        <View style={styles.problemMeta}>
          <Text style={styles.problemTime}>{formatTimestamp(problem.timestamp)}</Text>
          <View style={styles.completedBadge}>
            <CheckCircle size={12} color="#10B981" strokeWidth={2} />
            <Text style={styles.completedText}>Resolved</Text>
          </View>
        </View>
      </View>

      <View style={styles.problemContent}>
        <Text style={styles.sectionLabel}>Summary:</Text>
        <Text style={styles.problemSummary}>{problem.summary}</Text>

        <Text style={styles.sectionLabel}>Steps Completed ({problem.completedSteps.length}):</Text>
        {problem.completedSteps.map((step, index) => (
          <View key={index} style={styles.stepItem}>
            <CheckCircle size={14} color="#10B981" strokeWidth={2} />
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  

  const InventoryCard = ({ item }: { item: UsedInventoryItem }) => (
    <View style={styles.inventoryCard}>
      <View style={styles.inventoryHeader}>
        <View style={styles.inventoryIcon}>
          <Package size={16} color="#059669" strokeWidth={2} />
        </View>
        <View style={styles.inventoryInfo}>
          <Text style={styles.inventoryName}>{item.part_name}</Text>
          <Text style={styles.inventoryId}>Part ID: {item.part_id}</Text>
        </View>
        <View style={styles.inventoryQuantity}>
          <Text style={styles.quantityLabel}>Used</Text>
          <Text style={styles.quantityValue}>{item.quantity_used}</Text>
        </View>
      </View>
      <View style={styles.inventoryFooter}>
        <View style={[styles.sourceTag, { backgroundColor: item.source === 'chat' ? '#059669' : '#4F46E5' }]}>
          <Text style={styles.sourceTagText}>
            {item.source === 'chat' ? 'Chat Assistant' : 'Visual Guidance'}
          </Text>
        </View>
      </View>
    </View>
  );

  {Array.isArray(taskReview?.usedInventory) && taskReview.usedInventory.length > 0 ? (
    taskReview.usedInventory.map((item) => (
      <InventoryCard key={item.id?.toString()} item={item} />
    ))
  ) : (
    <Text style={{ textAlign: 'center', marginTop: 12 }}>No inventory used.</Text>
  )}



  

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading task review...</Text>
      </View>
    );
  }

  if (!taskReview) {
    return (
      <View style={styles.errorContainer}>
        <AlertCircle size={48} color="#EF4444" strokeWidth={1.5} />
        <Text style={styles.errorTitle}>No Task Data Found</Text>
        <Text style={styles.errorSubtitle}>Unable to load maintenance task information.</Text>
        <TouchableOpacity style={styles.errorButton} onPress={() => router.back()}>
          <Text style={styles.errorButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={20} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Task Review</Text>
          <Text style={styles.headerSubtitle}>Machine: {taskReview.machineId}</Text>
        </View>
        <View style={styles.headerBadge}>
          <Clock size={14} color="#4F46E5" strokeWidth={2} />
          <Text style={styles.headerBadgeText}>{formatDuration(taskReview.totalTimeSpent)}</Text>
        </View>
      </View>

      <ScrollView
       style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadTaskData();
            }}
          />
        }
        >
        {/* Task Summary */}
        {/* <View style={styles.summarySection}>
          <Text style={styles.sectionTitle}>Task Summary</Text>
          {hasPendingTasks === 'true' && (
            <View style={styles.pendingNotice}>
              <AlertCircle size={16} color="#F59E0B" strokeWidth={2} />
              <Text style={styles.pendingNoticeText}>
                This task has pending items that require follow-up
              </Text>
            </View>
          )}
          <View style={styles.summaryGrid}>
            <View style={styles.summaryCard}>
              <Wrench size={20} color="#4F46E5" strokeWidth={2} />
              <Text style={styles.summaryValue}>{taskReview.completedProblems.length}</Text>
              <Text style={styles.summaryLabel}>
                {hasPendingTasks === 'true' ? 'Problems Worked On' : 'Problems Resolved'}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Package size={20} color="#059669" strokeWidth={2} />
              <Text style={styles.summaryValue}>{taskReview.usedInventory.length}</Text>
              <Text style={styles.summaryLabel}>Parts Used</Text>
            </View>
            <View style={styles.summaryCard}>
              <Clock size={20} color="#F59E0B" strokeWidth={2} />
              <Text style={styles.summaryValue}>{formatDuration(taskReview.totalTimeSpent)}</Text>
              <Text style={styles.summaryLabel}>Total Time</Text>
            </View>
            {hasPendingTasks === 'true' && completedSteps && totalSteps && (
              <View style={styles.summaryCard}>
                <AlertCircle size={20} color="#F59E0B" strokeWidth={2} />
                <Text style={styles.summaryValue}>{completedSteps}/{totalSteps}</Text>
                <Text style={styles.summaryLabel}>Steps Progress</Text>
              </View>
            )}
          </View>
        </View> */}

        {/* Completed Problems */}
        {/* <View style={styles.problemsSection}>
          <Text style={styles.sectionTitle}>Completed Work ({taskReview.completedProblems.length})</Text>
          {taskReview.completedProblems.map((problem) => (
            <ProblemCard key={problem.id} problem={problem} />
          ))}
        </View> */}

        {/* Used Inventory */}
        <View style={styles.inventorySection}>
          <Text style={styles.sectionTitle}>Inventory Used ({taskReview.usedInventory.length})</Text>
          {taskReview.usedInventory.map((item) => (
            <InventoryCard key={item.id} item={item} />
          ))}
        </View>

      {/* Final Remarks */}
        <View style={styles.remarksSection}>
        <Text style={styles.sectionTitle}>Final Remarks</Text>

        {/* Issue */}
        <Text style={styles.smallLabel}>Issue</Text>
        <TextInput
          style={styles.smallInput}
          value={issue}
          onChangeText={setIssue}
          placeholder="Enter issue"
          placeholderTextColor="#94A3B8"
        />

        {/* Action Taken */}
        <Text style={styles.smallLabel}>Action Taken</Text>
        <TextInput
          style={styles.smallInput}
          value={actionTaken}
          onChangeText={setActionTaken}
          placeholder="Enter action taken"
          placeholderTextColor="#94A3B8"
        />

        {/* Pending Action */}
        <Text style={styles.smallLabel}>Pending Action</Text>
        <TextInput
          style={styles.smallInput}
          value={pendingAction}
          onChangeText={setPendingAction}
          placeholder="Enter pending action"
          placeholderTextColor="#94A3B8"
        />
      </View>


        {/* Task Details */}
        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}>Task Details</Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Hash size={16} color="#64748B" strokeWidth={2} />
              <Text style={styles.detailLabel}>Machine ID:</Text>
              <Text style={styles.detailValue}>{taskReview.machineId}</Text>
            </View>
            {taskReview.taskId && (
              <View style={styles.detailItem}>
                <FileText size={16} color="#64748B" strokeWidth={2} />
                <Text style={styles.detailLabel}>Task ID:</Text>
                <Text style={styles.detailValue}>{taskReview.taskId}</Text>
              </View>
            )}
            <View style={styles.detailItem}>
              <Calendar size={16} color="#64748B" strokeWidth={2} />
              <Text style={styles.detailLabel}>Started:</Text>
              <Text style={styles.detailValue}>{taskReview.startTime.toLocaleString()}</Text>
            </View>
            <View style={styles.detailItem}>
              <User size={16} color="#64748B" strokeWidth={2} />
              <Text style={styles.detailLabel}>Method:</Text>
              <Text style={styles.detailValue}>
                {source === 'chat' ? 'AI Chat Assistant' : source === 'guidance' ? 'Visual Guidance' : 'Direct Entry'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Complete Task Button */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={[styles.completeButton, isSubmitting && styles.completeButtonDisabled]}
          onPress={handleCompleteTask}
          disabled={isSubmitting}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Send size={20} color="#FFFFFF" strokeWidth={2} />
          )}
          <Text style={styles.completeButtonText}>
            {isSubmitting ? 'Submitting...' : hasPendingTasks === 'true' ? 'Submit with Pending' : 'Complete Task'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // Loading & Error States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 24,
  },
  errorButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  errorButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 1,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4F46E5',
    marginLeft: 4,
  },

  // Content
  content: {
    flex: 1,
  },

  // Section Styles
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },

  // Summary Section
  summarySection: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  pendingNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  pendingNoticeText: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryCard: {
    minWidth: '45%',
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
    marginTop: 8,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    textAlign: 'center',
  },

  // Problems Section
  problemsSection: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  problemCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  problemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  problemTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sourceIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  problemInfo: {
    flex: 1,
  },
  problemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 2,
  },
  problemId: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  problemMeta: {
    alignItems: 'flex-end',
  },
  problemTime: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
    marginBottom: 4,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  completedText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#10B981',
    marginLeft: 3,
  },
  problemContent: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  problemSummary: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 16,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginLeft: 8,
  },

  // Inventory Section
  inventorySection: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  inventoryCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inventoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  inventoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  inventoryInfo: {
    flex: 1,
  },
  inventoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 2,
  },
  inventoryId: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  inventoryQuantity: {
    alignItems: 'center',
  },
  quantityLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 2,
  },
  quantityValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#059669',
  },
  inventoryFooter: {
    alignItems: 'flex-start',
  },
  sourceTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  sourceTagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Remarks Section
  remarksSection: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  remarksPrompt: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 12,
    lineHeight: 20,
  },
  remarksInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    color: '#1E293B',
    backgroundColor: '#F9FAFB',
    minHeight: 100,
    textAlignVertical: 'top',
  },

  // Details Section
  detailsSection: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 20,
  },
  detailsGrid: {
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
    marginLeft: 8,
    marginRight: 8,
    minWidth: 80,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },

  // Bottom Section
  bottomSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  completeButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0.1,
  },
  completeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  smallLabel: {
  fontSize: 14,
  fontWeight: "600",
  color: "#334155",
  marginTop: 10,
  marginBottom: 4,
},
smallInput: {
  backgroundColor: "#F8FAFC",
  borderRadius: 8,
  paddingHorizontal: 10,
  paddingVertical: 8,
  fontSize: 14,
  borderWidth: 1,
  borderColor: "#E2E8F0",
  color: "#0F172A",
},

});