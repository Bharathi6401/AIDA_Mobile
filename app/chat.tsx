






// import React, { useState, useRef, useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
//   KeyboardAvoidingView,
//   Platform,
//   Animated,
//   Alert,
// } from "react-native";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import {
//   ArrowLeft,
//   Send,
//   Bot,
//   User,
//   SquareCheck as CheckSquare,
//   Square,
//   FileText,
//   Save,
//   Package,
//   ShoppingCart,
// } from "lucide-react-native";
// import axios from "axios";
// import apiClient from "@/lib/apiClient";

// interface FixStep {
//   id: string;
//   description: string;
//   completed: boolean;
// }

// interface Message {
//   id: string;
//   text: string;
//   isUser: boolean;
//   timestamp: Date;
//   problemId?: number;
//   fixSteps?: FixStep[];
// }

// interface CompletedWork {
//   problemId: number;
//   problemTitle: string;
//   summary: string;
//   completedSteps: string[];
//   timestamp: Date;
// }

// export default function ChatScreen() {
//   const { scannedData } = useLocalSearchParams();
//   const router = useRouter();
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [inputText, setInputText] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const [fixSteps, setFixSteps] = useState<FixStep[]>([]);
//   const [showSummaryInput, setShowSummaryInput] = useState(false);
//   const [summaryText, setSummaryText] = useState("");
//   const [completedWork, setCompletedWork] = useState<CompletedWork[]>([]);
//   const [sessionId, setSessionId] = useState<string>("");
//   const scrollViewRef = useRef<ScrollView>(null);
//   const typingAnimation = useRef(new Animated.Value(0)).current;
//   const [currentProblem, setCurrentProblem] = useState<any>(null);

//   // ===== Fetch APIs =====
//   const fetchMachineFiles = async (machineId: string) => {
//     try {
//       const res = await apiClient.get(
//         "/maintenance/fetch-item/getfiles",
//         { params: { machine_id: machineId } }
//       );
//       return res.data;
//     } catch (error) {
//       console.error("Error fetching machine files:", error);
//       return [];
//     }
//   };

//   const fetchMachineKeys = async (machineId: string) => {
//     try {
//       const res = await apiClient.get(
//         "/maintenance/fetch-item/keys",
//         { params: { machine_id: machineId } }
//       );
//       return res.data;
//     } catch (error) {
//       console.error("Error fetching machine keys:", error);
//       return [];
//     }
//   };

//   // Generate session ID
//   const generateSessionId = () => {
//     return Date.now().toString() + Math.random().toString(36).substr(2, 9);
//   };

//   // ===== On Mount: Greet + Fetch Related Data =====
//   useEffect(() => {
//     const newSessionId = generateSessionId();
//     setSessionId(newSessionId);

//     const initialMessage: Message = {
//       id: "1",
//       text: `Hello! I've received your scanned data: "${scannedData}". I'm your AI Maintenance Assistant and I'm here to help you with machine maintenance.\n\nFetching related files and maintenance keys...`,
//       isUser: false,
//       timestamp: new Date(),
//     };
//     setMessages([initialMessage]);

//     if (scannedData) {
//       (async () => {
//         const files = await fetchMachineFiles(scannedData as string);
//         const keys = await fetchMachineKeys(scannedData as string);

//         if (files && files.length > 0) {
//           setMessages((prev) => [
//             ...prev,
//             {
//               id: "files-msg",
//               text: `📂 I found ${files.length} related files for this machine.`,
//               isUser: false,
//               timestamp: new Date(),
//             },
//           ]);
//         }

//         if (keys && keys.length > 0) {
//           setMessages((prev) => [
//             ...prev,
//             {
//               id: "keys-msg",
//               text: `🔑 Maintenance keys detected:\n${keys
//                 .map((k: any) => `- ${k.key || k}`)
//                 .join("\n")}`,
//               isUser: false,
//               timestamp: new Date(),
//             },
//           ]);
//         }
//       })();
//     }
//   }, [scannedData]);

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

