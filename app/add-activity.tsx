// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   SafeAreaView,
//   ScrollView,
//   TextInput,
//   Alert,
// } from 'react-native';
// import { useRouter, useLocalSearchParams } from 'expo-router';
// import { StatusBar } from 'expo-status-bar';
// import { ArrowLeft, CircleCheck as CheckCircle, Clock, FileText, Send, CircleAlert as AlertCircle } from 'lucide-react-native';

// export default function AddActivityScreen() {
//   const router = useRouter();
//   const { machineId, taskId, source, completedSteps, totalSteps } = useLocalSearchParams();
//   const [selectedStatus, setSelectedStatus] = useState<'completed' | 'pending' | null>(null);
//   const [description, setDescription] = useState('');
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const handleStatusSelect = (status: 'completed' | 'pending') => {
//     setSelectedStatus(status);
//   };

//   const handleSubmit = async () => {
//     if (!selectedStatus) {
//       Alert.alert('Status Required', 'Please select whether the task is completed or pending.');
//       return;
//     }

//     if (description.trim() === '') {
//       Alert.alert('Description Required', 'Please provide a description of the activity.');
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       // Simulate API call to save activity
//       await new Promise(resolve => setTimeout(resolve, 1500));

//       Alert.alert(
//         'Activity Added Successfully!',
//         `Your activity has been recorded with status: ${selectedStatus}`,
//         [
//           {
//             text: 'Continue Working',
//             onPress: () => router.back()
//           },
//           {
//             text: 'Go to Final Review',
//             style: 'default',
//             onPress: () => router.push({
//               pathname: '/final-review',
//               params: {
//                 machineId: machineId as string,
//                 taskId: taskId as string,
//                 source: source as string,
//                 hasPendingTasks: selectedStatus === 'pending' ? 'true' : 'false',
//                 completedSteps: completedSteps as string,
//                 totalSteps: totalSteps as string,
//               },
//             })
//           }
//         ]
//       );
//     } catch (error) {
//       console.error('Error adding activity:', error);
//       Alert.alert('Error', 'Failed to add activity. Please try again.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const statusOptions = [
//     {
//       id: 'completed',
//       title: 'Task Completed',
//       subtitle: 'All work has been finished successfully',
//       icon: CheckCircle,
//       color: '#10B981',
//       bgColor: '#F0FDF4',
//     },
//     {
//       id: 'pending',
//       title: 'Task Pending',
//       subtitle: 'Work is incomplete or requires follow-up',
//       icon: Clock,
//       color: '#F59E0B',
//       bgColor: '#FEF3C7',
//     },
//   ];

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar style="dark" />
      
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity 
//           style={styles.backButton} 
//           onPress={() => router.back()}
//         >
//           <ArrowLeft size={20} color="#1E293B" strokeWidth={2} />
//         </TouchableOpacity>
//         <View style={styles.headerCenter}>
//           <Text style={styles.headerTitle}>Add Activity</Text>
//           <Text style={styles.headerSubtitle}>Record task progress</Text>
//         </View>
//       </View>

//       <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
//         {/* Task Info */}
//         <View style={styles.taskInfoSection}>
//           <Text style={styles.sectionTitle}>Task Information</Text>
//           <View style={styles.taskInfoCard}>
//             <View style={styles.taskInfoRow}>
//               <Text style={styles.taskInfoLabel}>Machine ID:</Text>
//               <Text style={styles.taskInfoValue}>{machineId}</Text>
//             </View>
//             {taskId && (
//               <View style={styles.taskInfoRow}>
//                 <Text style={styles.taskInfoLabel}>Task ID:</Text>
//                 <Text style={styles.taskInfoValue}>{taskId}</Text>
//               </View>
//             )}
//             <View style={styles.taskInfoRow}>
//               <Text style={styles.taskInfoLabel}>Source:</Text>
//               <Text style={styles.taskInfoValue}>
//                 {source === 'chat' ? 'AI Chat Assistant' : 'Visual Guidance'}
//               </Text>
//             </View>
//             {completedSteps && totalSteps && (
//               <View style={styles.taskInfoRow}>
//                 <Text style={styles.taskInfoLabel}>Progress:</Text>
//                 <Text style={styles.taskInfoValue}>
//                   {completedSteps} of {totalSteps} steps completed
//                 </Text>
//               </View>
//             )}
//           </View>
//         </View>

//         {/* Status Selection */}
//         <View style={styles.statusSection}>
//           <Text style={styles.sectionTitle}>Task Status</Text>
//           <Text style={styles.sectionSubtitle}>
//             Select the current status of your maintenance work
//           </Text>
          
//           <View style={styles.statusOptions}>
//             {statusOptions.map((option) => {
//               const IconComponent = option.icon;
//               const isSelected = selectedStatus === option.id;
              
//               return (
//                 <TouchableOpacity
//                   key={option.id}
//                   style={[
//                     styles.statusOption,
//                     { backgroundColor: option.bgColor },
//                     isSelected && { borderColor: option.color, borderWidth: 2 }
//                   ]}
//                   onPress={() => handleStatusSelect(option.id as 'completed' | 'pending')}
//                   activeOpacity={0.8}
//                 >
//                   <View style={[styles.statusIcon, { backgroundColor: option.color }]}>
//                     <IconComponent size={20} color="#FFFFFF" strokeWidth={2} />
//                   </View>
//                   <View style={styles.statusContent}>
//                     <Text style={[styles.statusTitle, { color: option.color }]}>
//                       {option.title}
//                     </Text>
//                     <Text style={styles.statusSubtitle}>
//                       {option.subtitle}
//                     </Text>
//                   </View>
//                   {isSelected && (
//                     <View style={[styles.selectedIndicator, { backgroundColor: option.color }]}>
//                       <CheckCircle size={16} color="#FFFFFF" strokeWidth={2} />
//                     </View>
//                   )}
//                 </TouchableOpacity>
//               );
//             })}
//           </View>
//         </View>

//         {/* Description */}
//         <View style={styles.descriptionSection}>
//           <Text style={styles.sectionTitle}>Activity Description</Text>
//           <Text style={styles.sectionSubtitle}>
//             Describe what work was performed, issues encountered, or next steps required
//           </Text>
          
//           <TextInput
//             style={styles.descriptionInput}
//             value={description}
//             onChangeText={setDescription}
//             placeholder="Enter detailed description of the maintenance activity..."
//             placeholderTextColor="#94A3B8"
//             multiline
//             numberOfLines={6}
//             textAlignVertical="top"
//           />
          
//           <Text style={styles.characterCount}>
//             {description.length}/500 characters
//           </Text>
//         </View>

//         {/* Status Warning */}
//         {selectedStatus === 'pending' && (
//           <View style={styles.warningSection}>
//             <View style={styles.warningCard}>
//               <AlertCircle size={20} color="#F59E0B" strokeWidth={2} />
//               <View style={styles.warningContent}>
//                 <Text style={styles.warningTitle}>Pending Task Notice</Text>
//                 <Text style={styles.warningText}>
//                   This task will be marked as pending. Make sure to include details about what needs to be completed and any follow-up actions required.
//                 </Text>
//               </View>
//             </View>
//           </View>
//         )}
//       </ScrollView>

//       {/* Submit Button */}
//       <View style={styles.bottomSection}>
//         <TouchableOpacity
//           style={[
//             styles.submitButton,
//             (!selectedStatus || !description.trim()) && styles.submitButtonDisabled,
//             selectedStatus === 'completed' && styles.submitButtonCompleted,
//             selectedStatus === 'pending' && styles.submitButtonPending,
//           ]}
//           onPress={handleSubmit}
//           disabled={!selectedStatus || !description.trim() || isSubmitting}
//           activeOpacity={0.8}
//         >
//           {isSubmitting ? (
//             <Text style={styles.submitButtonText}>Adding Activity...</Text>
//           ) : (
//             <>
//               <Send size={16} color="#FFFFFF" strokeWidth={2} />
//               <Text style={styles.submitButtonText}>Add Activity</Text>
//             </>
//           )}
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F8FAFC',
//   },
  
//   // Header
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingTop: 10,
//     paddingBottom: 16,
//     paddingHorizontal: 16,
//     backgroundColor: '#FFFFFF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E2E8F0',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 3,
//   },
//   backButton: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: '#F8FAFC',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//   },
//   headerCenter: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: '700',
//     color: '#1E293B',
//     letterSpacing: 1.5,
//   },
//   headerSubtitle: {
//     fontSize: 12,
//     color: '#64748B',
//     fontWeight: '500',
//     marginTop: 1,
//   },

//   // Content
//   content: {
//     flex: 1,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: '#1E293B',
//     marginBottom: 8,
//     letterSpacing: 1.5,
//   },
//   sectionSubtitle: {
//     fontSize: 13,
//     color: '#64748B',
//     marginBottom: 16,
//     lineHeight: 18,
//   },

//   // Task Info Section
//   taskInfoSection: {
//     padding: 16,
//     backgroundColor: '#FFFFFF',
//     marginBottom: 8,
//   },
//   taskInfoCard: {
//     backgroundColor: '#F8FAFC',
//     borderRadius: 12,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//   },
//   taskInfoRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   taskInfoLabel: {
//     fontSize: 13,
//     color: '#64748B',
//     fontWeight: '500',
//   },
//   taskInfoValue: {
//     fontSize: 13,
//     color: '#1E293B',
//     fontWeight: '600',
//     flex: 1,
//     textAlign: 'right',
//   },

//   // Status Section
//   statusSection: {
//     padding: 16,
//     backgroundColor: '#FFFFFF',
//     marginBottom: 8,
//   },
//   statusOptions: {
//     gap: 12,
//   },
//   statusOption: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 16,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: 'transparent',
//   },
//   statusIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 16,
//   },
//   statusContent: {
//     flex: 1,
//   },
//   statusTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     marginBottom: 4,
//   },
//   statusSubtitle: {
//     fontSize: 13,
//     color: '#64748B',
//     lineHeight: 18,
//   },
//   selectedIndicator: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },

//   // Description Section
//   descriptionSection: {
//     padding: 16,
//     backgroundColor: '#FFFFFF',
//     marginBottom: 8,
//   },
//   descriptionInput: {
//     borderWidth: 1,
//     borderColor: '#D1D5DB',
//     borderRadius: 12,
//     padding: 16,
//     fontSize: 14,
//     color: '#1E293B',
//     backgroundColor: '#F9FAFB',
//     minHeight: 120,
//     textAlignVertical: 'top',
//     marginBottom: 8,
//   },
//   characterCount: {
//     fontSize: 11,
//     color: '#94A3B8',
//     textAlign: 'right',
//   },

//   // Warning Section
//   warningSection: {
//     padding: 16,
//     backgroundColor: '#FFFFFF',
//     marginBottom: 8,
//   },
//   warningCard: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     backgroundColor: '#FEF3C7',
//     padding: 16,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#F59E0B',
//   },
//   warningContent: {
//     flex: 1,
//     marginLeft: 12,
//   },
//   warningTitle: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#92400E',
//     marginBottom: 4,
//   },
//   warningText: {
//     fontSize: 12,
//     color: '#92400E',
//     lineHeight: 16,
//   },

//   // Bottom Section
//   bottomSection: {
//     backgroundColor: '#FFFFFF',
//     paddingHorizontal: 16,
//     paddingVertical: 16,
//     borderTopWidth: 1,
//     borderTopColor: '#E2E8F0',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: -2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 3,
//   },
//   submitButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#4F46E5',
//     paddingVertical: 16,
//     borderRadius: 12,
//     shadowColor: '#4F46E5',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 4,
//   },
//   submitButtonDisabled: {
//     backgroundColor: '#9CA3AF',
//     shadowOpacity: 0.1,
//   },
//   submitButtonCompleted: {
//     backgroundColor: '#10B981',
//     shadowColor: '#10B981',
//   },
//   submitButtonPending: {
//     backgroundColor: '#F59E0B',
//     shadowColor: '#F59E0B',
//   },
//   submitButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '700',
//     marginLeft: 8,
//   },
// });