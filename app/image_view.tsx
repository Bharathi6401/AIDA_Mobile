// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Image,
//   ScrollView,
//   StyleSheet,
//   Dimensions,
//   Text,
//   TouchableOpacity,
// } from "react-native";
// import { useLocalSearchParams } from "expo-router";
// import { Video } from "expo-av";
// import apiClient from "@/lib/apiClient";

// const { width } = Dimensions.get("window");

// export default function ImageViewerScreen() {
//   const { files } = useLocalSearchParams();
//   const fileList = JSON.parse(files);

//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [mediaUri, setMediaUri] = useState<string | null>(null);
//   const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);

//   const handleNext = () => {
//     if (currentIndex < fileList.length - 1) {
//       setCurrentIndex((prev) => prev + 1);
//     }
//   };

//   const handlePrevious = () => {
//     if (currentIndex > 0) {
//       setCurrentIndex((prev) => prev - 1);
//     }
//   };

//   const progress = ((currentIndex + 1) / fileList.length) * 100;

//   const getImageFile = async () => {
//     try {
//       const res = await apiClient.post(
//         "/maintenance/fetch-item/imageview",
//         { id: fileList[currentIndex].id },
//         { responseType: "blob" }
//       );

//       const blob = res.data;
//       const contentType = res.headers["content-type"] || "";

//       const reader = new FileReader();
//       reader.onloadend = () => {
//         const base64Uri = reader.result as string;
//         setMediaUri(base64Uri);

//         if (contentType.includes("video")) {
//           setMediaType("video");
//         } else if (contentType.includes("image")) {
//           setMediaType("image");
//         } else {
//           setMediaType(null);
//         }
//       };

//       reader.readAsDataURL(blob);
//     } catch (error) {
//       console.error("Failed to fetch media:", error);
//       setMediaUri(null);
//       setMediaType(null);
//     }
//   };

//   useEffect(() => {
//     getImageFile();
//   }, [currentIndex]);

//   return (
//     <View style={styles.screen}>
//       <ScrollView contentContainerStyle={styles.container}>
//         {mediaType === "image" && mediaUri && (
//           <Image
//             source={{ uri: mediaUri }}
//             style={styles.media}
//             resizeMode="contain"
//           />
//         )}

//         {mediaType === "video" && mediaUri && (
//           <Video
//             source={{ uri: mediaUri }}
//             useNativeControls
//             shouldPlay
//             style={styles.media}
//           />
//         )}

//         {!mediaUri && (
//           <Text style={{ marginVertical: 20, color: "red" }}>
//             Unable to load file
//           </Text>
//         )}

//         <View style={styles.buttonRow}>
//           <TouchableOpacity
//             style={[styles.button, currentIndex === 0 && styles.disabled]}
//             onPress={handlePrevious}
//             disabled={currentIndex === 0}
//           >
//             <Text style={styles.buttonText}>← Previous</Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[
//               styles.button,
//               currentIndex === fileList.length - 1 && styles.disabled,
//             ]}
//             onPress={handleNext}
//             disabled={currentIndex === fileList.length - 1}
//           >
//             <Text style={styles.buttonText}>Next →</Text>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.progressBarContainer}>
//           <View style={[styles.progressBar, { width: `${progress}%` }]} />
//         </View>

