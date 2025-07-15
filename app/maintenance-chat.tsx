// import React, { useState, useRef, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
//   KeyboardAvoidingView,
//   Platform,
//   Animated,
// } from 'react-native';
// import { useLocalSearchParams, useRouter } from 'expo-router';
// import { ArrowLeft, Bot, User, CircleCheck as CheckCircle, Wrench, Droplets, Zap, Cog } from 'lucide-react-native';

// interface Message {
//   id: string;
//   text: string;
//   isUser: boolean;
//   timestamp: Date;
//   type?: 'text' | 'poll' | 'suggestion';
//   options?: PollOption[];
// }

// interface PollOption {
//   id: string;
//   text: string;
//   icon?: any;
//   color?: string;
// }

// const maintenanceQuestions = [
//   {
//     id: 'maintenance_type',
//     question: 'What type of maintenance do you need to perform?',
//     options: [
//       { id: 'oil_change', text: 'Oil Change', icon: Droplets, color: '#059669' },
//       { id: 'filter_replacement', text: 'Filter Replacement', icon: Cog, color: '#DC2626' },
//       { id: 'electrical_check', text: 'Electrical Check', icon: Zap, color: '#D97706' },
//       { id: 'mechanical_inspection', text: 'Mechanical Inspection', icon: Wrench, color: '#7C3AED' },
//     ]
//   }
// ];

// const maintenanceSuggestions = {
//   oil_change: {
//     steps: [
//       '1. Turn off the machine and let it cool down for 15 minutes',
//       '2. Locate the oil drain plug underneath the machine',
//       '3. Place a drain pan under the plug and remove it',
//       '4. Allow old oil to drain completely (approximately 10-15 minutes)',
//       '5. Replace the drain plug and tighten to specification',
//       '6. Remove the oil filler cap and add new oil gradually',
//       '7. Check oil level with dipstick and add more if needed',
//       '8. Run machine for 2-3 minutes and recheck oil level',
//       '9. Record maintenance in the system'
//     ],
//     safety: [
//       '⚠️ Wear safety gloves and goggles',
//       '⚠️ Ensure proper ventilation',
//       '⚠️ Dispose of old oil properly'
//     ]
//   },
//   filter_replacement: {
//     steps: [
//       '1. Turn off machine and disconnect power',
//       '2. Locate the filter housing',
//       '3. Remove the housing cover carefully',
//       '4. Take out the old filter and inspect it',
//       '5. Clean the filter housing with appropriate cleaner',
//       '6. Install the new filter ensuring proper orientation',
//       '7. Replace the housing cover and secure it',
//       '8. Reconnect power and test the system',
//       '9. Update maintenance records'
//     ],
//     safety: [
//       '⚠️ Use appropriate PPE',
//       '⚠️ Check filter part number matches',
//       '⚠️ Dispose of old filter according to regulations'
//     ]
//   },
//   electrical_check: {
//     steps: [
//       '1. Turn off main power and lock out/tag out',
//       '2. Use multimeter to check voltage levels',
//       '3. Inspect all electrical connections for looseness',
//       '4. Check for signs of overheating or burning',
//       '5. Test insulation resistance',
//       '6. Verify proper grounding',
//       '7. Check control panel indicators',
//       '8. Test emergency stop functions',
//       '9. Document all findings'
//     ],
//     safety: [
//       '⚠️ Only qualified electricians should perform this',
//       '⚠️ Follow lockout/tagout procedures',
//       '⚠️ Use proper electrical testing equipment'
//     ]
//   },
//   mechanical_inspection: {
//     steps: [
//       '1. Perform visual inspection of all moving parts',
//       '2. Check for unusual wear patterns',
//       '3. Inspect belts for proper tension and condition',
//       '4. Lubricate all grease points',
//       '5. Check alignment of rotating components',
//       '6. Inspect fasteners for proper torque',
//       '7. Test all safety guards and devices',
//       '8. Check for excessive vibration or noise',
//       '9. Complete inspection checklist'
//     ],
//     safety: [
//       '⚠️ Ensure machine is completely stopped',
//       '⚠️ Use proper lifting techniques',
//       '⚠️ Report any safety concerns immediately'
//     ]
//   }
// };

// export default function MaintenanceChatScreen() {
//   const { scannedData, taskId, taskType, machineName, description } = useLocalSearchParams();
//   const router = useRouter();
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//   const [selectedMaintenanceType, setSelectedMaintenanceType] = useState<string | null>(null);
//   const [isTyping, setIsTyping] = useState(false);
//   const scrollViewRef = useRef<ScrollView>(null);
//   const typingAnimation = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     // Initial greeting with scanned data and first question
//     const initialMessage: Message = {
//       id: '1',
//       text: `Hello! I've detected that you're working on "${machineName}" for ${taskType}. I scanned: "${scannedData}". Let me guide you through the maintenance process.`,
//       isUser: false,
//       timestamp: new Date(),
//     };

//     const firstQuestion: Message = {
//       id: '2',
//       text: maintenanceQuestions[0].question,
//       isUser: false,
//       timestamp: new Date(),
//       type: 'poll',
//       options: maintenanceQuestions[0].options,
//     };

