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
import { CameraView, Camera } from 'expo-camera';
import {
  X,
  Zap,
  Send,
  Bot,
  User,
  Wrench,
  Cog,
  MessageCircle,
  ArrowLeft,
  Scan
} from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';
import { useRouter } from 'expo-router';
import apiClient from '@/lib/apiClient';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export default function GuidedMaintenance() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);
  const typingAnimation = useRef(new Animated.Value(0)).current;
  const router = useRouter();

  const [machineData, setMachineData] = useState<any>(null);

  useFocusEffect(
    React.useCallback(() => {
      setScanned(false);
    }, [])
  );

  useEffect(() => {
    const getCameraPermissions = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    };

    getCameraPermissions();
  }, []);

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
    if (machineData && showChat) {
      const initialMessage: Message = {
        id: '1',
        text: `Hello! I've received your scanned data for machine ${machineData?.name || machineData?.id}. How can I help you with this maintenance information?`,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages([initialMessage]);
    }
  }, [machineData, showChat]);

  // const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {

  //   console.log(data,'data-------');
    
  //   setScanned(true);

  //   try {

  //     console.log(data,'data-------111');



  //     if (!data || typeof data !== 'string' || !data.trim()) {
  //       throw new Error("Empty or invalid QR code data");
  //     }

  //     let parsedData;
  //     let machineId;

  //     console.log('lllllllllll');
      
  //     try {
  //       parsedData = JSON.parse(data);

  //       console.log("First parse:", parsedData);

  //       if (typeof parsedData === "string") {
  //         parsedData = JSON.parse(parsedData);
  //         console.log("Second parse:", parsedData);
  //       }
        
  //       if (typeof parsedData !== 'object' || parsedData === null) {
  //         throw new Error("Invalid JSON structure");
  //       }

  //       console.log('kjhgfdsa');
        
  //       if (!parsedData.id && !parsedData.machineId) {
  //         throw new Error("No machine ID found in scanned data");
  //       }

  //       console.log('ggggggggggggggg');
        

  //       machineId = parsedData.id || parsedData.machineId;


  //       console.log(machineId,'machineId---------');
        
  //     } catch (parseError) {
  //       if (data.trim().length < 3) {
  //         throw new Error("Machine ID too short");
  //       }
  //       machineId = data.trim();
  //       parsedData = { id: machineId };
  //     }

  //     if (!/^[a-zA-Z0-9\-_]+$/.test(machineId)) {
  //       throw new Error("Invalid machine ID format");
  //     }
  //     setMachineData(parsedData);
  //     setShowScanner(false);

  //     console.log('ppppppppppp');
      

  //     router.push({
  //       pathname: "/machine_tasks",
  //       params: {
  //         scannedData: data,
  //         machineId: machineId,
  //         machineData: JSON.stringify(parsedData)
  //       }
  //     });

  //     console.log('llllllllllll');
      

  //   } catch (error) {
  //     Alert.alert(
  //       "Invalid QR Code",
  //       "The scanned QR code is not valid, Please scan valid QR",
  //       [
  //         {
  //           text: 'OK',
  //           onPress: () => {
  //             setScanned(false);
  //           }
  //         }
  //       ]
  //     );
  //   }
  // };