//         <Text style={styles.pageCount}>
//           {currentIndex + 1} / {fileList.length}
//         </Text>
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   screen: {
//     flex: 1,
//     backgroundColor: "#f5f6fa",
//   },
//   container: {
//     paddingVertical: 20,
//     alignItems: "center",
//   },
//   media: {
//     width: width - 40,
//     height: 300,
//     marginBottom: 20,
//     borderRadius: 10,
//     backgroundColor: "#eee",
//   },
//   buttonRow: {
//     flexDirection: "row",
//     gap: 16,
//     marginVertical: 10,
//   },
//   button: {
//     backgroundColor: "#4c8bf5",
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 10,
//     elevation: 2,
//   },
//   disabled: {
//     backgroundColor: "#aaa",
//   },
//   buttonText: {
//     color: "white",
//     fontWeight: "600",
//     fontSize: 16,
//   },
//   progressBarContainer: {
//     width: width - 60,
//     height: 10,
//     borderRadius: 5,
//     backgroundColor: "#ddd",
//     marginTop: 16,
//     overflow: "hidden",
//   },
//   progressBar: {
//     height: 10,
//     backgroundColor: "#4caf50",
//     borderRadius: 5,
//   },
//   pageCount: {
//     marginTop: 8,
//     fontSize: 14,
//     fontWeight: "500",
//     color: "#333",
//   },
// });


// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Image,
//   ScrollView,
//   StyleSheet,
//   Dimensions,
//   Text,
//   TouchableOpacity,
//   ActivityIndicator,
// } from "react-native";
// import { useRouter, useLocalSearchParams } from "expo-router";
// import { VideoView, useVideoPlayer } from "expo-video";
// import * as FileSystem from "expo-file-system";
// import apiClient from "@/lib/apiClient";
// import { Ionicons } from "@expo/vector-icons";
// import { scale, verticalScale, moderateScale } from '../src/utils/responsive';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const { width } = Dimensions.get("window");
// const horizontalPadding = 20;
// const containerWidth = width - horizontalPadding * 2;

// export default function ImageViewerScreen() {
//   const { files, keyName, Description } = useLocalSearchParams();
//   const fileList = JSON.parse(files);
//   const router = useRouter();
  
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [mediaUri, setMediaUri] = useState<string | null>(null);
//   const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
//   const [loading, setLoading] = useState(false);

//   // Only create video player when we have a valid video URI
//   const player = useVideoPlayer(
//     mediaType === "video" && mediaUri ? mediaUri : "", 
//     (player) => {
//       if (mediaType === "video" && mediaUri) {
//         player.loop = false;
//         // Don't auto-play, let user control playback
//         // player.play();
//       }
//     }
//   );

//   const handleNext = () => {
//     if (currentIndex < fileList.length - 1) {
//       setCurrentIndex((prev) => prev + 1);
//     }
//   };

//   const handlePrevious = () => {
//     if (currentIndex > 0) {
//       setCurrentIndex((prev) => prev - 1);
//     }
//   };

//   const progress = ((currentIndex + 1) / fileList.length) * 100;

//   const getMediaFile = async () => {
//     setLoading(true);
//     setMediaUri(null);
//     setMediaType(null);

//     try {
//       // Use the unified endpoint that returns blob data
//       const res = await apiClient.post(
//         "/maintenance/fetch-item/imageview",
//         { id: fileList[currentIndex].id },
//         { responseType: "blob" }
//       );

//       const blob = res.data;
//       const contentType = res.headers["content-type"] || "";

//       console.log("Content-Type:", contentType);
//       console.log("Blob size:", blob.size);

//       if (contentType.includes("video")) {
//         // Handle video files
//         await handleVideoFile(blob, contentType);
//       } else if (contentType.includes("image")) {
//         // Handle image files
//         await handleImageFile(blob);
//       } else if (contentType.includes("json")) {
//         // If we get JSON, try the alternative approach
//         await handleJsonResponse();
//       } else {
//         // Try to detect based on file signature
//         const arrayBuffer = await blob.arrayBuffer();
//         const uint8Array = new Uint8Array(arrayBuffer);
        
//         // Check for video file signatures
//         if (isVideoFile(uint8Array)) {
//           await handleVideoFile(blob, "video/mp4");
//         } else {
//           await handleImageFile(blob);
//         }
//       }
//     } catch (error) {
//       console.error("Failed to fetch media:", error);
//       // Fallback to JSON approach
//       await handleJsonResponse();
//     }
//   };

//   const handleJsonResponse = async () => {
//     try {
//       const res = await apiClient.post(
//         "/maintenance/fetch-item/imageview",
//         { id: fileList[currentIndex].id }
//       );

//       console.log("JSON Response headers:", res.headers);
//       const { content } = res.data;
      
//       if (!content) {
//         console.error("No content field in response");
//         setMediaUri(null);
//         setMediaType(null);
//         setLoading(false);
//         return;
//       }

//       // Convert the binary string to a proper base64 string
//       const binaryString = content;
//       const bytes = new Uint8Array(binaryString.length);
//       for (let i = 0; i < binaryString.length; i++) {
//         bytes[i] = binaryString.charCodeAt(i);
//       }

//       // Check if it's a video file based on file signature
//       if (isVideoFile(bytes)) {
//         await saveVideoFromBytes(bytes);
//       } else {
//         // Try as image
//         const base64String = btoa(binaryString);
//         const base64Uri = `data:image/jpeg;base64,${base64String}`;
//         setMediaUri(base64Uri);
//         setMediaType("image");
//       }
//     } catch (error) {
//       console.error("JSON fallback failed:", error);
//       setMediaUri(null);
//       setMediaType(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleVideoFile = async (blob: Blob, contentType: string) => {
//     try {
//       // In React Native, we need to use FileReader to read the blob
//       const reader = new FileReader();
//       reader.onloadend = async () => {
//         const arrayBuffer = reader.result as ArrayBuffer;
//         const uint8Array = new Uint8Array(arrayBuffer);
//         await saveVideoFromBytes(uint8Array);
//       };
//       reader.readAsArrayBuffer(blob);
//     } catch (error) {
//       console.error("Error handling video file:", error);
//       setMediaUri(null);
//       setMediaType(null);
//       setLoading(false);
//     }
//   };

//   const handleImageFile = async (blob: Blob) => {
//     try {
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         const base64Uri = reader.result as string;
//         setMediaUri(base64Uri);
//         setMediaType("image");
//         setLoading(false);
//       };
//       reader.readAsDataURL(blob);
//     } catch (error) {
//       console.error("Error handling image file:", error);
//       setMediaUri(null);
//       setMediaType(null);
//       setLoading(false);
//     }
//   };

//   const saveVideoFromBytes = async (bytes: Uint8Array) => {
//     try {
//       const fileName = `video_${Date.now()}.mp4`;
//       const fileUri = `${FileSystem.documentDirectory}${fileName}`;

//       // Convert bytes to base64
//       let binary = '';
//       for (let i = 0; i < bytes.length; i++) {
//         binary += String.fromCharCode(bytes[i]);
//       }
//       const base64String = btoa(binary);

//       // Write file to filesystem
//       await FileSystem.writeAsStringAsync(fileUri, base64String, {
//         encoding: FileSystem.EncodingType.Base64,
//       });

//       console.log("Video saved to:", fileUri);
//       setMediaUri(fileUri);
//       setMediaType("video");
//     } catch (error) {
//       console.error("Error saving video file:", error);
//       setMediaUri(null);
//       setMediaType(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isVideoFile = (bytes: Uint8Array): boolean => {
//     // Check for common video file signatures
//     const signatures = [
//       [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], // MP4
//       [0x00, 0x00, 0x00, 0x1C, 0x66, 0x74, 0x79, 0x70], // MP4
//       [0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70], // MP4
//       [0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70], // MP4
//     ];

//     for (const signature of signatures) {
//       if (bytes.length >= signature.length) {
//         let match = true;
//         for (let i = 0; i < signature.length; i++) {
//           if (bytes[i] !== signature[i]) {
//             match = false;
//             break;
//           }
//         }
//         if (match) return true;
//       }
//     }

//     // Also check for 'ftyp' string which is common in MP4 files
//     if (bytes.length >= 8) {
//       const ftypString = String.fromCharCode(...bytes.slice(4, 8));
//       return ftypString === 'ftyp';
//     }
    
//     return false;
//   };

//   // Cleanup function to remove temporary video files
//   const cleanupVideoFile = async (uri: string) => {
//     if (uri && uri.startsWith(FileSystem.documentDirectory)) {
//       try {
//         const fileInfo = await FileSystem.getInfoAsync(uri);
//         if (fileInfo.exists) {
//           await FileSystem.deleteAsync(uri);
//         }
//       } catch (error) {
//         console.error("Error cleaning up video file:", error);
//       }
//     }
//   };

//   useEffect(() => {
//     // Cleanup previous video file if it exists
//     if (mediaType === "video" && mediaUri) {
//       cleanupVideoFile(mediaUri);
//     }
    
//     getMediaFile();
//   }, [currentIndex]);

//   // Update video player when mediaUri changes
//   useEffect(() => {
//     if (mediaType === "video" && mediaUri && player) {
//       // Replace the video source
//       player.replace(mediaUri);
//     }
//   }, [mediaUri, mediaType, player]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       if (mediaType === "video" && mediaUri) {
//         cleanupVideoFile(mediaUri);
//       }
//     };
//   }, []);

//   return (
//     <View style={styles.screen}>
//       <ScrollView contentContainerStyle={styles.container}>
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={24} color="#000" />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle} numberOfLines={1}>
//             {keyName}
//           </Text>
//         </View>

