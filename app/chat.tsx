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
  Volume2,
  VolumeX,
  Pause,
  Mic,
  MicOff,
  Globe,
  ChevronDown,
  X,
} from "lucide-react-native";
import { useAuthStore } from "@/store/useAuthStore";
import * as Speech from "expo-speech";
import {
  useSpeechRecognitionEvent,
  ExpoSpeechRecognitionModule,
} from "expo-speech-recognition";
import apiClient from "@/lib/apiClient";
import ToastMessage from "@/components/toastmessage";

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
  language?: string;
  languageCode?: string;
}

interface CompletedWork {
  problemId: number;
  problemTitle: string;
  summary: string;
  completedSteps: string[];
  timestamp: Date;
}

export default function ChatScreen() {
  const { scannedData, taskName } = useLocalSearchParams();
  const { userData } = useAuthStore();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [fixSteps, setFixSteps] = useState<FixStep[]>([]);
  const [showSummaryInput, setShowSummaryInput] = useState(false);
  const [summaryText, setSummaryText] = useState("");
  const [completedWork, setCompletedWork] = useState<CompletedWork[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [isSpeaking, setIsSpeaking] = useState<{ [key: string]: boolean }>({});
  const [speechSettings, setSpeechSettings] = useState({
    rate: 0.8,
    pitch: 1.0,
  });
  const [isRecording, setIsRecording] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const typingAnimation = useRef(new Animated.Value(0)).current;
  const recordingAnimation = useRef(new Animated.Value(0)).current;
  const [currentProblem, setCurrentProblem] = useState<any>(null);
  const [recordedTranscript, setRecordedTranscript] = useState<string>("");
  const [currentLanguage, setCurrentLanguage] = useState<string>("en-US");
  const [autoDetectLanguage, setAutoDetectLanguage] = useState<boolean>(true);
  const [languageAttempts, setLanguageAttempts] = useState<string[]>([]);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: "success" | "error";
  }>({
    visible: false,
    message: "",
    type: "error",
  });

  const showToast = (message: string, type: "success" | "error" = "error") => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ ...toast, visible: false });
  };

  // Speech Recognition Event Handlers
  useSpeechRecognitionEvent("start", () => {
    setRecognizing(true);
    setRecordedTranscript("");
    console.log("Speech recognition started");
  });

  useSpeechRecognitionEvent("end", () => {
    setRecognizing(false);
    setIsRecording(false);
    console.log("Speech recognition ended");

    // Automatically send the recorded transcript when speech ends
    if (recordedTranscript.trim()) {
      // Detect language and try recognition again if needed
      const detectedLang = detectLanguageFromText(recordedTranscript.trim());
      const currentLangCode = currentLanguage.split("-")[0];

      // If detected language doesn't match current language, inform user
      if (detectedLang !== currentLangCode && detectedLang !== "en") {
          showToast(`Language mismatch detected: ${detectedLang} vs ${currentLangCode}`, "error");      }

      sendSpeechMessage(recordedTranscript.trim());
      setRecordedTranscript("");
    }
  });

  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript;
    if (transcript) {
      setRecordedTranscript(transcript);
    }
  });

  useSpeechRecognitionEvent("error", (event) => {
    showToast("Speech recognition error: Unable to recognize speech", "error");
    setIsRecording(false);
    setRecognizing(false);
    setRecordedTranscript("");
    Alert.alert("Speech Recognition Error", event.error || "Unable to recognize speech");
  });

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
      language: "English",
      languageCode: "en",
    };
    setMessages([initialMessage]);

    // Request speech recognition permissions
    requestSpeechRecognitionPermissions();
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
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(recordingAnimation, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(recordingAnimation, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      recordingAnimation.setValue(0);
    }
  }, [isRecording]);

  useEffect(() => {
    if (fixSteps.length > 0) {
      const allCompleted = fixSteps.every((step) => step.completed);
      if (allCompleted && !showSummaryInput) {
        setShowSummaryInput(true);

        if (currentProblem) {
          setSummaryText(currentProblem.sampleSummary);
        }
      } else if (!allCompleted && showSummaryInput) {
        setShowSummaryInput(false);
        setSummaryText("");
      }
    }
  }, [fixSteps, currentProblem, showSummaryInput]);

  // Request speech recognition permissions
  const requestSpeechRecognitionPermissions = async () => {
    try {
      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
        Alert.alert(
          "Permission Required",
          "Microphone permission is required for speech recognition. Please enable it in settings."
        );
      }
    } catch (error) {
       showToast("Error requesting microphone permissions", "error");
    }
  };

  // Get language name from code
  const getLanguageName = (code: string): string => {
    const languageNames: { [key: string]: string } = {
      "en-US": "English",
      "hi-IN": "Hindi",
      "ta-IN": "Tamil",
      "te-IN": "Telugu",
      "kn-IN": "Kannada",
      "ml-IN": "Malayalam",
      "bn-IN": "Bengali",
      "gu-IN": "Gujarati",
      "mr-IN": "Marathi",
      "es-ES": "Spanish",
      "fr-FR": "French",
      "ar-SA": "Arabic",
      "zh-CN": "Chinese",
      "ja-JP": "Japanese",
      "ko-KR": "Korean",
    };
    return languageNames[code] || code;
  };

  // Get supported languages for auto-detection
  const getSupportedLanguages = (): string[] => {
    return [
      "en-US", // English
      "hi-IN", // Hindi
      "ta-IN", // Tamil
      "te-IN", // Telugu
      "kn-IN", // Kannada
      "ml-IN", // Malayalam
      "bn-IN", // Bengali
      "gu-IN", // Gujarati
      "mr-IN", // Marathi
      "es-ES", // Spanish
      "fr-FR", // French
      "ar-SA", // Arabic
      "zh-CN", // Chinese
      "ja-JP", // Japanese
      "ko-KR", // Korean
    ];
  };

  // Toggle speech recognition
  const toggleSpeechRecognition = async () => {
    try {
      if (isRecording) {
        // Stop recording
        await ExpoSpeechRecognitionModule.stop();
        setIsRecording(false);
      } else {
        // Check permissions first
        const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
        if (!result.granted) {
          Alert.alert(
            "Permission Required",
            "Microphone permission is required for speech recognition."
          );
          return;
        }

        // Start recording with the current language
        // If auto-detect is enabled, we'll try to recognize in current language
        // and the transcript will be analyzed for language detection
        await ExpoSpeechRecognitionModule.start({
          lang: currentLanguage,
          interimResults: true,
          maxAlternatives: 1,
          continuous: false,
          requiresOnDeviceRecognition: false,
        });
        setIsRecording(true);
      }
    } catch (error) {
            showToast("Unable to start speech recognition. Please try again.", "error");
      setIsRecording(false);
      Alert.alert(
        "Speech Recognition Error",
        "Unable to start speech recognition. Please try again."
      );
    }
  };

  const simulateTyping = () => {
    setIsTyping(true);
  };

  const getLanguageCodeForTTS = (detectedCode: string) => {
    const languageMap: { [key: string]: string } = {
      en: "en-US",
      hi: "hi-IN",
      es: "es-ES",
      fr: "fr-FR",
      de: "de-DE",
      it: "it-IT",
      pt: "pt-BR",
      ru: "ru-RU",
      ja: "ja-JP",
      ko: "ko-KR",
      zh: "zh-CN",
      ar: "ar-SA",
      ta: "ta-IN",
      te: "te-IN",
      kn: "kn-IN",
      ml: "ml-IN",
      bn: "bn-IN",
      gu: "gu-IN",
      mr: "mr-IN",
    };
    return languageMap[detectedCode] || "en-US";
  };

  const getLanguageCodeForSTT = (detectedCode: string) => {
    const languageMap: { [key: string]: string } = {
      en: "en-US",
      hi: "hi-IN",
      es: "es-ES",
      fr: "fr-FR",
      de: "de-DE",
      it: "it-IT",
      pt: "pt-BR",
      ru: "ru-RU",
      ja: "ja-JP",
      ko: "ko-KR",
      zh: "zh-CN",
      ar: "ar-SA",
      ta: "ta-IN",
      te: "te-IN",
      kn: "kn-IN",
      ml: "ml-IN",
      bn: "bn-IN",
      gu: "gu-IN",
      mr: "mr-IN",
    };
    return languageMap[detectedCode] || "en-US";
  };

  const speakMessage = async (
    messageId: string,
    text: string,
    languageCode: string = "en"
  ) => {
    try {
      if (isSpeaking[messageId]) {
        Speech.stop();
        setIsSpeaking((prev) => ({ ...prev, [messageId]: false }));
        return;
      }

      Speech.stop();
      setIsSpeaking({});

      // Clean text for speech (remove markdown formatting)
      const cleanText = text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/#{1,6}\s/g, "")
        .replace(/`(.*?)`/g, "$1")
        .replace(/\[(.*?)\]\(.*?\)/g, "$1")
        .trim();

      setIsSpeaking((prev) => ({ ...prev, [messageId]: true }));

      const ttsLanguage = getLanguageCodeForTTS(languageCode);

      await Speech.speak(cleanText, {
        language: ttsLanguage,
        pitch: speechSettings.pitch,
        rate: speechSettings.rate,
        onDone: () => {
          setIsSpeaking((prev) => ({ ...prev, [messageId]: false }));
        },
        onStopped: () => {
          setIsSpeaking((prev) => ({ ...prev, [messageId]: false }));
        },
        onError: (error: any) => {
          setIsSpeaking((prev) => ({ ...prev, [messageId]: false }));
          showToast("Unable to read the message. Please try again.", "error");

        },
      });
    } catch (error) {
      showToast("Cannot processs the speech.", "error");
      // console.error("Speech error:", error);
      setIsSpeaking((prev) => ({ ...prev, [messageId]: false }));
      showToast("Text-to-speech is not available on this device.", "error");

    }
  };

  const stopAllSpeech = () => {
    Speech.stop();
    setIsSpeaking({});
  };

  // Detect language from text using a simple heuristic
  const detectLanguageFromText = (text: string): string => {
    // Check for different script characters
    const hasArabic = /[\u0600-\u06FF]/.test(text);
    const hasDevanagari = /[\u0900-\u097F]/.test(text);
    const hasTamil = /[\u0B80-\u0BFF]/.test(text);
    const hasTelugu = /[\u0C00-\u0C7F]/.test(text);
    const hasKannada = /[\u0C80-\u0CFF]/.test(text);
    const hasMalayalam = /[\u0D00-\u0D7F]/.test(text);
    const hasBengali = /[\u0980-\u09FF]/.test(text);
    const hasGujarati = /[\u0A80-\u0AFF]/.test(text);
    const hasChinese = /[\u4E00-\u9FFF]/.test(text);
    const hasJapanese = /[\u3040-\u309F\u30A0-\u30FF]/.test(text);
    const hasKorean = /[\uAC00-\uD7AF]/.test(text);
    const hasCyrillic = /[\u0400-\u04FF]/.test(text);

    if (hasArabic) return "ar";
    if (hasTamil) return "ta";
    if (hasTelugu) return "te";
    if (hasKannada) return "kn";
    if (hasMalayalam) return "ml";
    if (hasBengali) return "bn";
    if (hasGujarati) return "gu";
    if (hasDevanagari) return "hi";
    if (hasChinese) return "zh";
    if (hasJapanese) return "ja";
    if (hasKorean) return "ko";
    if (hasCyrillic) return "ru";

    // Default to English
    return "en";
  };

  // API call to chat service
  const sendMessageToAPI = async (message: string, detectedLang?: string) => {
  try {
    const payload: any = {
      message: message,
      user_id: userData?.id,
      task_message: taskName,
    };

    // Add detected language if provided
    if (detectedLang) {
      payload.detected_language = detectedLang;
    }

    const response = await apiClient.post(
      "/api/ai_chat/v1/chat/ask",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
      showToast("Failed to send message. Please try again.", "error");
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

    // Detect language from text input
    const detectedLang = detectLanguageFromText(userInput);
    const sttLanguage = getLanguageCodeForSTT(detectedLang);

    // Update current language
    setCurrentLanguage(sttLanguage);

    // Send message to API
    simulateTyping();

    sendMessageToAPI(userInput, detectedLang)
      .then((apiResponse) => {
        setIsTyping(false);

        let botMessageText = "No maintenance instructions found.";
        let detectedLanguage = "English";
        let detectedLanguageCode = "en";

        if (
          apiResponse?.results &&
          Array.isArray(apiResponse.results) &&
          apiResponse.results.length > 0
        ) {
          const firstResult = apiResponse.results[0];
          botMessageText = `**${firstResult.title}**\n\n${
            firstResult.description
          }\n\n**Steps:**\n${firstResult.steps
            .map((step: string, index: number) => `${index + 1}. ${step}`)
            .join("\n")}`;
        }

        if (apiResponse?.language) {
          detectedLanguage = apiResponse.language;
        }
        if (apiResponse?.detected_language_code) {
          detectedLanguageCode = apiResponse.detected_language_code;
          // Update current language for speech recognition
          const sttLanguage = getLanguageCodeForSTT(detectedLanguageCode);
          setCurrentLanguage(sttLanguage);
        }

        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: botMessageText,
          isUser: false,
          timestamp: new Date(),
          language: detectedLanguage,
          languageCode: detectedLanguageCode,
        };

        setMessages((prev) => [...prev, botResponse]);
      })
      .catch((error) => {
        // console.error("Error sending message to API:", error);
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            text: "I apologize, but I encountered an issue processing your request. Please try again.",
            isUser: false,
            timestamp: new Date(),
            language: "English",
            languageCode: "en",
          },
        ]);
      });
  };

  const sendSpeechMessage = (transcript: string) => {
    if (!transcript.trim()) return;

    // Detect language from transcript
    const detectedLang = detectLanguageFromText(transcript.trim());
    const sttLanguage = getLanguageCodeForSTT(detectedLang);

    // Update current language immediately
    setCurrentLanguage(sttLanguage);

    // Add user message to chat
    const userMessage: Message = {
      id: Date.now().toString(),
      text: transcript.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);

    // Send message to API with detected language
    simulateTyping();

    sendMessageToAPI(transcript.trim(), detectedLang)
      .then((apiResponse) => {
        setIsTyping(false);

        let botMessageText = "No maintenance instructions found.";
        let detectedLanguage = "English";
        let detectedLanguageCode = "en";

        if (
          apiResponse?.results &&
          Array.isArray(apiResponse.results) &&
          apiResponse.results.length > 0
        ) {
          const firstResult = apiResponse.results[0];
          botMessageText = `**${firstResult.title}**\n\n${
            firstResult.description
          }\n\n**Steps:**\n${firstResult.steps
            .map((step: string, index: number) => `${index + 1}. ${step}`)
            .join("\n")}`;
        }

        if (apiResponse?.language) {
          detectedLanguage = apiResponse.language;
        }
        if (apiResponse?.detected_language_code) {
          detectedLanguageCode = apiResponse.detected_language_code;
          // Update current language for speech recognition
          const sttLanguage = getLanguageCodeForSTT(detectedLanguageCode);
          setCurrentLanguage(sttLanguage);
        }

        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: botMessageText,
          isUser: false,
          timestamp: new Date(),
          language: detectedLanguage,
          languageCode: detectedLanguageCode,
        };

        setMessages((prev) => [...prev, botResponse]);
      })
      .catch((error) => {
        // console.error("Error sending speech message to API:", error);
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            text: "I apologize, but I encountered an issue processing your voice message. Please try again.",
            isUser: false,
            timestamp: new Date(),
            language: "English",
            languageCode: "en",
          },
        ]);
      });
  };

  const handleInventoryAccess = () => {
    const scannedDataString = Array.isArray(scannedData) ? scannedData[0] : scannedData;
    const machineId = scannedDataString?.split("Machine ID: ")[1]?.split(",")[0] || "Unknown";
    const taskId = scannedDataString?.split("Task ID: ")[1] || "maintenance-chat";
    router.push({
      pathname: "/inventory-management",
      params: {
        machineId: machineId,
        taskId: taskId,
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
      problemId: Date.now(),
      problemTitle: "Maintenance Work",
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
            setFixSteps([]);
            setShowSummaryInput(false);
            setSummaryText("");

            const confirmationMessage: Message = {
              id: `confirm-${Date.now()}`,
              text: `Perfect! I've saved your work summary. The maintenance record has been logged. Is there anything else I can help you with?`,
              isUser: false,
              timestamp: new Date(),
              language: "English",
              languageCode: "en",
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
        {!message.isUser && message.language && (
          <Text style={styles.languageIndicator}>({message.language})</Text>
        )}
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

        {!message.isUser && (
          <View style={styles.messageActions}>
            <TouchableOpacity
              style={[
                styles.speakButton,
                isSpeaking[message.id] && styles.speakButtonActive,
              ]}
              onPress={() =>
                speakMessage(
                  message.id,
                  message.text,
                  message.languageCode || "en"
                )
              }
              activeOpacity={0.7}
            >
              {isSpeaking[message.id] ? (
                <Pause size={14} color="#FFFFFF" strokeWidth={2} />
              ) : (
                <Volume2 size={14} color="#059669" strokeWidth={2} />
              )}
              <Text
                style={[
                  styles.speakButtonText,
                  isSpeaking[message.id] && styles.speakButtonTextActive,
                ]}
              >
                {isSpeaking[message.id] ? "Stop" : "Read"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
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
        <TouchableOpacity
          style={styles.stopSpeechButton}
          onPress={stopAllSpeech}
          activeOpacity={0.7}
        >
          <VolumeX size={20} color="#EF4444" strokeWidth={2} />
        </TouchableOpacity>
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

        {/* Language Selector */}
        <TouchableOpacity
          style={styles.languageIndicatorContainer}
          onPress={() => setShowLanguageSelector(!showLanguageSelector)}
          activeOpacity={0.7}
        >
          <Globe size={14} color="#3B82F6" strokeWidth={2} />
          <Text style={styles.currentLanguageText}>
            {getLanguageName(currentLanguage)}
          </Text>
          <ChevronDown size={14} color="#3B82F6" strokeWidth={2} />
        </TouchableOpacity>

        {/* Language Selector Modal */}
        {showLanguageSelector && (
          <View style={styles.languageSelectorModal}>
            <View style={styles.languageSelectorHeader}>
              <Text style={styles.languageSelectorTitle}>Select Voice Language</Text>
              <TouchableOpacity
                onPress={() => setShowLanguageSelector(false)}
                style={styles.closeButton}
              >
                <X size={16} color="#64748B" strokeWidth={2} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.languageList} showsVerticalScrollIndicator={false}>
              {getSupportedLanguages().map((lang) => (
                <TouchableOpacity
                  key={lang}
                  style={[
                    styles.languageOption,
                    currentLanguage === lang && styles.languageOptionSelected,
                  ]}
                  onPress={() => {
                    setCurrentLanguage(lang);
                    setShowLanguageSelector(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.languageOptionText,
                      currentLanguage === lang && styles.languageOptionTextSelected,
                    ]}
                  >
                    {getLanguageName(lang)}
                  </Text>
                </TouchableOpacity>
              ))}
              <ToastMessage
        type={toast.type}
        message={toast.message}
        visible={toast.visible}
        onHide={hideToast}
      />
            </ScrollView>
          </View>
        )}

        {/* Recording Indicator */}
        {isRecording && (
          <View style={styles.recordingIndicator}>
            <Animated.View
              style={[
                styles.recordingPulse,
                { opacity: recordingAnimation },
              ]}
            />
            <Mic size={14} color="#EF4444" strokeWidth={2} />
            <Text style={styles.recordingText}>
              {recordedTranscript ? recordedTranscript : "Listening..."}
            </Text>
          </View>
        )}

        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Describe your maintenance issue or speak..."
            placeholderTextColor="#94A3B8"
            multiline
            maxLength={500}
          />

          {/* Microphone Button */}
          <TouchableOpacity
            style={[
              styles.micButton,
              isRecording ? styles.micButtonActive : styles.micButtonInactive,
            ]}
            onPress={toggleSpeechRecognition}
            activeOpacity={0.8}
          >
            {isRecording ? (
              <MicOff size={20} color="#FFFFFF" strokeWidth={2} />
            ) : (
              <Mic size={20} color="#059669" strokeWidth={2} />
            )}
          </TouchableOpacity>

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
    paddingTop: 30,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    paddingTop: 30,
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  stopSpeechButton: {
    padding: 8,
    marginRight: 12,
    paddingTop: 30,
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
  languageIndicator: {
    fontSize: 10,
    fontWeight: "500",
    color: "#059669",
    marginLeft: 8,
    fontStyle: "italic",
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
  messageActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  speakButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#059669",
  },
  speakButtonActive: {
    backgroundColor: "#059669",
  },
  speakButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#059669",
    marginLeft: 4,
  },
  speakButtonTextActive: {
    color: "#FFFFFF",
  },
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
  languageIndicatorContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#EFF6FF",
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#3B82F6",
    gap: 6,
  },
  currentLanguageText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3B82F6",
  },
  languageSelectorModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    maxHeight: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  languageSelectorHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  languageSelectorTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E293B",
  },
  closeButton: {
    padding: 4,
  },
  languageList: {
    maxHeight: 150,
  },
  languageOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  languageOptionSelected: {
    backgroundColor: "#EFF6FF",
  },
  languageOptionText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  languageOptionTextSelected: {
    color: "#3B82F6",
    fontWeight: "700",
  },
  recordingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF2F2",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  recordingPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    marginRight: 8,
  },
  recordingText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#EF4444",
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
  micButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
    borderWidth: 1,
  },
  micButtonInactive: {
    backgroundColor: "#F0FDF4",
    borderColor: "#059669",
  },
  micButtonActive: {
    backgroundColor: "#EF4444",
    borderColor: "#EF4444",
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