//     setMessages([initialMessage, firstQuestion]);
//   }, [scannedData, taskType, machineName]);

//   useEffect(() => {
//     if (isTyping) {
//       Animated.loop(
//         Animated.sequence([
//           Animated.timing(typingAnimation, {
//             toValue: 1,
//             duration: 600,
//             useNativeDriver: true,
//           }),
//           Animated.timing(typingAnimation, {
//             toValue: 0,
//             duration: 600,
//             useNativeDriver: true,
//           }),
//         ])
//       ).start();
//     } else {
//       typingAnimation.setValue(0);
//     }
//   }, [isTyping]);

//   const simulateTyping = () => {
//     setIsTyping(true);
//     setTimeout(() => {
//       setIsTyping(false);
//     }, 1500);
//   };

//   const handlePollResponse = (option: PollOption) => {
//     // Add user response
//     const userMessage: Message = {
//       id: Date.now().toString(),
//       text: option.text,
//       isUser: true,
//       timestamp: new Date(),
//     };

//     setMessages(prev => [...prev, userMessage]);
//     setSelectedMaintenanceType(option.id);

//     // Simulate bot typing
//     simulateTyping();

//     // Add bot response with suggestions
//     setTimeout(() => {
//       const suggestions = maintenanceSuggestions[option.id as keyof typeof maintenanceSuggestions];
      
//       const suggestionMessage: Message = {
//         id: (Date.now() + 1).toString(),
//         text: `Great choice! Here's your step-by-step guide for ${option.text}:`,
//         isUser: false,
//         timestamp: new Date(),
//         type: 'suggestion',
//       };

//       const stepsMessage: Message = {
//         id: (Date.now() + 2).toString(),
//         text: suggestions.steps.join('\n\n'),
//         isUser: false,
//         timestamp: new Date(),
//       };

//       const safetyMessage: Message = {
//         id: (Date.now() + 3).toString(),
//         text: `Safety Reminders:\n\n${suggestions.safety.join('\n')}`,
//         isUser: false,
//         timestamp: new Date(),
//       };

//       const completionMessage: Message = {
//         id: (Date.now() + 4).toString(),
//         text: 'Once you complete these steps, please confirm completion so I can update the task status.',
//         isUser: false,
//         timestamp: new Date(),
//       };

//       setMessages(prev => [...prev, suggestionMessage, stepsMessage, safetyMessage, completionMessage]);
//     }, 1500);
//   };

//   const scrollToBottom = () => {
//     setTimeout(() => {
//       scrollViewRef.current?.scrollToEnd({ animated: true });
//     }, 200);
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages, isTyping]);

//   const renderMessage = (message: Message) => {
//     if (message.type === 'poll') {
//       return (
//         <View key={message.id} style={[styles.messageContainer, styles.botMessage]}>
//           <View style={styles.messageHeader}>
//             <View style={[styles.avatarContainer, styles.botAvatar]}>
//               <Bot size={16} color="#FFFFFF" strokeWidth={2} />
//             </View>
//             <Text style={styles.senderName}>Maintenance Assistant</Text>
//           </View>
//           <View style={[styles.messageBubble, styles.botBubble]}>
//             <Text style={[styles.messageText, styles.botText]}>{message.text}</Text>
//             <View style={styles.pollContainer}>
//               {message.options?.map((option) => {
//                 const IconComponent = option.icon;
//                 return (
//                   <TouchableOpacity
//                     key={option.id}
//                     style={[styles.pollOption, { borderColor: option.color }]}
//                     onPress={() => handlePollResponse(option)}
//                     activeOpacity={0.7}
//                   >
//                     <View style={[styles.pollIcon, { backgroundColor: option.color + '15' }]}>
//                       <IconComponent size={20} color={option.color} strokeWidth={2} />
//                     </View>
//                     <Text style={styles.pollOptionText}>{option.text}</Text>
//                   </TouchableOpacity>
//                 );
//               })}
//             </View>
//           </View>
//         </View>
//       );
//     }

//     return (
//       <View
//         key={message.id}
//         style={[
//           styles.messageContainer,
//           message.isUser ? styles.userMessage : styles.botMessage,
//         ]}
//       >
//         <View style={styles.messageHeader}>
//           <View style={[
//             styles.avatarContainer,
//             message.isUser ? styles.userAvatar : styles.botAvatar
//           ]}>
//             {message.isUser ? (
//               <User size={16} color="#FFFFFF" strokeWidth={2} />
//             ) : (
//               <Bot size={16} color="#FFFFFF" strokeWidth={2} />
//             )}
//           </View>
//           <Text style={styles.senderName}>
//             {message.isUser ? 'You' : 'Maintenance Assistant'}
//           </Text>
//         </View>
//         <View style={[
//           styles.messageBubble,
//           message.isUser ? styles.userBubble : styles.botBubble,
//         ]}>
//           <Text style={[
//             styles.messageText,
//             message.isUser ? styles.userText : styles.botText,
//           ]}>
//             {message.text}
//           </Text>
//         </View>
//       </View>
//     );
//   };