//         {loading && (
//           <View style={styles.loadingContainer}>
//             <ActivityIndicator size="large" color="#4c8bf5" />
//             <Text style={styles.loadingText}>Loading media...</Text>
//           </View>
//         )}

//         {!loading && mediaType === "image" && mediaUri && (
//           <Image
//             source={{ uri: mediaUri }}
//             style={styles.media}
//             resizeMode="contain"
//           />
//         )}

//         {!loading && mediaType === "video" && mediaUri && (
//           <View style={styles.videoContainer}>
//             <VideoView
//               style={styles.media}
//               player={player}
//               allowsFullscreen
//               allowsPictureInPicture
//               contentFit="contain"
//             />
//             <View style={styles.videoControls}>
//               <TouchableOpacity
//                 style={styles.playButton}
//                 onPress={() => {
//                   if (player.playing) {
//                     player.pause();
//                   } else {
//                     player.play();
//                   }
//                 }}
//               >
//                 <Ionicons 
//                   name={player.playing ? "pause" : "play"} 
//                   size={24} 
//                   color="#fff" 
//                 />
//               </TouchableOpacity>
//             </View>
//           </View>
//         )}

//         {!loading && !mediaUri && (
//           <View style={styles.errorContainer}>
//             <Text style={styles.errorText}>Unable to load file</Text>
//             <Text style={styles.errorSubText}>
//               File type may not be supported
//             </Text>
//           </View>
//         )}