//   useEffect(() => {
//     if (fixSteps.length > 0) {
//       const allCompleted = fixSteps.every((step) => step.completed);
//       if (allCompleted && !showSummaryInput) {
//         setShowSummaryInput(true);
//         if (currentProblem) {
//           setSummaryText(currentProblem.sampleSummary);
//         }
//       } else if (!allCompleted && showSummaryInput) {
//         setShowSummaryInput(false);
//         setSummaryText("");
//       }
//     }
//   }, [fixSteps, currentProblem, showSummaryInput]);

//   const simulateTyping = () => {
//     setIsTyping(true);
//   };

//   const sendMessageToAPI = async (message: string) => {
//     try {
//       const response = await axios.post(
//         "http://192.168.0.8:8000/api/v1/chat/ask",
//         { message: message, session_id: sessionId },
//         { headers: { "Content-Type": "application/json" } }
//       );
//       return response.data;
//     } catch (error) {
//       console.error("API Error:", error);
//       throw error;
//     }
//   };

//   const sendMessage = () => {
//     if (inputText.trim() === "") return;

//     const userMessage: Message = {
//       id: Date.now().toString(),
//       text: inputText.trim(),
//       isUser: true,
//       timestamp: new Date(),
//     };

//     setMessages((prev) => [...prev, userMessage]);
//     const userInput = inputText.trim();
//     setInputText("");

//     simulateTyping();

//     sendMessageToAPI(userInput)
//       .then((apiResponse) => {
//         setIsTyping(false);

//         let botMessageText = "No maintenance instructions found.";
//         if (
//           apiResponse?.results &&
//           Array.isArray(apiResponse.results) &&
//           apiResponse.results.length > 0
//         ) {
//           const firstResult = apiResponse.results[0];
//           botMessageText = `**${firstResult.title}**\n\n${firstResult.description}\n\n**Steps:**\n${firstResult.steps
//             .map((step: string, index: number) => `${index + 1}. ${step}`)
//             .join("\n")}`;
//         }

//         const botResponse: Message = {
//           id: (Date.now() + 1).toString(),
//           text: botMessageText,
//           isUser: false,
//           timestamp: new Date(),
//         };

//         setMessages((prev) => [...prev, botResponse]);
//       })
//       .catch(() => {
//         setIsTyping(false);
//         setMessages((prev) => [
//           ...prev,
//           {
//             id: (Date.now() + 1).toString(),
//             text: "I encountered an issue processing your request. Please try again.",
//             isUser: false,
//             timestamp: new Date(),
//           },
//         ]);
//       });
//   };

//   const handleInventoryAccess = () => {
//     router.push({
//       pathname: "/inventory-management",
//       params: {
//         machineId: scannedData || "Unknown",
//         taskId: "maintenance-chat",
//         action: "select",
//       },
//     });
//   };

//   const toggleStepCompletion = (stepId: string) => {
//     setFixSteps((prev) =>
//       prev.map((step) =>
//         step.id === stepId ? { ...step, completed: !step.completed } : step
//       )
//     );
//   };

//   const saveSummary = () => {
//     if (summaryText.trim() === "") {
//       Alert.alert("Error", "Please enter a summary of the work completed.");
//       return;
//     }

//     const completedStepDescriptions = fixSteps
//       .filter((step) => step.completed)
//       .map((step) => step.description);

//     const workRecord: CompletedWork = {
//       problemId: Date.now(),
//       problemTitle: "Maintenance Work",
//       summary: summaryText.trim(),
//       completedSteps: completedStepDescriptions,
//       timestamp: new Date(),
//     };

//     setCompletedWork((prev) => [...prev, workRecord]);

//     Alert.alert("Work Summary Saved", `Your maintenance work has been recorded successfully.`, [
//       {
//         text: "Continue",
//         onPress: () => {
//           setFixSteps([]);
//           setShowSummaryInput(false);
//           setSummaryText("");
//           setMessages((prev) => [
//             ...prev,
//             {
//               id: `confirm-${Date.now()}`,
//               text: `Perfect! I've saved your work summary. The maintenance record has been logged. Is there anything else I can help you with?`,
//               isUser: false,
//               timestamp: new Date(),
//             },
//           ]);
//         },
//       },
//       {
//         text: "Complete & Review",
//         style: "default",
//         onPress: () => {
//           router.push({
//             pathname: "/final-review",
//             params: {
//               machineId: scannedData || "Unknown",
//               taskId: "chat-maintenance",
//               source: "chat",
//             },
//           });
//         },
//       },
//     ]);
//   };