//   const renderTypingIndicator = () => (
//     <View style={[styles.messageContainer, styles.botMessage]}>
//       <View style={styles.messageHeader}>
//         <View style={[styles.avatarContainer, styles.botAvatar]}>
//           <Bot size={16} color="#FFFFFF" strokeWidth={2} />
//         </View>
//         <Text style={styles.senderName}>Maintenance Assistant</Text>
//       </View>
//       <View style={[styles.messageBubble, styles.botBubble]}>
//         <View style={styles.typingContainer}>
//           <Animated.View style={[
//             styles.typingDot,
//             { opacity: typingAnimation }
//           ]} />
//           <Animated.View style={[
//             styles.typingDot,
//             { opacity: typingAnimation, marginLeft: 4 }
//           ]} />
//           <Animated.View style={[
//             styles.typingDot,
//             { opacity: typingAnimation, marginLeft: 4 }
//           ]} />
//         </View>
//       </View>
//     </View>
//   );

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity
//           style={styles.backButton}
//           onPress={() => router.back()}
//         >
//           <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
//         </TouchableOpacity>
//         <View style={styles.headerInfo}>
//           <Text style={styles.headerTitle}>Maintenance Guide</Text>
//           <Text style={styles.headerSubtitle}>{machineName} - Task #{taskId}</Text>
//         </View>
//         <View style={styles.statusIndicator} />
//       </View>

//       {/* Messages */}
//       <KeyboardAvoidingView
//         style={styles.keyboardAvoidingView}
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
//       >
//         <ScrollView
//           ref={scrollViewRef}
//           style={styles.messagesContainer}
//           contentContainerStyle={styles.messagesContent}
//           showsVerticalScrollIndicator={false}
//           keyboardShouldPersistTaps="handled"
//         >
//           {messages.map(renderMessage)}
//           {isTyping && renderTypingIndicator()}
//         </ScrollView>

//         {/* Completion Button */}
//         {selectedMaintenanceType && (
//           <View style={styles.completionContainer}>
//             <TouchableOpacity
//               style={styles.completionButton}
//               onPress={() => {
//                 // Handle task completion
//                 router.push('/tasks');
//               }}
//               activeOpacity={0.8}
//             >
//               <CheckCircle size={20} color="#FFFFFF" strokeWidth={2} />
//               <Text style={styles.completionButtonText}>Mark Task Complete</Text>
//             </TouchableOpacity>
//           </View>
//         )}
//       </KeyboardAvoidingView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F8FAFC',
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingTop: 60,
//     paddingBottom: 16,
//     paddingHorizontal: 20,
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
//     padding: 8,
//     marginRight: 12,
//   },
//   headerInfo: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: '700',
//     color: '#1E293B',
//   },
//   headerSubtitle: {
//     fontSize: 12,
//     color: '#64748B',
//     marginTop: 2,
//   },
//   statusIndicator: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     backgroundColor: '#10B981',
//   },
//   keyboardAvoidingView: {
//     flex: 1,
//   },
//   messagesContainer: {
//     flex: 1,
//   },
//   messagesContent: {
//     paddingHorizontal: 20,
//     paddingTop: 20,
//     paddingBottom: 20,
//     flexGrow: 1,
//   },
//   messageContainer: {
//     marginBottom: 24,
//   },
//   userMessage: {
//     alignItems: 'flex-end',
//   },
//   botMessage: {
//     alignItems: 'flex-start',
//   },
//   messageHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   avatarContainer: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 8,
//   },
//   userAvatar: {
//     backgroundColor: '#4F46E5',
//   },
//   botAvatar: {
//     backgroundColor: '#059669',
//   },
//   senderName: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#64748B',
//   },
//   messageBubble: {
//     maxWidth: '85%',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderRadius: 20,
//   },
//   userBubble: {
//     backgroundColor: '#4F46E5',
//     borderBottomRightRadius: 6,
//   },
//   botBubble: {
//     backgroundColor: '#FFFFFF',
//     borderBottomLeftRadius: 6,
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//   },
//   messageText: {
//     fontSize: 15,
//     lineHeight: 22,
//   },
//   userText: {
//     color: '#FFFFFF',
//   },
//   botText: {
//     color: '#1E293B',
//   },
//   pollContainer: {
//     marginTop: 16,
//   },
//   pollOption: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 16,
//     borderWidth: 2,
//     borderRadius: 12,
//     marginBottom: 12,
//     backgroundColor: '#FAFAFA',
//   },
//   pollIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 16,
//   },
//   pollOptionText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#1E293B',
//     flex: 1,
//   },
//   typingContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 4,
//   },
//   typingDot: {
//     width: 6,
//     height: 6,
//     borderRadius: 3,
//     backgroundColor: '#94A3B8',
//   },
//   completionContainer: {
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     paddingBottom: Platform.OS === 'ios' ? 20 : 16,
//     backgroundColor: '#FFFFFF',
//     borderTopWidth: 1,
//     borderTopColor: '#E2E8F0',
//   },
//   completionButton: {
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
//   completionButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '700',
//     marginLeft: 8,
//   },
// });