const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
  console.log("Scanned:", data);
  setScanned(true);

  try {
    let machineId: string | null = null;
    let parsedData: any = {};

    if (data.startsWith("http")) {
      // Parse as URL
      const urlObj = new URL(data);
      machineId = urlObj.searchParams.get("machine_id");

      if (!machineId) throw new Error("No machine_id in QR");

      // ✅ Replace localhost with LAN IP
      const backendUrl = `http://192.168.1.113:8000/api/maintenance/fetch-item/get_machine_by_id?machine_id=${machineId}`;
      console.log("Fetching:", backendUrl);

      const res = await fetch(backendUrl);
      parsedData = await res.json();
    } else {
      // Parse JSON or fallback
      try {
        parsedData = JSON.parse(data);
        machineId = parsedData.id || parsedData.machineId;
      } catch {
        machineId = data.trim();
        parsedData = { id: machineId };
      }
    }

    if (!machineId) throw new Error("Machine ID missing");

    setMachineData(parsedData);
    setShowScanner(false);

    router.push({
      pathname: "/machine_tasks",
      params: {
        machineId,
        machineData: JSON.stringify(parsedData),
      },
    });

  } catch (err) {
    console.error("❌ Error in handleBarCodeScanned:", err);
    Alert.alert(
      "Invalid QR Code",
      "The scanned QR code is not valid, Please scan valid QR",
      [{ text: "OK", onPress: () => setScanned(false) }]
    );
  }
};






  const simulateTyping = () => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
    }, 2000);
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
    setInputText('');

    simulateTyping();
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(inputText.trim()),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
    }, 2000);
  };

  const generateBotResponse = (userInput: string): string => {
    const responses = [
      "Based on the maintenance data you scanned, here's what I recommend for this equipment.",
      "I can help you with the maintenance procedure for this component. Let me guide you through it.",
      "Great question! According to the scanned maintenance code, here's the next step you should take.",
      "I understand your maintenance query. Let me provide you with the relevant safety information.",
      "Perfect! I can assist you with this maintenance task. Here's what you need to know.",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const openScanner = () => {
    if (hasPermission) {
      setShowScanner(true);
      setScanned(false);
      setMachineData(null);
    } else {
      Alert.alert(
        'Camera Permission Required',
        'Please enable camera permissions to scan maintenance codes.',
        [{ text: 'OK' }]
      );
    }
  };

  const closeScanner = () => {
    setShowScanner(false);
    setScanned(false);
    setMachineData(null);
  };

  const backToMain = () => {
    setShowChat(false);
    setMessages([]);
  };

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
          {message.isUser ? 'You' : 'Assistant'}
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
      </View>
    </View>
  );

  const renderTypingIndicator = () => (
    <View style={[styles.messageContainer, styles.botMessage]}>
      <View style={styles.messageHeader}>
        <View style={[styles.avatarContainer, styles.botAvatar]}>
          <Bot size={16} color="#bf1616ff" strokeWidth={2} />
        </View>
        <Text style={styles.senderName}>Assistant</Text>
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

  if (showScanner) {
    if (hasPermission === null) {
      return (
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>Requesting camera permission...</Text>
        </View>
      );
    }

    if (hasPermission === false) {
      return (
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>No access to camera</Text>
          <Text style={styles.permissionSubtext}>Please enable camera permissions in settings</Text>
        </View>
      );
    }

    return (
      <View style={styles.scannerContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          flash={flashOn ? 'on' : 'off'}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        >
          {/* Scanner Header */}
          <View style={styles.scannerHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={closeScanner}
            >
              <X size={24} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>

            <Text style={styles.scannerHeaderTitle}>Scan Maintenance Code</Text>

            <TouchableOpacity
              style={styles.flashButton}
              onPress={() => setFlashOn(!flashOn)}
            >
              <Zap size={24} color={flashOn ? '#FCD34D' : '#FFFFFF'} strokeWidth={2} />
            </TouchableOpacity>
          </View>

          {/* Scanning Frame */}
          <View style={styles.scanningArea}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
          </View>

          {/* Scanner Instructions */}
          <View style={styles.scannerInstructions}>
            <Text style={styles.scannerInstructionText}>
              Position the maintenance code within the frame
            </Text>
            <Text style={styles.scannerInstructionSubtext}>
              The scanner will automatically detect the code
            </Text>
          </View>

          {/* Add this error overlay */}
          {scanned && (
            <View style={styles.errorOverlay}>
              <Text style={styles.errorText}>Invalid QR code. Please try again.</Text>
            </View>
          )}
        </CameraView>
      </View>
    );
  }

  if (showChat) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Chat Header */}
        <View style={styles.chatHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={backToMain}
          >
            <ArrowLeft size={24} color="#1E293B" strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Maintenance Assistant</Text>
            <Text style={styles.headerSubtitle}>AI Support</Text>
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
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type your message..."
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#333" />
        </TouchableOpacity>
        <View style={{ marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Guided Maintenance</Text>
          <Text style={styles.headerSubtitle}>Start by scanning the machine code</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.scanSection}>
          <View style={styles.iconContainer}>
            <Wrench size={80} color="#4F46E5" strokeWidth={1.5} />
            <Cog size={40} color="#4F46E5" strokeWidth={1.5} style={styles.gearIcon} />
          </View>
          <Text style={styles.scanTitle}>Scan Machine</Text>
          <Text style={styles.scanDescription}>
            Scan Machine codes to get details of machine task and  its process status
          </Text>

          <TouchableOpacity style={styles.scanButton} onPress={openScanner}>
            <Scan size={24} color="#fff" />
            <Text style={styles.scanButtonText}>Scan QR Code</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 30,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    padding: 4,
  },
  headerCenter: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#666",
  },
  headerActions: {
    flexDirection: "row",
  },
  headerAction: {
    padding: 8,
    marginLeft: 4,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  scanSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  gearIcon: {
    position: 'absolute',
    right: -10,
    bottom: -10,
  },
  scanTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  scanDescription: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  scanButton: {
    backgroundColor: '#4F46E5',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 20,
  },
  permissionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 8,
  },
  permissionSubtext: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  scannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  flashButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanningArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#4F46E5',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scannerInstructions: {
    paddingHorizontal: 40,
    paddingBottom: 100,
    alignItems: 'center',
  },
  scannerInstructionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  scannerInstructionSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  chatHeader: {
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

  headerInfo: {
    flex: 1,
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
    maxWidth: '80%',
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
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  errorText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});