import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Send, Bot, User, SquareCheck as CheckSquare, Square, FileText, Save, Package, ShoppingCart } from 'lucide-react-native';

interface FixStep {
  id: string;
  description: string;
  completed: boolean;
}

interface MaintenanceProblem {
  id: number;
  title: string;
  messages: string[];
  fixSteps: Omit<FixStep, 'completed'>[];
  sampleSummary: string;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  problemId?: number;
  fixSteps?: FixStep[];
}

interface CompletedWork {
  problemId: number;
  problemTitle: string;
  summary: string;
  completedSteps: string[];
  timestamp: Date;
}

const maintenanceProblems: MaintenanceProblem[] = [
  {
    id: 1,
    title: "Motor Overheating",
    messages: [
      "I see you're dealing with motor overheating. This is a common issue that can cause serious damage if not addressed quickly.",
      "Let me guide you through the systematic troubleshooting process for motor overheating.",
      "Please follow these steps carefully and check each one as you complete it:"
    ],
    fixSteps: [
      { id: "1-1", description: "Check motor ventilation - ensure all air vents are clear of debris and dust" },
      { id: "1-2", description: "Verify proper voltage supply - measure voltage at motor terminals" },
      { id: "1-3", description: "Inspect motor bearings for wear, noise, or excessive play" },
      { id: "1-4", description: "Check motor load - ensure it's not exceeding rated capacity" },
      { id: "1-5", description: "Examine electrical connections for loose or corroded terminals" },
      { id: "1-6", description: "Test motor insulation resistance with megohmmeter" }
    ],
    sampleSummary: "Cleaned motor vents which were heavily clogged with dust. Found one loose connection on terminal B2 and tightened it. Motor temperature returned to normal operating range after 30 minutes of operation."
  },
  {
    id: 2,
    title: "Hydraulic Pressure Loss",
    messages: [
      "Hydraulic pressure loss can significantly impact machine performance. Let's diagnose this systematically.",
      "This issue typically involves the hydraulic pump, filters, or system leaks.",
      "Follow these diagnostic steps to identify and resolve the pressure loss:"
    ],
    fixSteps: [
      { id: "2-1", description: "Check hydraulic fluid level in reservoir - top up if below minimum" },
      { id: "2-2", description: "Inspect hydraulic filters - replace if dirty or clogged" },
      { id: "2-3", description: "Examine all hydraulic lines and fittings for visible leaks" },
      { id: "2-4", description: "Test pump pressure output with pressure gauge" },
      { id: "2-5", description: "Check relief valve setting and operation" },
      { id: "2-6", description: "Inspect pump coupling for wear or misalignment" }
    ],
    sampleSummary: "Discovered hydraulic fluid was 2 liters below minimum level. Added fluid and found small leak at fitting #3 on main cylinder. Tightened fitting and pressure returned to 2800 PSI normal operating range."
  },
  {
    id: 3,
    title: "Conveyor Belt Misalignment",
    messages: [
      "Conveyor belt misalignment can cause premature wear and operational issues.",
      "This problem usually stems from improper tensioning or roller misalignment.",
      "Let's work through the alignment procedure step by step:"
    ],
    fixSteps: [
      { id: "3-1", description: "Stop conveyor and lock out power source for safety" },
      { id: "3-2", description: "Check belt tension using tension gauge or deflection method" },
      { id: "3-3", description: "Inspect all rollers for proper alignment and rotation" },
      { id: "3-4", description: "Adjust tracking rollers to center the belt" },
      { id: "3-5", description: "Check for material buildup on rollers and clean if necessary" },
      { id: "3-6", description: "Run conveyor at slow speed and observe belt tracking" }
    ],
    sampleSummary: "Belt was tracking 3 inches to the left. Adjusted tracking roller #2 by 1/4 turn clockwise and roller #5 by 1/8 turn counterclockwise. Belt now runs centered with proper tension at 150 lbs."
  },
  {
    id: 4,
    title: "Bearing Noise and Vibration",
    messages: [
      "Bearing noise and vibration are early warning signs of potential bearing failure.",
      "Early detection and proper maintenance can prevent costly downtime.",
      "Let's perform a comprehensive bearing inspection and maintenance procedure:"
    ],
    fixSteps: [
      { id: "4-1", description: "Use vibration analyzer to measure bearing frequencies" },
      { id: "4-2", description: "Listen for grinding, squealing, or irregular noises" },
      { id: "4-3", description: "Check bearing temperature with infrared thermometer" },
      { id: "4-4", description: "Inspect lubrication - add grease if needed (don't over-grease)" },
      { id: "4-5", description: "Check shaft alignment and coupling condition" },
      { id: "4-6", description: "Verify proper bearing mounting and clearances" }
    ],
    sampleSummary: "Bearing temperature was 15°F above normal. Applied 2 pumps of lithium grease to bearing housing. Vibration levels decreased from 8.2 to 3.1 mm/s. Scheduled for replacement in next maintenance window."
  },
  {
    id: 5,
    title: "PLC Communication Error",
    messages: [
      "PLC communication errors can halt production. Let's troubleshoot the communication system.",
      "This typically involves network connections, cable integrity, or configuration issues.",
      "Follow these steps to restore PLC communication:"
    ],
    fixSteps: [
      { id: "5-1", description: "Check all network cable connections for looseness" },
      { id: "5-2", description: "Verify LED status indicators on PLC and network modules" },
      { id: "5-3", description: "Test cable continuity with multimeter or cable tester" },
      { id: "5-4", description: "Check IP address configuration and network settings" },
      { id: "5-5", description: "Restart PLC and HMI systems in proper sequence" },
      { id: "5-6", description: "Verify communication protocol settings match all devices" }
    ],
    sampleSummary: "Found loose Ethernet connection at switch port 3. Reconnected cable and verified green link light. Also discovered IP conflict - changed HMI address from 192.168.1.100 to 192.168.1.101. Communication restored successfully."
  }
];

