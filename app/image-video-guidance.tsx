// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   SafeAreaView,
//   ScrollView,
//   Image,
//   Dimensions,
// } from 'react-native';
// import { useLocalSearchParams, useRouter } from 'expo-router';
// import { StatusBar } from 'expo-status-bar';
// import { ArrowLeft, Play, Pause, SkipForward, SkipBack, Download, Share, BookOpen, Video, Image as ImageIcon, CircleCheck as CheckCircle, Clock, Monitor, FileText, ChevronRight } from 'lucide-react-native';
// import { Package, Plus, Eye, ClipboardList, CircleAlert as AlertCircle } from 'lucide-react-native';

// const { width } = Dimensions.get('window');

// interface GuidanceStep {
//   id: number;
//   title: string;
//   description: string;
//   type: 'image' | 'video';
//   media: string;
//   duration?: string;
//   completed: boolean;
// }

// export default function ImageVideoGuidanceScreen() {
//   const { machineId, taskId } = useLocalSearchParams();
//   const router = useRouter();
//   const [selectedType, setSelectedType] = useState<'image' | 'video' | 'both'>('both');
//   const [currentStep, setCurrentStep] = useState(0);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [inventoryCount, setInventoryCount] = useState(0);

//   // Mock guidance steps - replace with actual data
//   const allGuidanceSteps: GuidanceStep[] = [
//     {
//       id: 1,
//       title: 'Safety Preparation',
//       description: 'Ensure all safety protocols are followed before starting maintenance',
//       type: 'image',
//       media: 'https://images.pexels.com/photos/5691659/pexels-photo-5691659.jpeg',
//       completed: false,
//     },
//     {
//       id: 2,
//       title: 'Tool Setup Video',
//       description: 'Watch how to properly set up and prepare all necessary tools',
//       type: 'video',
//       media: 'https://images.pexels.com/photos/5691660/pexels-photo-5691660.jpeg',
//       duration: '2:30',
//       completed: false,
//     },
//     {
//       id: 3,
//       title: 'Component Inspection',
//       description: 'Carefully inspect the machine components for wear and damage',
//       type: 'image',
//       media: 'https://images.pexels.com/photos/5691661/pexels-photo-5691661.jpeg',
//       completed: false,
//     },
//     {
//       id: 4,
//       title: 'Maintenance Procedure',
//       description: 'Follow the step-by-step maintenance procedure in this detailed video',
//       type: 'video',
//       media: 'https://images.pexels.com/photos/5691662/pexels-photo-5691662.jpeg',
//       duration: '5:45',
//       completed: false,
//     },
//     {
//       id: 5,
//       title: 'Final Inspection',
//       description: 'Perform final quality checks and documentation',
//       type: 'image',
//       media: 'https://images.pexels.com/photos/5691663/pexels-photo-5691663.jpeg',
//       completed: false,
//     },
//     {
//       id: 6,
//       title: 'Testing Procedure',
//       description: 'Complete testing and validation procedures',
//       type: 'video',
//       media: 'https://images.pexels.com/photos/5691664/pexels-photo-5691664.jpeg',
//       duration: '3:15',
//       completed: false,
//     },
//     {
//       id: 7,
//       title: 'Lubrication Points',
//       description: 'Apply proper lubrication to all designated points',
//       type: 'image',
//       media: 'https://images.pexels.com/photos/5691665/pexels-photo-5691665.jpeg',
//       completed: false,
//     },
//     {
//       id: 8,
//       title: 'Calibration Process',
//       description: 'Calibrate machine settings according to specifications',
//       type: 'video',
//       media: 'https://images.pexels.com/photos/5691666/pexels-photo-5691666.jpeg',
//       duration: '4:20',
//       completed: false,
//     },
//     {
//       id: 9,
//       title: 'Documentation',
//       description: 'Complete maintenance logs and documentation',
//       type: 'image',
//       media: 'https://images.pexels.com/photos/5691667/pexels-photo-5691667.jpeg',
//       completed: false,
//     },
//     {
//       id: 10,
//       title: 'Final Testing',
//       description: 'Run comprehensive tests to ensure proper operation',
//       type: 'video',
//       media: 'https://images.pexels.com/photos/5691668/pexels-photo-5691668.jpeg',
//       duration: '6:10',
//       completed: false,
//     },
//   ];

//   const [steps, setSteps] = useState(allGuidanceSteps);

//   // Filter steps based on selected type
//   const filteredSteps = selectedType === 'both'
//     ? steps
//     : steps.filter(step => step.type === selectedType);

//   const handleStepComplete = (stepIndex: number) => {
//     const actualIndex = steps.findIndex(step => step.id === filteredSteps[stepIndex].id);
//     setSteps(prev => prev.map((step, index) =>
//       index === actualIndex ? { ...step, completed: !step.completed } : step
//     ));
//   };

//   const handleStepSelect = (stepIndex: number) => {
//     setCurrentStep(stepIndex);
//   };

//   const handleNextStep = () => {
//     if (currentStep < filteredSteps.length - 1) {
//       // Only mark as complete if not already completed
//       if (!currentStepData.completed) {
//         handleStepComplete(currentStep);
//       }
//       setCurrentStep(currentStep + 1);
//     }
//   };

//   const handlePreviousStep = () => {
//     if (currentStep > 0) {
//       setCurrentStep(currentStep - 1);
//     }
//   };

//   const handleTypeChange = (type: 'image' | 'video' | 'both') => {
//     setSelectedType(type);
//     setCurrentStep(0); // Reset to first step when changing type
//   };

//   const currentStepData = filteredSteps[currentStep];
//   const completedSteps = filteredSteps.filter(step => step.completed).length;
//   const progressPercentage = filteredSteps.length > 0 ? (completedSteps / filteredSteps.length) * 100 : 0;

//   const handleInventoryPress = (action: 'add' | 'view') => {
//     router.push({
//       pathname: '/inventory-management',
//       params: {
//         machineId: machineId as string,
//         taskId: taskId as string,
//         action
//       }
//     });
//   };

//   const typeOptions = [
//     {
//       id: 'both',
//       title: 'All',
//       icon: Monitor,
//       count: allGuidanceSteps.length,
//     },
//     {
//       id: 'image',
//       title: 'Images',
//       icon: ImageIcon,
//       count: allGuidanceSteps.filter(s => s.type === 'image').length,
//     },
//     {
//       id: 'video',
//       title: 'Videos',
//       icon: Video,
//       count: allGuidanceSteps.filter(s => s.type === 'video').length,
//     },
//   ];

//   const StepListItem = ({
//     step,
//     index,
//     isActive,
//     onToggleComplete
//   }: {
//     step: GuidanceStep;
//     index: number;
//     isActive: boolean;
//     onToggleComplete: () => void;
//   }) => {
//     const StatusIcon = step.type === 'video' ? Video : ImageIcon;