//   const scrollToBottom = () => {
//     setTimeout(() => {
//       scrollViewRef.current?.scrollToEnd({ animated: true });
//     }, 100);
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages, isTyping, showSummaryInput]);

//   const renderFixSteps = (steps: FixStep[]) => (
//     <View>
//       <Text>Maintenance Steps:</Text>
//       {steps.map((step, index) => (
//         <TouchableOpacity
//           key={step.id}
//           onPress={() => toggleStepCompletion(step.id)}
//         >
//           {step.completed ? <CheckSquare /> : <Square />}
//           <Text>{index + 1}. {step.description}</Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );

//   const renderSummaryInput = () => (
//     <View>
//       <Text>Work Summary Required</Text>
//       <TextInput
//         value={summaryText}
//         onChangeText={setSummaryText}
//         placeholder="Describe the work performed..."
//         multiline
//       />
//       <TouchableOpacity onPress={saveSummary}>
//         <Save />
//         <Text>Save Work Summary</Text>
//       </TouchableOpacity>
//     </View>
//   );

//   const renderMessage = (message: Message) => (
//     <View key={message.id}>
//       <Text>{message.isUser ? "You" : "Maintenance Assistant"}</Text>
//       <Text>{message.text}</Text>
//       {message.fixSteps && renderFixSteps(fixSteps)}
//     </View>
//   );

//   return (
//     <KeyboardAvoidingView style={{ flex: 1 }}>
//       <View>
//         <TouchableOpacity onPress={() => router.back()}>
//           <ArrowLeft />
//         </TouchableOpacity>
//         <Text>Maintenance Assistant</Text>
//       </View>

//       <ScrollView ref={scrollViewRef}>
//         {messages.map(renderMessage)}
//         {showSummaryInput && renderSummaryInput()}
//       </ScrollView>

//       <View>
//         <TouchableOpacity onPress={handleInventoryAccess}>
//           <Package />
//           <Text>Select Parts from Inventory</Text>
//           <ShoppingCart />
//         </TouchableOpacity>
//         <TextInput
//           value={inputText}
//           onChangeText={setInputText}
//           placeholder="Describe your maintenance issue..."
//           multiline
//         />
//         <TouchableOpacity onPress={sendMessage} disabled={!inputText.trim()}>
//           <Send />
//         </TouchableOpacity>
//       </View>
//     </KeyboardAvoidingView>
//   );
// }




import React, { useState, useRef, useEffect } from "react";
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
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Send,
  Bot,
  User,
  SquareCheck as CheckSquare,
  Square,
  FileText,
  Save,
  Package,
  ShoppingCart,
} from "lucide-react-native";
import axios from "axios";
// import ENV from "../env.js";

interface FixStep {
  id: string;
  description: string;
  completed: boolean;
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

export default function ChatScreen() {
  const { scannedData } = useLocalSearchParams();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  // const [currentProblem, setCurrentProblem] = useState<MaintenanceProblem | null>(null);
  const [fixSteps, setFixSteps] = useState<FixStep[]>([]);
  const [showSummaryInput, setShowSummaryInput] = useState(false);
  const [summaryText, setSummaryText] = useState("");
  const [completedWork, setCompletedWork] = useState<CompletedWork[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const scrollViewRef = useRef<ScrollView>(null);
  const typingAnimation = useRef(new Animated.Value(0)).current;
  const [currentProblem, setCurrentProblem] = useState<any>(null);

  // Generate session ID
  const generateSessionId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  };

  useEffect(() => {
    // Generate session ID when component mounts
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);

    // Initial greeting
    const initialMessage: Message = {
      id: "1",
      text: `Hello! I've received your scanned data: "${scannedData}". I'm your AI Maintenance Assistant and I'm here to help you with machine maintenance.\n\nPlease describe your maintenance issue or ask any questions about the equipment. I'll provide step-by-step guidance to help you resolve the problem.\n\nYou can also access inventory to select parts for maintenance work.`,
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
      const allCompleted = fixSteps.every((step) => step.completed);
      if (allCompleted && !showSummaryInput) {
        setShowSummaryInput(true);
        // Pre-fill with sample summary for demonstration
        if (currentProblem) {
          setSummaryText(currentProblem.sampleSummary);
        }
      } else if (!allCompleted && showSummaryInput) {
        setShowSummaryInput(false);
        setSummaryText("");
      }
    }
  }, [fixSteps, currentProblem, showSummaryInput]);