//         <View style={styles.buttonRow}>
//           <TouchableOpacity
//             style={[styles.button, currentIndex === 0 && styles.disabled]}
//             onPress={handlePrevious}
//             disabled={currentIndex === 0 || loading}
//           >
//             <Text style={styles.buttonText}>← Previous</Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[
//               styles.button,
//               currentIndex === fileList.length - 1 && styles.disabled,
//             ]}
//             onPress={handleNext}
//             disabled={currentIndex === fileList.length - 1 || loading}
//           >
//             <Text style={styles.buttonText}>Next →</Text>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.progressBarContainer}>
//           <View style={[styles.progressBar, { width: `${progress}%` }]} />
//         </View>

//         <Text style={styles.pageCount}>
//           {currentIndex + 1} / {fileList.length}
//         </Text>
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   screen: {
//     flex: 1,
//     backgroundColor: "#f5f6fa",
//   },
//   container: {
//     alignItems: "center",
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "flex-start",
//     paddingTop: verticalScale(50),
//     paddingBottom: verticalScale(20),
//     paddingHorizontal: horizontalPadding,
//     backgroundColor: "#fff",
//     elevation: 2,
//     borderBottomWidth: 1,
//     borderBottomColor: "#ddd",
//     width: "100%",
//   },
//   backButton: {
//     marginRight: scale(8),
//     padding: scale(4),
//   },
//   headerTitle: {
//     fontSize: moderateScale(18),
//     fontWeight: "bold",
//     color: "#000",
//     flex: 1,
//   },
//   media: {
//     width: containerWidth,
//     height: verticalScale(300),
//     marginTop: verticalScale(30),
//     marginBottom: verticalScale(20),
//     borderRadius: moderateScale(10),
//     backgroundColor: "#eee",
//   },
//   videoContainer: {
//     position: "relative",
//     width: containerWidth,
//     height: verticalScale(300),
//     marginTop: verticalScale(30),
//     marginBottom: verticalScale(20),
//     borderRadius: moderateScale(10),
//     overflow: "hidden",
//     backgroundColor: "#000",
//   },
//   videoControls: {
//     position: "absolute",
//     bottom: scale(10),
//     right: scale(10),
//     backgroundColor: "rgba(0,0,0,0.6)",
//     borderRadius: moderateScale(20),
//     padding: scale(8),
//   },
//   playButton: {
//     padding: scale(4),
//   },
//   loadingContainer: {
//     width: containerWidth,
//     height: verticalScale(300),
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#f0f0f0",
//     borderRadius: moderateScale(10),
//     marginTop: verticalScale(30),
//     marginBottom: verticalScale(20),
//   },
//   loadingText: {
//     marginTop: verticalScale(10),
//     fontSize: moderateScale(16),
//     color: "#666",
//   },
//   errorContainer: {
//     width: containerWidth,
//     height: verticalScale(300),
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#f8f8f8",
//     borderRadius: moderateScale(10),
//     marginTop: verticalScale(30),
//     marginBottom: verticalScale(20),
//     borderWidth: 1,
//     borderColor: "#ddd",
//   },
//   errorText: {
//     fontSize: moderateScale(16),
//     color: "#e74c3c",
//     fontWeight: "600",
//   },
//   errorSubText: {
//     fontSize: moderateScale(14),
//     color: "#666",
//     marginTop: verticalScale(5),
//   },
//   buttonRow: {
//     flexDirection: "row",
//     marginVertical: verticalScale(10),
//     gap: scale(16),
//   },
//   button: {
//     backgroundColor: "#4c8bf5",
//     paddingVertical: verticalScale(10),
//     paddingHorizontal: scale(20),
//     borderRadius: moderateScale(10),
//     elevation: 2,
//   },
//   disabled: {
//     backgroundColor: "#aaa",
//   },
//   buttonText: {
//     color: "white",
//     fontWeight: "600",
//     fontSize: moderateScale(16),
//   },
//   progressBarContainer: {
//     width: containerWidth - scale(20),
//     height: verticalScale(10),
//     borderRadius: moderateScale(5),
//     backgroundColor: "#ddd",
//     marginTop: verticalScale(16),
//     overflow: "hidden",
//     alignSelf: "center",
//   },
//   progressBar: {
//     height: verticalScale(10),
//     backgroundColor: "#4caf50",
//     borderRadius: moderateScale(5),
//   },
//   pageCount: {
//     marginTop: verticalScale(8),
//     fontSize: moderateScale(14),
//     fontWeight: "500",
//     color: "#333",
//     textAlign: "center",
//   },
// });
import React, { useEffect, useState } from "react";
import {
  View,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import * as FileSystem from "expo-file-system";
import apiClient from "@/lib/apiClient";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from '../src/utils/responsive';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get("window");
const horizontalPadding = 20;
const containerWidth = width - horizontalPadding * 2;

export default function ImageViewerScreen() {
  const { files, keyName, Description,stepNumber  } = useLocalSearchParams();
  const fileList = JSON.parse(files);
  const router = useRouter();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mediaUri, setMediaUri] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
  const [loading, setLoading] = useState(false);

  const STORAGE_KEY = "seen_keys";

  // Only create video player when we have a valid video URI
  const player = useVideoPlayer(
    mediaType === "video" && mediaUri ? mediaUri : "", 
    (player) => {
      if (mediaType === "video" && mediaUri) {
        player.loop = false;
        // Don't auto-play, let user control playback
        // player.play();
      }
    }
  );

  const handleNext = () => {
    if (currentIndex < fileList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // const handleComplete = () => {
  //   alert("✅ Completed viewing all files!");
  //   router.back(); // or any action you want after completion
  // };


//   const handleComplete = async () => {
//   try {
//     // Load current status map
//     const saved = await AsyncStorage.getItem(STORAGE_KEY);
//     const map: Record<string, 'viewed' | 'completed'> = saved ? JSON.parse(saved) : {};

//     // Mark this key as completed (overwrites 'viewed' if present)
//     if (keyName && typeof keyName === 'string') {
//       map[keyName] = 'completed';
//       await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
//     }
//   } catch (e) {
//     console.error("Failed to save completed status", e);
//   }

//   alert("✅ Completed viewing all files!");
//   router.back();
// };


  const handleComplete = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const map: Record<string, "viewed" | "completed"> = saved ? JSON.parse(saved) : {};

      if (keyName && typeof keyName === "string") {
        map[keyName] = "completed";
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
      }

      // ✅ Use the passed stepNumber in alert
      alert(`✅ Step ${stepNumber}: ${keyName} Completed`);
    } catch (e) {
      console.error("Failed to save completed status", e);
    }

    router.back();
  };




  const progress = ((currentIndex + 1) / fileList.length) * 100;

  const getMediaFile = async () => {
    setLoading(true);
    setMediaUri(null);
    setMediaType(null);

    try {
      // Use the unified endpoint that returns blob data
      const res = await apiClient.post(
        "/maintenance/fetch-item/imageview",
        { id: fileList[currentIndex].id },
        { responseType: "blob" }
      );

      const blob = res.data;
      const contentType = res.headers["content-type"] || "";

      console.log("Content-Type:", contentType);
      console.log("Blob size:", blob.size);

      if (contentType.includes("video")) {
        // Handle video files
        await handleVideoFile(blob, contentType);
      } else if (contentType.includes("image")) {
        // Handle image files
        await handleImageFile(blob);
      } else if (contentType.includes("json")) {
        // If we get JSON, try the alternative approach
        await handleJsonResponse();
      } else {
        // Try to detect based on file signature
        const arrayBuffer = await blob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        
        // Check for video file signatures
        if (isVideoFile(uint8Array)) {
          await handleVideoFile(blob, "video/mp4");
        } else {
          await handleImageFile(blob);
        }
      }
    } catch (error) {
      console.error("Failed to fetch media:", error);
      // Fallback to JSON approach
      await handleJsonResponse();
    }
  };

  const handleJsonResponse = async () => {
    try {
      const res = await apiClient.post(
        "/maintenance/fetch-item/imageview",
        { id: fileList[currentIndex].id }
      );

      console.log("JSON Response headers:", res.headers);
      const { content } = res.data;
      
      if (!content) {
        console.error("No content field in response");
        setMediaUri(null);
        setMediaType(null);
        setLoading(false);
        return;
      }

      // Convert the binary string to a proper base64 string
      const binaryString = content;
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Check if it's a video file based on file signature
      if (isVideoFile(bytes)) {
        await saveVideoFromBytes(bytes);
      } else {
        // Try as image
        const base64String = btoa(binaryString);
        const base64Uri = `data:image/jpeg;base64,${base64String}`;
        setMediaUri(base64Uri);
        setMediaType("image");
      }
    } catch (error) {
      console.error("JSON fallback failed:", error);
      setMediaUri(null);
      setMediaType(null);
    } finally {
      setLoading(false);
    }
  };

  const handleVideoFile = async (blob: Blob, contentType: string) => {
    try {
      // In React Native, we need to use FileReader to read the blob
      const reader = new FileReader();
      reader.onloadend = async () => {
        const arrayBuffer = reader.result as ArrayBuffer;
        const uint8Array = new Uint8Array(arrayBuffer);
        await saveVideoFromBytes(uint8Array);
      };
      reader.readAsArrayBuffer(blob);
    } catch (error) {
      console.error("Error handling video file:", error);
      setMediaUri(null);
      setMediaType(null);
      setLoading(false);
    }
  };

  const handleImageFile = async (blob: Blob) => {
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Uri = reader.result as string;
        setMediaUri(base64Uri);
        setMediaType("image");
        setLoading(false);
      };
      reader.readAsDataURL(blob);
    } catch (error) {
      console.error("Error handling image file:", error);
      setMediaUri(null);
      setMediaType(null);
      setLoading(false);
    }
  };

  const saveVideoFromBytes = async (bytes: Uint8Array) => {
    try {
      const fileName = `video_${Date.now()}.mp4`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      // Convert bytes to base64
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64String = btoa(binary);

      // Write file to filesystem
      await FileSystem.writeAsStringAsync(fileUri, base64String, {
        encoding: FileSystem.EncodingType.Base64,
      });

      console.log("Video saved to:", fileUri);
      setMediaUri(fileUri);
      setMediaType("video");
    } catch (error) {
      console.error("Error saving video file:", error);
      setMediaUri(null);
      setMediaType(null);
    } finally {
      setLoading(false);
    }
  };

  const isVideoFile = (bytes: Uint8Array): boolean => {
    // Check for common video file signatures
    const signatures = [
      [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], // MP4
      [0x00, 0x00, 0x00, 0x1C, 0x66, 0x74, 0x79, 0x70], // MP4
      [0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70], // MP4
      [0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70], // MP4
    ];

    for (const signature of signatures) {
      if (bytes.length >= signature.length) {
        let match = true;
        for (let i = 0; i < signature.length; i++) {
          if (bytes[i] !== signature[i]) {
            match = false;
            break;
          }
        }
        if (match) return true;
      }
    }

    // Also check for 'ftyp' string which is common in MP4 files
    if (bytes.length >= 8) {
      const ftypString = String.fromCharCode(...bytes.slice(4, 8));
      return ftypString === 'ftyp';
    }
    
    return false;
  };

  // Cleanup function to remove temporary video files
  const cleanupVideoFile = async (uri: string) => {
    if (uri && uri.startsWith(FileSystem.documentDirectory)) {
      try {
        const fileInfo = await FileSystem.getInfoAsync(uri);
        if (fileInfo.exists) {
          await FileSystem.deleteAsync(uri);
        }
      } catch (error) {
        console.error("Error cleaning up video file:", error);
      }
    }
  };

  useEffect(() => {
    // Cleanup previous video file if it exists
    if (mediaType === "video" && mediaUri) {
      cleanupVideoFile(mediaUri);
    }
    
    getMediaFile();
  }, [currentIndex]);

  // Update video player when mediaUri changes
  useEffect(() => {
    if (mediaType === "video" && mediaUri && player) {
      // Replace the video source
      player.replace(mediaUri);
    }
  }, [mediaUri, mediaType, player]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mediaType === "video" && mediaUri) {
        cleanupVideoFile(mediaUri);
      }
    };
  }, []);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {keyName}
          </Text>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4c8bf5" />
            <Text style={styles.loadingText}>Loading media...</Text>
          </View>
        )}

        {!loading && mediaType === "image" && mediaUri && (
          <Image
            source={{ uri: mediaUri }}
            style={styles.media}
            resizeMode="contain"
          />
        )}

        {!loading && mediaType === "video" && mediaUri && (
          <View style={styles.videoContainer}>
            <VideoView
              style={styles.media}
              player={player}
              allowsFullscreen
              allowsPictureInPicture
              contentFit="contain"
            />
            <View style={styles.videoControls}>
              <TouchableOpacity
                style={styles.playButton}
                onPress={() => {
                  if (player.playing) {
                    player.pause();
                  } else {
                    player.play();
                  }
                }}
              >
                <Ionicons 
                  name={player.playing ? "pause" : "play"} 
                  size={24} 
                  color="#fff" 
                />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {!loading && !mediaUri && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Unable to load file</Text>
            <Text style={styles.errorSubText}>
              File type may not be supported
            </Text>
          </View>
        )}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, currentIndex === 0 && styles.disabled]}
            onPress={handlePrevious}
            disabled={currentIndex === 0 || loading}
          >
            <Text style={styles.buttonText}>← Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              currentIndex === fileList.length - 1 && styles.disabled,
            ]}
            onPress={handleNext}
            disabled={currentIndex === fileList.length - 1 || loading}
          >
            <Text style={styles.buttonText}>Next →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>

        <Text style={styles.pageCount}>
          {currentIndex + 1} / {fileList.length}
        </Text>

        {/* 🔽 Show Complete button when last file is reached */}
        {currentIndex === fileList.length - 1 && (
          <TouchableOpacity style={styles.completeButton} onPress={handleComplete}>
            <Text style={styles.completeButtonText}>Done</Text>
          </TouchableOpacity>
        )}


      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f5f6fa",
  },
  container: {
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: verticalScale(50),
    paddingBottom: verticalScale(20),
    paddingHorizontal: horizontalPadding,
    backgroundColor: "#fff",
    elevation: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    width: "100%",
  },
  backButton: {
    marginRight: scale(8),
    padding: scale(4),
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "bold",
    color: "#000",
    flex: 1,
  },
  media: {
    width: containerWidth,
    height: verticalScale(300),
    marginTop: verticalScale(30),
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(10),
    backgroundColor: "#eee",
  },
  videoContainer: {
    position: "relative",
    width: containerWidth,
    height: verticalScale(300),
    marginTop: verticalScale(30),
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(10),
    overflow: "hidden",
    backgroundColor: "#000",
  },
  videoControls: {
    position: "absolute",
    bottom: scale(10),
    right: scale(10),
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: moderateScale(20),
    padding: scale(8),
  },
  playButton: {
    padding: scale(4),
  },
  loadingContainer: {
    width: containerWidth,
    height: verticalScale(300),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: moderateScale(10),
    marginTop: verticalScale(30),
    marginBottom: verticalScale(20),
  },
  loadingText: {
    marginTop: verticalScale(10),
    fontSize: moderateScale(16),
    color: "#666",
  },
  errorContainer: {
    width: containerWidth,
    height: verticalScale(300),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: moderateScale(10),
    marginTop: verticalScale(30),
    marginBottom: verticalScale(20),
    borderWidth: 1,
    borderColor: "#ddd",
  },
  errorText: {
    fontSize: moderateScale(16),
    color: "#e74c3c",
    fontWeight: "600",
  },
  errorSubText: {
    fontSize: moderateScale(14),
    color: "#666",
    marginTop: verticalScale(5),
  },
  buttonRow: {
    flexDirection: "row",
    marginVertical: verticalScale(10),
    gap: scale(16),
  },
  button: {
    backgroundColor: "#4c8bf5",
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(20),
    borderRadius: moderateScale(10),
    elevation: 2,
  },

  // completeButton: {
  //   backgroundColor: "#15d015ff",
  //   paddingVertical: verticalScale(10),
  //   paddingHorizontal: scale(20),
  //   borderRadius: moderateScale(10),
  //   elevation: 2,
  // },

  completeButton: {
  marginTop: 12,
  alignSelf: 'center',
  backgroundColor: '#16a34a',
  paddingVertical: 12,
  paddingHorizontal: 24,
  borderRadius: 10,
  elevation: 2,
},
completeButtonText: {
  color: '#fff',
  fontWeight: '700',
  fontSize: 16,
},


  disabled: {
    backgroundColor: "#aaa",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: moderateScale(16),
  },
  // completeButtonText:{
  //   color: "white",
  //   fontWeight: "600",
  //   fontSize: moderateScale(16),
  // },

  progressBarContainer: {
    width: containerWidth - scale(20),
    height: verticalScale(10),
    borderRadius: moderateScale(5),
    backgroundColor: "#ddd",
    marginTop: verticalScale(16),
    overflow: "hidden",
    alignSelf: "center",
  },
  progressBar: {
    height: verticalScale(10),
    backgroundColor: "#4caf50",
    borderRadius: moderateScale(5),
  },
  pageCount: {
    marginTop: verticalScale(8),
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#333",
    textAlign: "center",
  },
});