//     return (
//       <View
//         style={[styles.stepListItem, isActive && styles.stepListItemActive]}
//       >
//         <TouchableOpacity
//           style={styles.stepListLeft}
//           onPress={() => handleStepSelect(index)}
//           activeOpacity={0.7}
//         >
//           <View style={[
//             styles.stepNumber,
//             step.completed && styles.stepNumberCompleted,
//             isActive && styles.stepNumberActive
//           ]}>
//             {step.completed ? (
//               <CheckCircle size={14} color="#FFFFFF" strokeWidth={2} />
//             ) : (
//               <Text style={[
//                 styles.stepNumberText,
//                 isActive && styles.stepNumberTextActive
//               ]}>
//                 {index + 1}
//               </Text>
//             )}
//           </View>

//           <View style={styles.stepListContent}>
//             <Text style={[
//               styles.stepListTitle,
//               isActive && styles.stepListTitleActive,
//               step.completed && styles.stepListTitleCompleted
//             ]}>
//               {step.title}
//             </Text>
//             <Text style={[
//               styles.stepListDescription,
//               isActive && styles.stepListDescriptionActive
//             ]} numberOfLines={2}>
//               {step.description}
//             </Text>

//             <View style={styles.stepListMeta}>
//               <View style={[styles.stepTypeBadge, { backgroundColor: step.type === 'video' ? '#DC2626' : '#059669' }]}>
//                 <StatusIcon size={10} color="#FFFFFF" strokeWidth={2} />
//                 <Text style={styles.stepTypeBadgeText}>
//                   {step.type === 'video' ? 'VIDEO' : 'IMAGE'}
//                 </Text>
//               </View>
//               {step.duration && (
//                 <Text style={styles.stepDuration}>{step.duration}</Text>
//               )}
//             </View>
//           </View>
//         </TouchableOpacity>

//         <View style={styles.stepListRight}>
//           <TouchableOpacity
//             style={[
//               styles.toggleButton,
//               step.completed && styles.toggleButtonCompleted
//             ]}
//             onPress={onToggleComplete}
//             activeOpacity={0.7}
//           >
//             <CheckCircle
//               size={14}
//               color={step.completed ? "#10B981" : "#94A3B8"}
//               strokeWidth={2}
//             />
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar style="light" backgroundColor="#1E293B" />

//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity
//           style={styles.backButton}
//           onPress={() => router.back()}
//         >
//           <ArrowLeft size={20} color="#000000ff" strokeWidth={2} />
//         </TouchableOpacity>
//         <View style={styles.headerCenter}>
//           <Text style={styles.headerTitle}>Visual Guidance</Text>
//           <Text style={styles.headerSubtitle}>Machine: {machineId}</Text>
//         </View>
//         <View style={styles.headerActions}>
//           {/* <TouchableOpacity style={styles.headerAction}>
//             <Share size={18} color="#000000ff" strokeWidth={2} />
//           </TouchableOpacity> */}
//           <TouchableOpacity
//             style={styles.inventoryButton}
//             onPress={() => handleInventoryPress('add')}
//           >
//             <Package size={16} color="#FFFFFF" strokeWidth={2} />
//             <Plus size={10} color="#FFFFFF" strokeWidth={2} style={styles.inventoryPlusIcon} />
//             {inventoryCount > 0 && (
//               <View style={styles.inventoryBadge}>
//                 <Text style={styles.inventoryBadgeText}>{inventoryCount}</Text>
//               </View>
//             )}
//           </TouchableOpacity>
//           {inventoryCount > 0 && (
//             <TouchableOpacity
//               style={styles.viewInventoryButton}
//               onPress={() => handleInventoryPress('view')}
//             >
//               <Eye size={16} color="#FFFFFF" strokeWidth={2} />
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>

//       {/* Content Type Selection */}
//       <View style={styles.typeSelectionContainer}>
//         <View style={styles.typeSelection}>
//           {typeOptions.map((option) => {
//             const IconComponent = option.icon;
//             const isSelected = selectedType === option.id;
//             return (
//               <TouchableOpacity
//                 key={option.id}
//                 style={[styles.typeOption, isSelected && styles.typeOptionSelected]}
//                 onPress={() => handleTypeChange(option.id as 'image' | 'video' | 'both')}
//               >
//                 <IconComponent
//                   size={14}
//                   color={isSelected ? '#FFFFFF' : '#64748B'}
//                   strokeWidth={2}
//                 />
//                 <Text style={[styles.typeOptionText, isSelected && styles.typeOptionTextSelected]}>
//                   {option.title}
//                 </Text>
//                 <View style={[styles.typeOptionCount, isSelected && styles.typeOptionCountSelected]}>
//                   <Text style={[styles.typeOptionCountText, isSelected && styles.typeOptionCountTextSelected]}>
//                     {option.count}
//                   </Text>
//                 </View>
//               </TouchableOpacity>
//             );
//           })}
//         </View>
//       </View>

//       {/* Progress Bar */}
//       <View style={styles.progressContainer}>
//         <View style={styles.progressInfo}>
//           <Text style={styles.progressText}>
//             Step {currentStep + 1} of {filteredSteps.length}
//           </Text>
//           <Text style={styles.progressPercentage}>
//             {Math.round(progressPercentage)}% Complete
//           </Text>
//         </View>
//         <View style={styles.progressBar}>
//           <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
//         </View>
//       </View>

//       <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
//         {filteredSteps.length > 0 && currentStepData ? (
//           <>
//             {/* Current Step Card */}
//             <View style={styles.stepCard}>
//               {/* Media Container */}
//               <View style={styles.mediaContainer}>
//                 <Image
//                   source={{ uri: currentStepData.media }}
//                   style={styles.mediaImage}
//                   resizeMode="cover"
//                 />

//                 {currentStepData.type === 'video' && (
//                   <View style={styles.videoOverlay}>
//                     <TouchableOpacity
//                       style={styles.playButton}
//                       onPress={() => setIsPlaying(!isPlaying)}
//                     >
//                       {isPlaying ? (
//                         <Pause size={20} color="#FFFFFF" strokeWidth={2} />
//                       ) : (
//                         <Play size={20} color="#FFFFFF" strokeWidth={2} />
//                       )}
//                     </TouchableOpacity>

//                     {currentStepData.duration && (
//                       <View style={styles.durationBadge}>
//                         <Clock size={10} color="#FFFFFF" strokeWidth={2} />
//                         <Text style={styles.durationText}>{currentStepData.duration}</Text>
//                       </View>
//                     )}
//                   </View>
//                 )}