  const simulateTyping = () => {
    setIsTyping(true);
  };

  // API call to chat service
  const sendMessageToAPI = async (message: string) => {
    try {
      const response = await axios.post(
        "http://192.168.0.8:8000/api/v1/chat/ask",
        {
          message: message,
          session_id: sessionId,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  const sendMessage = () => {
    if (inputText.trim() === "") return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const userInput = inputText.trim();
    setInputText("");

    // Send message to API
    simulateTyping();

sendMessageToAPI(userInput)
  .then((apiResponse) => {
    setIsTyping(false);

    let botMessageText = "No maintenance instructions found.";

    if (apiResponse?.results && Array.isArray(apiResponse.results) && apiResponse.results.length > 0) {
      const firstResult = apiResponse.results[0];
      botMessageText = `**${firstResult.title}**\n\n${firstResult.description}\n\n**Steps:**\n${firstResult.steps
        .map((step: string, index: number) => `${index + 1}. ${step}`)
        .join("\n")}`;
    }

    const botResponse: Message = {
      id: (Date.now() + 1).toString(),
      text: botMessageText,
      isUser: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botResponse]);
  })
  .catch((error) => {
    console.error("Error sending message to API:", error);
    setIsTyping(false);
    setMessages((prev) => [
      ...prev,
      {
        id: (Date.now() + 1).toString(),
        text: "I apologize, but I encountered an issue processing your request. Please try again.",
        isUser: false,
        timestamp: new Date(),
      },
    ]);
  });

  };

  // Commented out static response generation
  // const generateBotResponse = (userInput: string): string => {
  //   ... (static response logic commented out)
  // };

  const handleInventoryAccess = () => {
    router.push({
      pathname: "/inventory-management",
      params: {
        machineId: scannedData || "Unknown",
        taskId: "maintenance-chat",
        action: "select",
      },
    });
  };

  const toggleStepCompletion = (stepId: string) => {
    setFixSteps((prev) =>
      prev.map((step) =>
        step.id === stepId ? { ...step, completed: !step.completed } : step
      )
    );
  };

  const saveSummary = () => {
    if (summaryText.trim() === "") {
      Alert.alert("Error", "Please enter a summary of the work completed.");
      return;
    }

    const completedStepDescriptions = fixSteps
      .filter((step) => step.completed)
      .map((step) => step.description);

    const workRecord: CompletedWork = {
      problemId: Date.now(), // Generate a unique ID
      problemTitle: "Maintenance Work", // Generic title since we don't have static problems
      summary: summaryText.trim(),
      completedSteps: completedStepDescriptions,
      timestamp: new Date(),
    };

    setCompletedWork((prev) => [...prev, workRecord]);

    Alert.alert(
      "Work Summary Saved",
      `Your maintenance work has been recorded successfully.`,
      [
        {
          text: "Continue",
          onPress: () => {
            // Reset for next problem
            // setCurrentProblem(null);
            setFixSteps([]);
            setShowSummaryInput(false);
            setSummaryText("");

            // Add confirmation message
            const confirmationMessage: Message = {
              id: `confirm-${Date.now()}`,
              text: `Perfect! I've saved your work summary. The maintenance record has been logged. Is there anything else I can help you with?`,
              isUser: false,
              timestamp: new Date(),
            };
            setMessages((prev) => [...prev, confirmationMessage]);
          },
        },
        {
          text: "Complete & Review",
          style: "default",
          onPress: () => {
            router.push({
              pathname: "/final-review",
              params: {
                machineId: scannedData || "Unknown",
                taskId: "chat-maintenance",
                source: "chat",
              },
            });
          },
        },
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
          <Text
            style={[
              styles.stepDescription,
              step.completed && styles.stepDescriptionCompleted,
            ]}
          >
            {index + 1}. {step.description}
          </Text>
        </TouchableOpacity>
      ))}

      <View style={styles.progressIndicator}>
        <Text style={styles.progressText}>
          Progress: {steps.filter((s) => s.completed).length} of {steps.length}{" "}
          steps completed
        </Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${
                  (steps.filter((s) => s.completed).length / steps.length) * 100
                }%`,
              },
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
        Great job! All steps are completed. Please describe what you did to fix
        the problem:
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
        <View
          style={[
            styles.avatarContainer,
            message.isUser ? styles.userAvatar : styles.botAvatar,
          ]}
        >
          {message.isUser ? (
            <User size={16} color="#FFFFFF" strokeWidth={2} />
          ) : (
            <Bot size={16} color="#FFFFFF" strokeWidth={2} />
          )}
        </View>
        <Text style={styles.senderName}>
          {message.isUser ? "You" : "Maintenance Assistant"}
        </Text>
      </View>
      <View
        style={[
          styles.messageBubble,
          message.isUser ? styles.userBubble : styles.botBubble,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            message.isUser ? styles.userText : styles.botText,
          ]}
        >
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
          <Animated.View
            style={[styles.typingDot, { opacity: typingAnimation }]}
          />
          <Animated.View
            style={[
              styles.typingDot,
              { opacity: typingAnimation, marginLeft: 4 },
            ]}
          />
          <Animated.View
            style={[
              styles.typingDot,
              { opacity: typingAnimation, marginLeft: 4 },
            ]}
          />
        </View>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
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
          <Text style={styles.headerSubtitle}>Ready to help</Text>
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
          <Text style={styles.inventoryAccessText}>
            Select Parts from Inventory
          </Text>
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
              inputText.trim()
                ? styles.sendButtonActive
                : styles.sendButtonInactive,
            ]}
            onPress={sendMessage}
            disabled={!inputText.trim()}
          >
            <Send
              size={20}
              color={inputText.trim() ? "#FFFFFF" : "#94A3B8"}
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
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    shadowColor: "#000",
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
    fontWeight: "700",
    color: "#1E293B",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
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
    alignItems: "flex-end",
  },
  botMessage: {
    alignItems: "flex-start",
  },
  messageHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  avatarContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  userAvatar: {
    backgroundColor: "#4F46E5",
  },
  botAvatar: {
    backgroundColor: "#059669",
  },
  senderName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  messageBubble: {
    maxWidth: "85%",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: "#4F46E5",
    borderBottomRightRadius: 6,
  },
  botBubble: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userText: {
    color: "#FFFFFF",
  },
  botText: {
    color: "#1E293B",
  },

  // Fix Steps Styles
  fixStepsContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  fixStepsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 12,
    textAlign: "center",
  },
  fixStepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  stepCheckbox: {
    marginRight: 12,
    marginTop: 2,
  },
  stepDescription: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  stepDescriptionCompleted: {
    color: "#10B981",
    textDecorationLine: "line-through",
  },
  progressIndicator: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  progressText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#10B981",
    borderRadius: 3,
  },

  // Summary Input Styles
  summaryContainer: {
    marginTop: 20,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#4F46E5",
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4F46E5",
    marginLeft: 8,
  },
  summaryPrompt: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 16,
    lineHeight: 20,
  },
  summaryInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: "#1E293B",
    backgroundColor: "#F9FAFB",
    minHeight: 100,
    marginBottom: 16,
  },
  saveSummaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4F46E5",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  saveSummaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },

  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#94A3B8",
  },

  // Inventory Access Button
  inventoryAccessButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0FDF4",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#059669",
  },
  inventoryAccessText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#059669",
    marginHorizontal: 8,
  },

  // Quick Access Section (commented out)
  quickAccessSection: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  quickAccessButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  quickAccessText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    marginLeft: 6,
  },

  inputContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#F1F5F9",
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 48,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: "#1E293B",
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  sendButtonActive: {
    backgroundColor: "#4F46E5",
  },
  sendButtonInactive: {
    backgroundColor: "transparent",
  },
});