export default function ChatScreen() {
  const { scannedData } = useLocalSearchParams();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentProblem, setCurrentProblem] = useState<MaintenanceProblem | null>(null);
  const [fixSteps, setFixSteps] = useState<FixStep[]>([]);
  const [showSummaryInput, setShowSummaryInput] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [completedWork, setCompletedWork] = useState<CompletedWork[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);
  const typingAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Initial greeting
    const initialMessage: Message = {
      id: '1',
      text: `Hello! I've received your scanned data: "${scannedData}". I'm here to help you with machine maintenance. Please describe the problem you're experiencing, or choose from common issues:\n\n1. Motor Overheating\n2. Hydraulic Pressure Loss\n3. Conveyor Belt Misalignment\n4. Bearing Noise and Vibration\n5. PLC Communication Error\n\nJust type the number or describe your issue.\n\nYou can also access inventory to select parts for maintenance work.`,
      isUser: false,
      timestamp: new Date(),
    };
    setMessages([initialMessage]);
  }, [scannedData]);

  useEffect(() => {
    if (isTyping) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(typingAnimation, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(typingAnimation, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      typingAnimation.setValue(0);
    }
  }, [isTyping]);

  useEffect(() => {
    // Check if all steps are completed
    if (fixSteps.length > 0) {
      const allCompleted = fixSteps.every(step => step.completed);
      if (allCompleted && !showSummaryInput) {
        setShowSummaryInput(true);
        // Pre-fill with sample summary for demonstration
        if (currentProblem) {
          setSummaryText(currentProblem.sampleSummary);
        }
      } else if (!allCompleted && showSummaryInput) {
        setShowSummaryInput(false);
        setSummaryText('');
      }
    }
  }, [fixSteps, currentProblem, showSummaryInput]);

  const simulateTyping = () => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
    }, 1500);
  };

  const handleProblemSelection = (problemId: number) => {
    const problem = maintenanceProblems.find(p => p.id === problemId);
    if (!problem) return;

    setCurrentProblem(problem);
    
    // Add bot messages for this problem
    simulateTyping();
    setTimeout(() => {
      problem.messages.forEach((messageText, index) => {
        setTimeout(() => {
          const message: Message = {
            id: `${problemId}-${index + 1}`,
            text: messageText,
            isUser: false,
            timestamp: new Date(),
            problemId: problemId,
            fixSteps: index === problem.messages.length - 1 ? problem.fixSteps.map(step => ({
              ...step,
              completed: false
            })) : undefined
          };
          setMessages(prev => [...prev, message]);
        }, index * 1000);
      });
      
      // Set fix steps after messages are added
      setTimeout(() => {
        const steps: FixStep[] = problem.fixSteps.map(step => ({
          ...step,
          completed: false
        }));
        setFixSteps(steps);
      }, problem.messages.length * 1000 + 500);
    }, 1500);
  };

  const sendMessage = () => {
    if (inputText.trim() === '') return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const userInput = inputText.trim();
    setInputText('');

    // Check if user selected a problem by number
    const problemNumber = parseInt(userInput);
    if (problemNumber >= 1 && problemNumber <= 5) {
      handleProblemSelection(problemNumber);
      return;
    }

    // Generate contextual response
    simulateTyping();
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(userInput),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
    }, 1500);
  };

  const generateBotResponse = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();
    
    if (lowerInput.includes('motor') || lowerInput.includes('overheat')) {
      setTimeout(() => handleProblemSelection(1), 1000);
      return "I understand you're having motor overheating issues. Let me provide you with a systematic troubleshooting guide.";
    } else if (lowerInput.includes('hydraulic') || lowerInput.includes('pressure')) {
      setTimeout(() => handleProblemSelection(2), 1000);
      return "Hydraulic pressure problems can be tricky. I'll guide you through the diagnostic process.";
    } else if (lowerInput.includes('conveyor') || lowerInput.includes('belt')) {
      setTimeout(() => handleProblemSelection(3), 1000);
      return "Conveyor belt issues need immediate attention. Let's get this aligned properly.";
    } else if (lowerInput.includes('bearing') || lowerInput.includes('noise') || lowerInput.includes('vibration')) {
      setTimeout(() => handleProblemSelection(4), 1000);
      return "Bearing problems can lead to catastrophic failure. Let's diagnose this quickly.";
    } else if (lowerInput.includes('plc') || lowerInput.includes('communication') || lowerInput.includes('network')) {
      setTimeout(() => handleProblemSelection(5), 1000);
      return "PLC communication issues can stop production. Let's restore connectivity.";
    }
    
    return "I understand your concern. Could you provide more details about the specific problem? You can also select from the numbered options I provided earlier for common maintenance issues.";
  };

  const handleInventoryAccess = () => {
    router.push({
      pathname: '/inventory-management',
      params: { 
        machineId: scannedData || 'Unknown',
        taskId: 'maintenance-chat',
        action: 'select'
      }
    });
  };

  const toggleStepCompletion = (stepId: string) => {
    setFixSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, completed: !step.completed } : step
    ));
  };

  const saveSummary = () => {
    if (!currentProblem || summaryText.trim() === '') {
      Alert.alert('Error', 'Please enter a summary of the work completed.');
      return;
    }

    const completedStepDescriptions = fixSteps
      .filter(step => step.completed)
      .map(step => step.description);

    const workRecord: CompletedWork = {
      problemId: currentProblem.id,
      problemTitle: currentProblem.title,
      summary: summaryText.trim(),
      completedSteps: completedStepDescriptions,
      timestamp: new Date()
    };

    setCompletedWork(prev => [...prev, workRecord]);
    
    Alert.alert(
      'Work Summary Saved',
      `Your maintenance work for "${currentProblem.title}" has been recorded successfully.`,
      [
        {
          text: 'Continue',
          onPress: () => {
            // Reset for next problem
            setCurrentProblem(null);
            setFixSteps([]);
            setShowSummaryInput(false);
            setSummaryText('');
            
            // Add confirmation message
            const confirmationMessage: Message = {
              id: `confirm-${Date.now()}`,
              text: `Perfect! I've saved your work summary for "${currentProblem.title}". The maintenance record has been logged. Is there anything else I can help you with?`,
              isUser: false,
              timestamp: new Date(),
            };
            setMessages(prev => [...prev, confirmationMessage]);
          }
        },
        {
          text: 'Complete & Review',
          style: 'default',
          onPress: () => {
            router.push({
              pathname: '/final-review',
              params: {
                machineId: scannedData || 'Unknown',
                taskId: 'chat-maintenance',
                source: 'chat',
              },
            });
          }
        }
      ]
    );
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, showSummaryInput]);

  const renderFixSteps = (steps: FixStep[]) => (
    <View style={styles.fixStepsContainer}>
      <Text style={styles.fixStepsTitle}>Maintenance Steps:</Text>
      {steps.map((step, index) => (
        <TouchableOpacity
          key={step.id}
          style={styles.fixStepItem}
          onPress={() => toggleStepCompletion(step.id)}
          activeOpacity={0.7}
        >
          <View style={styles.stepCheckbox}>
            {step.completed ? (
              <CheckSquare size={20} color="#10B981" strokeWidth={2} />
            ) : (
              <Square size={20} color="#94A3B8" strokeWidth={2} />
            )}
          </View>
          <Text style={[
            styles.stepDescription,
            step.completed && styles.stepDescriptionCompleted
          ]}>
            {index + 1}. {step.description}
          </Text>
        </TouchableOpacity>
      ))}
      
      <View style={styles.progressIndicator}>
        <Text style={styles.progressText}>
          Progress: {steps.filter(s => s.completed).length} of {steps.length} steps completed
        </Text>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${(steps.filter(s => s.completed).length / steps.length) * 100}%` }
            ]} 
          />
        </View>
      </View>
    </View>
  );

  const renderSummaryInput = () => (
    <View style={styles.summaryContainer}>
      <View style={styles.summaryHeader}>
        <FileText size={20} color="#4F46E5" strokeWidth={2} />
        <Text style={styles.summaryTitle}>Work Summary Required</Text>
      </View>
      <Text style={styles.summaryPrompt}>
        Great job! All steps are completed. Please describe what you did to fix the problem:
      </Text>
      <TextInput
        style={styles.summaryInput}
        value={summaryText}
        onChangeText={setSummaryText}
        placeholder="Describe the work performed, parts replaced, measurements taken, etc."
        placeholderTextColor="#94A3B8"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />
      <TouchableOpacity
        style={styles.saveSummaryButton}
        onPress={saveSummary}
        activeOpacity={0.8}
      >
        <Save size={16} color="#FFFFFF" strokeWidth={2} />
        <Text style={styles.saveSummaryButtonText}>Save Work Summary</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMessage = (message: Message) => (
    <View
      key={message.id}
      style={[
        styles.messageContainer,
        message.isUser ? styles.userMessage : styles.botMessage,
      ]}
    >
      <View style={styles.messageHeader}>
        <View style={[
          styles.avatarContainer,
          message.isUser ? styles.userAvatar : styles.botAvatar
        ]}>
          {message.isUser ? (
            <User size={16} color="#FFFFFF" strokeWidth={2} />
          ) : (
            <Bot size={16} color="#FFFFFF" strokeWidth={2} />
          )}
        </View>
        <Text style={styles.senderName}>
          {message.isUser ? 'You' : 'Maintenance Assistant'}
        </Text>
      </View>
      <View style={[
        styles.messageBubble,
        message.isUser ? styles.userBubble : styles.botBubble,
      ]}>
        <Text style={[
          styles.messageText,
          message.isUser ? styles.userText : styles.botText,
        ]}>
          {message.text}
        </Text>
        
        {message.fixSteps && renderFixSteps(fixSteps)}
      </View>
    </View>
  );

  const renderTypingIndicator = () => (
    <View style={[styles.messageContainer, styles.botMessage]}>
      <View style={styles.messageHeader}>
        <View style={[styles.avatarContainer, styles.botAvatar]}>
          <Bot size={16} color="#FFFFFF" strokeWidth={2} />
        </View>
        <Text style={styles.senderName}>Maintenance Assistant</Text>
      </View>
      <View style={[styles.messageBubble, styles.botBubble]}>
        <View style={styles.typingContainer}>
          <Animated.View style={[
            styles.typingDot,
            { opacity: typingAnimation }
          ]} />
          <Animated.View style={[
            styles.typingDot,
            { opacity: typingAnimation, marginLeft: 4 }
          ]} />
          <Animated.View style={[
            styles.typingDot,
            { opacity: typingAnimation, marginLeft: 4 }
          ]} />
        </View>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Maintenance Assistant</Text>
          <Text style={styles.headerSubtitle}>
            {currentProblem ? `Working on: ${currentProblem.title}` : 'Ready to help'}
          </Text>
        </View>
        <View style={styles.statusIndicator} />
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map(renderMessage)}
        {isTyping && renderTypingIndicator()}
        
        {/* Summary Input Section */}
        {showSummaryInput && renderSummaryInput()}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputContainer}>
        {/* Inventory Access Button */}
        <TouchableOpacity
          style={styles.inventoryAccessButton}
          onPress={handleInventoryAccess}
          activeOpacity={0.8}
        >
          <Package size={16} color="#059669" strokeWidth={2} />
          <Text style={styles.inventoryAccessText}>Select Parts from Inventory</Text>
          <ShoppingCart size={14} color="#059669" strokeWidth={2} />
        </TouchableOpacity>
        
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Describe your maintenance issue or select a number..."
            placeholderTextColor="#94A3B8"
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              inputText.trim() ? styles.sendButtonActive : styles.sendButtonInactive
            ]}
            onPress={sendMessage}
            disabled={!inputText.trim()}
          >
            <Send
              size={20}
              color={inputText.trim() ? '#FFFFFF' : '#94A3B8'}
              strokeWidth={2}
            />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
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
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 10,
  },
  messageContainer: {
    marginBottom: 24,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  botMessage: {
    alignItems: 'flex-start',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  userAvatar: {
    backgroundColor: '#4F46E5',
  },
  botAvatar: {
    backgroundColor: '#059669',
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  messageBubble: {
    maxWidth: '85%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: '#4F46E5',
    borderBottomRightRadius: 6,
  },
  botBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
  },
  botText: {
    color: '#1E293B',
  },

  // Fix Steps Styles
  fixStepsContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fixStepsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 12,
    textAlign: 'center',
  },
  fixStepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stepCheckbox: {
    marginRight: 12,
    marginTop: 2,
  },
  stepDescription: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  stepDescriptionCompleted: {
    color: '#10B981',
    textDecorationLine: 'line-through',
  },
  progressIndicator: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  progressText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 3,
  },

  // Summary Input Styles
  summaryContainer: {
    marginTop: 20,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#4F46E5',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4F46E5',
    marginLeft: 8,
  },
  summaryPrompt: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 16,
    lineHeight: 20,
  },
  summaryInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1E293B',
    backgroundColor: '#F9FAFB',
    minHeight: 100,
    marginBottom: 16,
  },
  saveSummaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  saveSummaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },

  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#94A3B8',
  },

  // Inventory Access Button
  inventoryAccessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0FDF4',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#059669',
  },
  inventoryAccessText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
    marginHorizontal: 8,
  },

  inputContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#F1F5F9',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 48,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonActive: {
    backgroundColor: '#4F46E5',
  },
  sendButtonInactive: {
    backgroundColor: 'transparent',
  },
});