//                 <View style={styles.mediaTypeBadge}>
//                   {currentStepData.type === 'video' ? (
//                     <Video size={12} color="#FFFFFF" strokeWidth={2} />
//                   ) : (
//                     <ImageIcon size={12} color="#FFFFFF" strokeWidth={2} />
//                   )}
//                   <Text style={styles.mediaTypeText}>
//                     {currentStepData.type.toUpperCase()}
//                   </Text>
//                 </View>
//               </View>

//               {/* Step Content */}
//               <View style={styles.stepContent}>
//                 <View style={styles.stepHeader}>
//                   <Text style={styles.stepNum}>Step {currentStep + 1}</Text>
//                   {currentStepData.completed && (
//                     <View style={styles.completedBadge}>
//                       <CheckCircle size={12} color="#10B981" strokeWidth={2} />
//                       <Text style={styles.completedText}>Done</Text>
//                     </View>
//                   )}
//                 </View>

//                 <Text style={styles.stepTitle}>{currentStepData.title}</Text>
//                 <Text style={styles.stepDescription}>{currentStepData.description}</Text>
//               </View>
//             </View>

//             {/* Navigation Controls */}
//             <View style={styles.controls}>
//               <TouchableOpacity
//                 style={[styles.controlButton, currentStep === 0 && styles.controlButtonDisabled]}
//                 onPress={handlePreviousStep}
//                 disabled={currentStep === 0}
//               >
//                 <SkipBack size={16} color={currentStep === 0 ? "#9CA3AF" : "#4F46E5"} strokeWidth={2} />
//                 <Text style={[styles.controlButtonText, currentStep === 0 && styles.controlButtonTextDisabled]}>
//                   Previous
//                 </Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[
//                   styles.markCompleteButton,
//                   currentStepData.completed && styles.markCompleteButtonCompleted
//                 ]}
//                 onPress={() => handleStepComplete(currentStep)}
//               >
//                 <CheckCircle
//                   size={16}
//                   color={currentStepData.completed ? "#10B981" : "#FFFFFF"}
//                   strokeWidth={2}
//                 />
//                 <Text style={[styles.markCompleteButtonText, currentStepData.completed && styles.markCompleteButtonTextCompleted]}>
//                   {currentStepData.completed ? 'Mark Incomplete' : 'Mark Complete'}
//                 </Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[styles.controlButton, currentStep === filteredSteps.length - 1 && styles.controlButtonDisabled]}
//                 onPress={handleNextStep}
//                 disabled={currentStep === filteredSteps.length - 1}
//               >
//                 <Text style={[styles.controlButtonText, currentStep === filteredSteps.length - 1 && styles.controlButtonTextDisabled]}>
//                   Next
//                 </Text>
//                 <SkipForward size={16} color={currentStep === filteredSteps.length - 1 ? "#9CA3AF" : "#4F46E5"} strokeWidth={2} />
//               </TouchableOpacity>
//             </View>

//             {/* Complete Work Button - Show when all steps are done */}
//             {completedSteps === filteredSteps.length && (
//               <View style={styles.completeWorkSection}>
//                 <TouchableOpacity
//                   style={styles.completeWorkButton}
//                   onPress={() => router.push({
//                     pathname: '/final-review',
//                     params: {
//                       machineId: machineId as string,
//                       taskId: taskId as string,
//                       source: 'guidance',
//                     },
//                   })}
//                   activeOpacity={0.8}
//                 >
//                   <CheckCircle size={20} color="#FFFFFF" strokeWidth={2} />
//                   <Text style={styles.completeWorkButtonText}>Complete Work & Review</Text>
//                 </TouchableOpacity>
//               </View>
//             )}

//             {/* Add Activity and Complete with Pending Tasks */}
//             <View style={styles.actionButtonsSection}>
//               <TouchableOpacity
//                 style={styles.addActivityButton}
//                 onPress={() => router.push({
//                   pathname: '/add-activity',
//                   params: {
//                     machineId: machineId as string,
//                     taskId: taskId as string,
//                     source: 'guidance',
//                     completedSteps: completedSteps.toString(),
//                     totalSteps: filteredSteps.length.toString(),
//                   },
//                 })}
//                 activeOpacity={0.8}
//               >
//                 <ClipboardList size={18} color="#4F46E5" strokeWidth={2} />
//                 <Text style={styles.addActivityButtonText}>Add Activity</Text>
//               </TouchableOpacity>

//               {completedSteps < filteredSteps.length && (
//                 <TouchableOpacity
//                   style={styles.completeWithPendingButton}
//                   onPress={() => router.push({
//                     pathname: '/final-review',
//                     params: {
//                       machineId: machineId as string,
//                       taskId: taskId as string,
//                       source: 'guidance',
//                       hasPendingTasks: 'true',
//                       completedSteps: completedSteps.toString(),
//                       totalSteps: filteredSteps.length.toString(),
//                     },
//                   })}
//                   activeOpacity={0.8}
//                 >
//                   <AlertCircle size={18} color="#F59E0B" strokeWidth={2} />
//                   <Text style={styles.completeWithPendingButtonText}>Incomplete</Text>
//                 </TouchableOpacity>
//               )}
//             </View>
//             {/* Inventory Quick Actions */}
//             <View style={styles.inventoryActions}>
//               <TouchableOpacity
//                 style={styles.inventoryActionButton}
//                 onPress={() => handleInventoryPress('add')}
//               >
//                 <Plus size={14} color="#4F46E5" strokeWidth={2} />
//                 <Text style={styles.inventoryActionText}>Add Parts</Text>
//               </TouchableOpacity>

//               {inventoryCount > 0 && (
//                 <TouchableOpacity
//                   style={styles.inventoryActionButton}
//                   onPress={() => handleInventoryPress('view')}
//                 >
//                   <Package size={14} color="#059669" strokeWidth={2} />
//                   <Text style={[styles.inventoryActionText, { color: '#059669' }]}>
//                     View Items ({inventoryCount})
//                   </Text>
//                 </TouchableOpacity>
//               )}
//             </View>

//             {/* All Steps List */}
//             <View style={styles.stepsListContainer}>
//               <Text style={styles.stepsListTitle}>All Steps ({filteredSteps.length})</Text>
//               <View style={styles.stepsList}>
//                 {filteredSteps.map((step, index) => (
//                   <StepListItem
//                     key={step.id}
//                     step={step}
//                     index={index}
//                     isActive={index === currentStep}
//                     onToggleComplete={() => handleStepComplete(index)}
//                   />
//                 ))}
//               </View>
//             </View>

//           </>
//         ) : (
//           <View style={styles.emptyState}>
//             <FileText size={40} color="#9CA3AF" strokeWidth={1.5} />
//             <Text style={styles.emptyTitle}>No Content Available</Text>
//             <Text style={styles.emptySubtitle}>
//               No {selectedType === 'both' ? 'guidance content' : `${selectedType} content`} found for this selection.
//             </Text>
//           </View>
//         )}
//       </ScrollView>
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
//     paddingTop: 40,
//     paddingBottom: 16,
//     paddingHorizontal: 16,
//     backgroundColor: '#ffffffff',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 4,
//   },
//   backButton: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: 'rgba(0, 0, 0, 0.1)',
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
//     color: '#000000ff',
//     letterSpacing: -0.3,
//   },
//   headerSubtitle: {
//     fontSize: 12,
//     color: 'rgba(0, 0, 0, 0.8)',
//     fontWeight: '500',
//     marginTop: 1,
//   },
//   headerActions: {
//     flexDirection: 'row',
//   },
//   headerAction: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: 'rgba(255, 255, 255, 0.1)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: 6,
//   },
//   inventoryButton: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: '#059669',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: 6,
//     position: 'relative',
//   },
//   inventoryPlusIcon: {
//     position: 'absolute',
//     top: 2,
//     right: 2,
//     backgroundColor: '#059669',
//     borderRadius: 5,
//   },
//   inventoryBadge: {
//     position: 'absolute',
//     top: -4,
//     right: -4,
//     backgroundColor: '#EF4444',
//     borderRadius: 8,
//     minWidth: 16,
//     height: 16,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 2,
//     borderColor: '#1E293B',
//   },
//   inventoryBadgeText: {
//     color: '#FFFFFF',
//     fontSize: 8,
//     fontWeight: '700',
//   },
//   viewInventoryButton: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: '#059669',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: 6,
//   },

//   // Type Selection
//   typeSelectionContainer: {
//     backgroundColor: '#FFFFFF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E2E8F0',
//   },
//   typeSelection: {
//     flexDirection: 'row',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     gap: 8,
//   },
//   typeOption: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#F8FAFC',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//   },
//   typeOptionSelected: {
//     backgroundColor: '#4F46E5',
//     borderColor: '#4F46E5',
//   },
//   typeOptionText: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#1E293B',
//     marginLeft: 6,
//     marginRight: 4,
//   },
//   typeOptionTextSelected: {
//     color: '#FFFFFF',
//   },
//   typeOptionCount: {
//     backgroundColor: '#E2E8F0',
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 8,
//     minWidth: 20,
//     alignItems: 'center',
//   },
//   typeOptionCountSelected: {
//     backgroundColor: 'rgba(255, 255, 255, 0.2)',
//   },
//   typeOptionCountText: {
//     fontSize: 10,
//     fontWeight: '700',
//     color: '#64748B',
//   },
//   typeOptionCountTextSelected: {
//     color: '#FFFFFF',
//   },

//   // Progress
//   progressContainer: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: '#FFFFFF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#F1F5F9',
//   },
//   progressInfo: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   progressText: {
//     fontSize: 12,
//     color: '#1E293B',
//     fontWeight: '600',
//   },
//   progressPercentage: {
//     fontSize: 12,
//     color: '#4F46E5',
//     fontWeight: '700',
//   },
//   progressBar: {
//     height: 4,
//     backgroundColor: '#E2E8F0',
//     borderRadius: 2,
//     overflow: 'hidden',
//   },
//   progressFill: {
//     height: '100%',
//     backgroundColor: '#4F46E5',
//     borderRadius: 2,
//   },

//   // Content
//   content: {
//     flex: 1,
//   },

//   // Step Card
//   stepCard: {
//     backgroundColor: '#FFFFFF',
//     margin: 16,
//     borderRadius: 12,
//     overflow: 'hidden',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.06,
//     shadowRadius: 8,
//     elevation: 3,
//     borderWidth: 1,
//     borderColor: '#F1F5F9',
//   },
//   mediaContainer: {
//     position: 'relative',
//     height: 160,
//   },
//   mediaImage: {
//     width: '100%',
//     height: '100%',
//   },
//   videoOverlay: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0, 0, 0, 0.4)',
//   },
//   playButton: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: 'rgba(0, 0, 0, 0.8)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 4,
//     elevation: 4,
//   },
//   durationBadge: {
//     position: 'absolute',
//     bottom: 8,
//     right: 8,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0, 0, 0, 0.8)',
//     paddingHorizontal: 6,
//     paddingVertical: 3,
//     borderRadius: 8,
//   },
//   durationText: {
//     color: '#FFFFFF',
//     fontSize: 9,
//     fontWeight: '600',
//     marginLeft: 3,
//   },
//   mediaTypeBadge: {
//     position: 'absolute',
//     top: 8,
//     left: 8,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0, 0, 0, 0.8)',
//     paddingHorizontal: 6,
//     paddingVertical: 3,
//     borderRadius: 8,
//   },
//   mediaTypeText: {
//     color: '#FFFFFF',
//     fontSize: 8,
//     fontWeight: '700',
//     marginLeft: 3,
//   },
//   stepContent: {
//     padding: 16,
//   },
//   stepHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   stepNum: {
//     fontSize: 10,
//     color: '#4F46E5',
//     fontWeight: '700',
//     textTransform: 'uppercase',
//     letterSpacing: 0.5,
//   },
//   completedBadge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#F0FDF4',
//     paddingHorizontal: 6,
//     paddingVertical: 3,
//     borderRadius: 8,
//   },
//   completedText: {
//     color: '#10B981',
//     fontSize: 9,
//     fontWeight: '700',
//     marginLeft: 3,
//   },
//   stepTitle: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: '#1E293B',
//     marginBottom: 6,
//     letterSpacing: -0.3,
//   },
//   stepDescription: {
//     fontSize: 13,
//     color: '#64748B',
//     lineHeight: 18,
//     fontWeight: '500',
//   },

//   // Controls
//   controls: {
//     flexDirection: 'row',
//     paddingHorizontal: 16,
//     marginBottom: 16,
//     gap: 8,
//   },
//   controlButton: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#FFFFFF',
//     paddingVertical: 10,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//   },
//   controlButtonDisabled: {
//     backgroundColor: '#F8FAFC',
//     borderColor: '#F1F5F9',
//   },
//   controlButtonText: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#4F46E5',
//     marginHorizontal: 4,
//   },
//   controlButtonTextDisabled: {
//     color: '#9CA3AF',
//   },
//   markCompleteButton: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#4F46E5',
//     paddingVertical: 10,
//     borderRadius: 10,
//     shadowColor: '#4F46E5',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.2,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   markCompleteButtonCompleted: {
//     backgroundColor: '#10B981',
//   },
//   markCompleteButtonText: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#FFFFFF',
//     marginLeft: 4,
//   },
//   markCompleteButtonTextCompleted: {
//     color: '#FFFFFF',
//   },

//   // Inventory Actions
//   inventoryActions: {
//     flexDirection: 'row',
//     paddingHorizontal: 16,
//     marginBottom: 16,
//     gap: 8,
//   },
//   inventoryActionButton: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#FFFFFF',
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.04,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   inventoryActionText: {
//     fontSize: 11,
//     fontWeight: '600',
//     color: '#4F46E5',
//     marginLeft: 4,
//   },

//   // Steps List
//   stepsListContainer: {
//     paddingHorizontal: 16,
//     paddingBottom: 20,
//   },
//   stepsListTitle: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: '#1E293B',
//     marginBottom: 12,
//     letterSpacing: -0.3,
//   },
//   stepsList: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 12,
//     overflow: 'hidden',
//     borderWidth: 1,
//     borderColor: '#F1F5F9',
//   },
//   stepListItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#F8FAFC',
//   },
//   stepListItemActive: {
//     backgroundColor: '#F8FAFC',
//     borderLeftWidth: 3,
//     borderLeftColor: '#4F46E5',
//   },
//   stepListLeft: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//   },
//   stepNumber: {
//     width: 24,
//     height: 24,
//     borderRadius: 12,
//     backgroundColor: '#E2E8F0',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: 12,
//     marginTop: 2,
//   },
//   stepNumberActive: {
//     backgroundColor: '#4F46E5',
//   },
//   stepNumberCompleted: {
//     backgroundColor: '#10B981',
//   },
//   stepNumberText: {
//     fontSize: 11,
//     fontWeight: '700',
//     color: '#64748B',
//   },
//   stepNumberTextActive: {
//     color: '#FFFFFF',
//   },
//   stepListContent: {
//     flex: 1,
//   },
//   stepListTitle: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#1E293B',
//     marginBottom: 3,
//   },
//   stepListTitleActive: {
//     color: '#4F46E5',
//   },
//   stepListTitleCompleted: {
//     color: '#10B981',
//   },
//   stepListDescription: {
//     fontSize: 11,
//     color: '#64748B',
//     lineHeight: 15,
//     marginBottom: 6,
//   },
//   stepListDescriptionActive: {
//     color: '#1E293B',
//   },
//   stepListMeta: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   stepTypeBadge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 5,
//     paddingVertical: 2,
//     borderRadius: 6,
//   },
//   stepTypeBadgeText: {
//     fontSize: 8,
//     fontWeight: '700',
//     color: '#FFFFFF',
//     marginLeft: 2,
//   },
//   stepDuration: {
//     fontSize: 10,
//     color: '#94A3B8',
//     fontWeight: '600',
//   },
//   stepListRight: {
//     marginLeft: 8,
//     justifyContent: 'center',
//   },
//   toggleButton: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     backgroundColor: '#F8FAFC',
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//   },
//   toggleButtonCompleted: {
//     backgroundColor: '#F0FDF4',
//     borderColor: '#10B981',
//   },

//   // Empty State
//   emptyState: {
//     alignItems: 'center',
//     paddingVertical: 40,
//     paddingHorizontal: 20,
//   },
//   emptyTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#374151',
//     marginTop: 12,
//     marginBottom: 6,
//   },
//   emptySubtitle: {
//     fontSize: 12,
//     color: '#9CA3AF',
//     textAlign: 'center',
//     lineHeight: 16,
//   },

//   // Complete Work Section
//   completeWorkSection: {
//     paddingHorizontal: 16,
//     marginBottom: 16,
//   },
//   completeWorkButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#10B981',
//     paddingVertical: 16,
//     borderRadius: 12,
//     shadowColor: '#10B981',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 4,
//   },
//   completeWorkButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '700',
//     marginLeft: 8,
//   },

//   // Action Buttons Section
//   actionButtonsSection: {
//     flexDirection: 'row',
//     paddingHorizontal: 16,
//     marginBottom: 16,
//     gap: 8,
//   },
//   addActivityButton: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#FFFFFF',
//     paddingVertical: 12,
//     borderRadius: 10,
//     borderWidth: 2,
//     borderColor: '#4F46E5',
//     shadowColor: '#4F46E5',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   addActivityButtonText: {
//     color: '#4F46E5',
//     fontSize: 14,
//     fontWeight: '600',
//     marginLeft: 6,
//   },
//   completeWithPendingButton: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#FEF3C7',
//     paddingVertical: 12,
//     borderRadius: 10,
//     borderWidth: 2,
//     borderColor: '#F59E0B',
//     shadowColor: '#F59E0B',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   completeWithPendingButtonText: {
//     color: '#F59E0B',
//     fontSize: 14,
//     fontWeight: '600',
//     marginLeft: 6,
//   },
// });


// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   Image,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
//   Dimensions,
//   ActivityIndicator,
// } from "react-native";
// import { useLocalSearchParams } from "expo-router";
// import { Video } from "expo-av";
// import { Play, Pause } from "lucide-react-native";
// import apiClient from "@/lib/apiClient";

// const { width } = Dimensions.get("window");

// type MediaFile = {
//   image_file_path: string;
//   image_file_name: string;
//   image_file_type: string;
// };

// type Machine = {
//   id: number;
//   description: string;
//   key: string;
//   files: MediaFile[];
// }[];

// const MachineFilesScreen = () => {
//   const params = useLocalSearchParams();
//   const id = Array.isArray(params.id) ? params.id[0] : params.id;
//   // alert(JSON.stringify(params.assetMasterId))
//   const [machine, setMachine] = useState<Machine>([]);
//   const [playingVideoIndex, setPlayingVideoIndex] = useState<number | null>(
//     null
//   );
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const resFiles = await apiClient.post(
//           "/maintenance/fetch-item/getfiles",
//           {
//             id: params.assetMasterId,
//           }
//         );

//         if (resFiles.data && resFiles.data.length > 0) {
//           setMachine(resFiles.data);
//         }
//       } catch (error) {
//         console.error("Error fetching files:", error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [id]);

//   const renderMedia = (file: MediaFile, index: number) => {
//     const isVideo = file.image_file_type?.toLowerCase()?.includes("video");

//     return (
//       <View key={index} style={styles.card}>
//         <Text style={styles.fileName}>{file.image_file_name}</Text>

//         {isVideo ? (
//           <View>
//             <Video
//               source={{ uri: file.image_file_path }}
//               style={styles.media}
//               useNativeControls
//               shouldPlay={playingVideoIndex === index}
//               isLooping
//             />
//             <TouchableOpacity
//               style={styles.playPauseBtn}
//               onPress={() =>
//                 setPlayingVideoIndex((prev) => (prev === index ? null : index))
//               }
//             >
//               {playingVideoIndex === index ? (
//                 <Pause size={24} />
//               ) : (
//                 <Play size={24} />
//               )}
//             </TouchableOpacity>
//           </View>
//         ) : (
//           <Image
//             source={{ uri: file.image_file_path }}
//             style={styles.media}
//             resizeMode="contain"
//           />
//         )}
//       </View>
//     );
//   };

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       {loading ? (
//         <ActivityIndicator size="large" color="#007bff" />
//       ) : (
//         machine?.map((item: any, index: number) => (
//           <TouchableOpacity
//             key={index}
//             style={styles.machineInfo}
//             onPress={() => {
//               console.log("Pressed:", item.files);
//             }}
//           >
//             <Text style={styles.machineKey}>Key: {item.key}</Text>
//             <Text style={styles.machineDescription}>
//               Description: {item.description}
//             </Text>
//           </TouchableOpacity>
//         ))
//       )}
//     </ScrollView>
//   );
// };

// export default MachineFilesScreen;

// const styles = StyleSheet.create({
//   container: {
//     padding: 12,
//     alignItems: "center",
//     backgroundColor: "#f1f1f1",
//   },
//   machineInfo: {
//     width: width - 24,
//     marginBottom: 20,
//     backgroundColor: "#ffffff",
//     borderRadius: 12,
//     padding: 15,
//     shadowColor: "#000",
//     shadowOpacity: 0.15,
//     shadowRadius: 10,
//     elevation: 5,
//   },
//   machineKey: {
//     fontSize: 18,
//     fontWeight: "600",
//     color: "#333",
//   },
//   machineDescription: {
//     fontSize: 16,
//     color: "#666",
//     marginTop: 8,
//   },
//   card: {
//     width: width - 24,
//     marginBottom: 20,
//     backgroundColor: "#ffffff",
//     borderRadius: 12,
//     padding: 15,
//     shadowColor: "#000",
//     shadowOpacity: 0.15,
//     shadowRadius: 10,
//     elevation: 5,
//   },
//   media: {
//     width: "100%",
//     height: 220,
//     borderRadius: 10,
//     backgroundColor: "#e1e1e1",
//   },
//   fileName: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#333",
//     marginBottom: 10,
//   },
//   playPauseBtn: {
//     position: "absolute",
//     bottom: 10,
//     left: "50%",
//     transform: [{ translateX: -15 }],
//     backgroundColor: "#000",
//     padding: 8,
//     borderRadius: 25,
//     opacity: 0.7,
//   },
//   noDataText: {
//     fontSize: 18,
//     color: "#888",
//     textAlign: "center",
//     marginTop: 30,
//   },
// });

// app/machine-list.tsx or wherever your list screen is

// app/machine-files.tsx

// import React, { useEffect, useState, useCallback } from "react";
// import {
//   ScrollView,
//   ActivityIndicator,
//   Text,
//   TouchableOpacity,
//   View,
//   StyleSheet,
//   RefreshControl,
// } from "react-native";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";
// import apiClient from "@/lib/apiClient";
// import { scale, verticalScale, moderateScale } from '.././src/utils/responsive'


// export default function MachineFilesScreen() {
//   const [machineData, setMachineData] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const router = useRouter();
//   const params = useLocalSearchParams(); // contains assetMasterId

//   const fetchMachineFiles = async () => {
//     try {
//       const res = await apiClient.post("/maintenance/fetch-item/getfiles", {
//         id: params.assetMasterId,
//       });

//       if (Array.isArray(res.data)) {
//         setMachineData(res.data);
//       }
//     } catch (error) {
//       console.error("Failed to fetch machines:", error);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   useEffect(() => {
//     fetchMachineFiles();
//   }, [params.assetMasterId]);

//   const onRefresh = useCallback(() => {
//     setRefreshing(true);
//     fetchMachineFiles();
//   }, []);

//   return (
//     <View style={{ flex: 1 }}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity
//           onPress={() => router.back()}
//           style={styles.backButton}
//         >
//           <Ionicons name="arrow-back" size={24} color="#000" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Image Video Guidance</Text>
//       </View>

//       {/* Scrollable content with pull-to-refresh */}
//       <ScrollView
//         contentContainerStyle={styles.container}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//       >
//         {loading && !refreshing ? (
//           <ActivityIndicator size="large" color="#007bff" />
//         ) : (
//           machineData?.map((item: any, index: number) => (
//             <TouchableOpacity
//               key={index}
//               style={styles.machineInfo}
//               onPress={() => {
//                 router.push({
//                   pathname: "/image_view",
//                   params: {
//                     files: JSON.stringify(item.files),
//                     keyName: item.key,
//                   },
//                 });
//               }}
//             >
//               <View style={styles.tileBox}>
//                 <Text style={styles.tileKey}>{item.key}</Text>
//                 <Text style={styles.tileDescription}>{item.description}</Text>
//               </View>
//             </TouchableOpacity>
//           ))
//         )}
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingTop: verticalScale(30),
//     justifyContent: "flex-start",
//     paddingHorizontal: scale(12),
//     paddingVertical: verticalScale(14),
//     backgroundColor: "#fff",
//     elevation: 2,
//     borderBottomWidth: 1,
//     borderBottomColor: "#ddd",
//   },
//   backButton: {
//     marginRight: scale(8),
//     padding: scale(4),
//   },
//   headerTitle: {
//     fontSize: moderateScale(18),
//     fontWeight: "bold",
//     color: "#000",
//   },
//   container: {
//     padding: scale(16),
//   },
//   machineInfo: {
//     backgroundColor: "#f1f1f1",
//     padding: scale(16),
//     borderRadius: scale(10),
//     marginBottom: verticalScale(12),
//   },
//   tileBox: {
//     backgroundColor: "#fff",
//     borderRadius: scale(8),
//     padding: scale(10),
//     borderWidth: 1,
//     borderColor: "#ddd",
//     elevation: 1,
//   },
//   tileKey: {
//     fontWeight: "bold",
//     fontSize: moderateScale(16),
//     marginBottom: verticalScale(5),
//     color: "#000000cc", // slightly transparent black for softer look
//     backgroundColor: "#8db888cc", // slight transparency for tile background
//     paddingHorizontal: scale(10),
//     paddingVertical: verticalScale(4),
//     borderRadius: scale(10),
//     alignSelf: "flex-start",
//     shadowColor: "#000",
//     shadowOpacity: 0.2,
//     shadowRadius: scale(2),
//     shadowOffset: { width: 0, height: verticalScale(1) },
//     elevation: 2,
//     letterSpacing: moderateScale(0.5),
//   },

//   tileDescription: {
//     fontSize: moderateScale(14),
//     color: "#555",
//     lineHeight: verticalScale(20),
//   },
// });

// import React, { useEffect, useState, useCallback } from "react";
// import {
//   ScrollView,
//   ActivityIndicator,
//   Text,
//   TouchableOpacity,
//   View,
//   StyleSheet,
//   RefreshControl,
// } from "react-native";
// import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";
// import apiClient from "@/lib/apiClient";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { scale, verticalScale, moderateScale } from ".././src/utils/responsive";

// export default function MachineFilesScreen() {
//   const [machineData, setMachineData] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [seenKeys, setSeenKeys] = useState<string[]>([]);
//   const [lastOpenedKey, setLastOpenedKey] = useState<string | null>(null); // Track last opened key
//   const router = useRouter();
//   const params = useLocalSearchParams();

//   const STORAGE_KEY = "seen_keys";

//   const resetSeenKeys = async () => {
//     try {
//       await AsyncStorage.removeItem(STORAGE_KEY);
//       setSeenKeys([]);
//     } catch (error) {
//       console.error("Failed to reset seen keys", error);
//     }
//   };

//   const loadSeenKeys = async () => {
//     try {
//       const saved = await AsyncStorage.getItem(STORAGE_KEY);
//       if (saved) {
//         setSeenKeys(JSON.parse(saved));
//       } else {
//         setSeenKeys([]);
//       }
//     } catch (e) {
//       console.error("Failed to load seen keys", e);
//     }
//   };

//   const saveSeenKeys = async (keys: string[]) => {
//     try {
//       await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
//     } catch (e) {
//       console.error("Failed to save seen keys", e);
//     }
//   };

//   const markKeyAsSeen = async (key: string) => {
//     if (!seenKeys.includes(key)) {
//       const updatedKeys = [...seenKeys, key];
//       setSeenKeys(updatedKeys);
//       await saveSeenKeys(updatedKeys);
//     }
//   };

//   const fetchMachineFiles = async () => {
//     try {
//       const res = await apiClient.post("/maintenance/fetch-item/getfiles", {
//         id: params.assetMasterId,
//       });

//       if (Array.isArray(res.data)) {
//         setMachineData(res.data);
//       }
//     } catch (error) {
//       console.error("Failed to fetch machines:", error);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

// useEffect(() => {
//   fetchMachineFiles();
//   loadSeenKeys();  // load stored seen keys on mount
// }, [params.assetMasterId]);

//   // When screen gains focus, if lastOpenedKey exists, mark it seen and clear lastOpenedKey
//   useFocusEffect(
//     useCallback(() => {
//       if (lastOpenedKey) {
//         markKeyAsSeen(lastOpenedKey);
//         setLastOpenedKey(null);
//       }
//       loadSeenKeys();
//     }, [lastOpenedKey])
//   );

// const onRefresh = useCallback(() => {
//   setRefreshing(true);
//   resetSeenKeys();  // clear seen keys only on manual refresh
//   fetchMachineFiles();
// }, []);

//   return (
//     <View style={{ flex: 1 }}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={24} color="#000" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Image Video Guidance</Text>
//       </View>

//       {/* Scrollable content with pull-to-refresh */}
//       <ScrollView
//         contentContainerStyle={styles.container}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//       >
//         {loading && !refreshing ? (
//           <ActivityIndicator size="large" color="#000000ff" />
//         ) : (
//           machineData?.map((item: any, index: number) => {
//             const isSeen = seenKeys.includes(item.key);

//             return (
//               <TouchableOpacity
//                 key={index}
//                 style={styles.machineInfo}
//                 activeOpacity={1} 
//                 onPress={() => {
//                   setLastOpenedKey(item.key); // Set key to mark after return
//                   router.push({
//                     pathname: "/image_view",
//                     params: {
//                       files: JSON.stringify(item.files),
//                       keyName: item.key,
//                     },
//                   });
//                 }}
//               >
//                 <View style={styles.tileBox}>
//                   <View
//                     style={{
//                       flexDirection: "row",
//                       justifyContent: "space-between",
//                       alignItems: "center",
//                     }}
//                   >
//                     <Text style={styles.tileKey}>{item.key}</Text>
//                     {isSeen && <Text style={styles.viewedText}>Viewed</Text>}
//                   </View>
//                   <Text style={styles.tileDescription}>{item.description}</Text>
//                 </View>
//               </TouchableOpacity>
//             );
//           })
//         )}
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingTop: verticalScale(30),
//     justifyContent: "flex-start",
//     paddingHorizontal: scale(12),
//     paddingVertical: verticalScale(14),
//     backgroundColor: "#fff",
//     elevation: 2,
//     borderBottomWidth: 1,
//     borderBottomColor: "#ddd",
//   },
//   backButton: {
//     marginRight: scale(8),
//     padding: scale(4),
//   },
//   headerTitle: {
//     fontSize: moderateScale(18),
//     fontWeight: "bold",
//     color: "#000",
//   },
//   container: {
//     padding: scale(16),
//   },
//   machineInfo: {
//     backgroundColor: "#f1f1f1",
//     padding: scale(16),
//     borderRadius: scale(10),
//     marginBottom: verticalScale(12),
//   },
//   tileBox: {
//     backgroundColor: "#fff",
//     borderRadius: scale(8),
//     padding: scale(10),
//     borderWidth: 1,
//     borderColor: "#ddd",
//     elevation: 1,
//   },
//   tileKey: {
//     fontWeight: "bold",
//     fontSize: moderateScale(16),
//     marginBottom: verticalScale(5),
//     color: "#000000cc",
//     backgroundColor: "#8db888cc",
//     paddingHorizontal: scale(10),
//     paddingVertical: verticalScale(4),
//     borderRadius: scale(10),
//     alignSelf: "flex-start",
//     shadowColor: "#000",
//     shadowOpacity: 0.2,
//     shadowRadius: scale(2),
//     shadowOffset: { width: 0, height: verticalScale(1) },
//     elevation: 2,
//     letterSpacing: moderateScale(0.5),
//   },
//   tileDescription: {
//     fontSize: moderateScale(14),
//     color: "#555",
//     lineHeight: verticalScale(20),
//   },
//   viewedText: {
//     color: "#4caf50", // green
//     fontWeight: "bold",
//     fontSize: moderateScale(14),
//   },
// });
import React, { useEffect, useState, useCallback } from "react";
import {
  ScrollView,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import apiClient from "@/lib/apiClient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scale, verticalScale, moderateScale } from ".././src/utils/responsive";

export default function MachineFilesScreen() {
  const [machineData, setMachineData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  type Status = "viewed" | "completed";
  const [seenKeys, setSeenKeys] = useState<Record<string, Status>>({});

  // const [seenKeys, setSeenKeys] = useState<string[]>([]);
  // type Status = 'viewed' | 'completed';
  type StatusMap = Record<string, Status>;

  const [lastOpenedKey, setLastOpenedKey] = useState<string | null>(null); // Track last opened key
  const router = useRouter();
  const params = useLocalSearchParams();

  console.log(machineData,'machineData');
  
  const STORAGE_KEY = "seen_keys";

  const resetSeenKeys = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setSeenKeys({});
    } catch (error) {
      console.error("Failed to reset seen keys", error);
    }
  };

  const loadSeenKeys = async () => {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved) {
      setSeenKeys(JSON.parse(saved));
    } else {
      setSeenKeys({});
    }
  } catch (e) {
    console.error("Failed to load seen keys", e);
  }
};

const saveSeenKeys = async (keys: Record<string, Status>) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
  } catch (e) {
    console.error("Failed to save seen keys", e);
  }
};


  // const loadSeenKeys = async () => {
  //   try {
  //     const saved = await AsyncStorage.getItem(STORAGE_KEY);
  //     if (saved) {
  //       setSeenKeys(JSON.parse(saved));
  //     } else {
  //       setSeenKeys([]);
  //     }
  //   } catch (e) {
  //     console.error("Failed to load seen keys", e);
  //   }
  // };

  // const saveSeenKeys = async (keys: string[]) => {
  //   try {
  //     await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
  //   } catch (e) {
  //     console.error("Failed to save seen keys", e);
  //   }
  // };

  // const markKeyAsSeen = async (key: string) => {
  //   if (!seenKeys.includes(key)) {
  //     const updatedKeys = [...seenKeys, key];
  //     setSeenKeys(updatedKeys);
  //     await saveSeenKeys(updatedKeys);
  //   }
  // };


    // Mark as viewed
  
  
  
    const markKeyAsSeen = async (key: string) => {
      if (seenKeys[key] === "completed") return; // don't downgrade
      const updated = { ...seenKeys, [key]: "viewed" as Status };
      setSeenKeys(updated);
      await saveSeenKeys(updated);
    };

    const markKeyAsCompleted = async (key: string) => {
      const updated = { ...seenKeys, [key]: "completed" as Status };
      setSeenKeys(updated);
      await saveSeenKeys(updated);
    };


  



  const fetchMachineFiles = async () => {
    try {
      const res = await apiClient.post("/maintenance/fetch-item/getfiles", {
        id: params.assetMasterId,
      });

      if (Array.isArray(res.data)) {
        setMachineData(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch machines:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

useEffect(() => {
  fetchMachineFiles();
  loadSeenKeys();  // load stored seen keys on mount
}, [params.assetMasterId]);

  // When screen gains focus, if lastOpenedKey exists, mark it seen and clear lastOpenedKey
  useFocusEffect(
    useCallback(() => {
      if (lastOpenedKey) {
        markKeyAsSeen(lastOpenedKey);
        setLastOpenedKey(null);
      }
      loadSeenKeys();
    }, [lastOpenedKey])
  );

const onRefresh = useCallback(() => {
  setRefreshing(true);
  // resetSeenKeys();  // clear seen keys only on manual refresh
  fetchMachineFiles();
}, []);

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Image Video Guidance</Text>
      </View>

      {/* Scrollable content with pull-to-refresh */}
      <ScrollView
  contentContainerStyle={styles.container}
  refreshControl={
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  }
>
  {loading && !refreshing ? (
    <ActivityIndicator size="large" color="#000000ff" />
  ) : machineData.length === 0 ? (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No image or video to show</Text>
    </View>
  ) : (
    machineData.map((item: any, index: number) => {
      // const isSeen = seenKeys.includes(item.key);
      const status = seenKeys[item.key]; // 'viewed' | 'completed' | undefined
      return (
        <TouchableOpacity
          key={index}
          style={styles.machineInfo}
          activeOpacity={1}
          onPress={() => {
            setLastOpenedKey(item.key);
            router.push({
              pathname: "/image_view",
              params: {
                files: JSON.stringify(item.files),
                keyName: item.key,
                stepNumber: index + 1,
              },
            });
          }}
        >
          <View style={styles.tileBox}>
            <View style={styles.keyRow}>
              <Text style={styles.tileKey}>Step {index + 1} : {item.key}</Text>
              {/* <Text style={[styles.viewedText, !isSeen && styles.viewText]}>
                {isSeen ? "Viewed" : "View"}
              </Text> */}

              <Text
                style={[
                  styles.viewedText,
                  status === "viewed" && { color: "blue" },
                  status === "completed" && { color: "green" },
                ]}
              >
                {status === "completed" ? "Completed" : status === "viewed" ? "Viewed" : "View"}
              </Text>

            </View>

            <View style={styles.separator} />
            <Text style={styles.tileDescription}>{item.description}</Text>
          </View>
        </TouchableOpacity>
      );
    })
  )}
</ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: verticalScale(30),
    justifyContent: "flex-start",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(14),
    backgroundColor: "#fff",
    elevation: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  backButton: {
    marginRight: scale(8),
    padding: scale(4),
  },
  emptyContainer: {
  flex: 1,
  alignItems: "center",
  justifyContent: "center",
  paddingVertical: verticalScale(40),
  // paddingTop:verticalScale(300),
},
emptyText: {
  fontSize: moderateScale(16),
  color: "#666",
  fontWeight: "500",
},

  
  itemContainer: {
    marginBottom: 16,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  keyText: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#ccc',
    marginVertical: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: '#555',
  },

  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "bold",
    color: "#000",
  },
  container: {
    padding: scale(16),
  },
  machineInfo: {
    backgroundColor: "#f1f1f1",
    padding: scale(16),
    borderRadius: scale(10),
    marginBottom: verticalScale(12),
  },
  tileBox: {
    backgroundColor: "#fff",
    borderRadius: scale(8),
    padding: scale(10),
    borderWidth: 1,
    borderColor: "#ddd",
    elevation: 1,
  },
  tileKey: {
    fontWeight: "bold",
    fontSize: moderateScale(16),
    marginBottom: verticalScale(5),
    color: "#000000cc",
    // backgroundColor: "#8db888cc",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: scale(10),
    alignSelf: "flex-start",
    // shadowColor: "#000",
    // shadowOpacity: 0.2,
    // shadowRadius: scale(2),
    // shadowOffset: { width: 0, height: verticalScale(1) },
    // elevation: 2,
    letterSpacing: moderateScale(0.5),
  },
  tileDescription: {
    fontSize: moderateScale(14),
    color: "#555",
    lineHeight: verticalScale(20),
  },
  viewedText: {
    color: "#4caf50", 
    fontWeight: "bold",
    fontSize: moderateScale(14),
    alignSelf: "flex-end" 
  },
  keyRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  },
  viewText: {
  color: "#7db1e8ff", // blue for 'View'
},



});

