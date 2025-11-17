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
import * as FileSystem from "expo-file-system/legacy";
import apiClient from "@/lib/apiClient";
import { Ionicons } from "@expo/vector-icons";
import ImageViewing from "react-native-image-viewing";
import ToastMessage from "../src/components/toastmessage";

import { scale, verticalScale, moderateScale } from "../src/utils/responsive";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width, height } = Dimensions.get("window");
const horizontalPadding = 20;
const containerWidth = width - horizontalPadding * 2;

export default function ImageViewerScreen() {
  const { files, FaultName, Description, stepNumber, referenceId } =
    useLocalSearchParams();
  console.log("Received params:", {
    files,
    FaultName,
    Description,
    stepNumber,
    referenceId
  });
  const fileList = JSON.parse(files as any);
    console.log("Parsed fileList:", fileList);

  const router = useRouter();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [mediaUris, setMediaUris] = useState<(string | null)[]>([]);
  const [mediaTypes, setMediaTypes] = useState<("image" | "video" | null)[]>(
    []
  );
  const [loadingStates, setLoadingStates] = useState<boolean[]>([]);
  const [completing, setCompleting] = useState(false);
  const [isViewerVisible, setViewerVisible] = useState(false);
  const [viewerImageIndex, setViewerImageIndex] = useState(0);
  const [toast, setToast] = useState({
    visible: false,
    type: "success" as "success" | "error",
    message: "",
  });

  const scrollViewRef = React.useRef<ScrollView>(null);
  const STORAGE_KEY = "seen_keys";

  const players = fileList.map((_, index) =>
    useVideoPlayer("", (player) => {
      player.loop = false;
    })
  );

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ visible: true, type, message });
  };

  const handleScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(contentOffsetX / width);
    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }
  };

  const handleNext = () => {
    if (currentIndex < fileList.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      scrollViewRef.current?.scrollTo({ x: newIndex * width, animated: true });
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      scrollViewRef.current?.scrollTo({ x: newIndex * width, animated: true });
    }
  };

  const handleComplete = async () => {
    try {
      setCompleting(true);

      if (!referenceId) {
        throw new Error("Reference ID is missing");
      }
      const requestData = {
        id: Number(referenceId),
        is_completed: true,
      };
      const response = await apiClient.post(
        "maintenance/upsert-item/updatekey_status",
        requestData
      );
      if (response.data.success) {
        showToast("success", `Step ${stepNumber}: ${FaultName} Completed`);
        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        throw new Error("API call failed");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        "Unknown error occurred";
      showToast("error", `Failed to mark as completed: ${errorMessage}`);
    } finally {
      setCompleting(false);
    }
  };

  const progress = ((currentIndex + 1) / fileList.length) * 100;

  const getMediaFile = async (index: number) => {
    if (mediaUris[index]) return;

    setLoadingStates((prev) => {
      const newStates = [...prev];
      newStates[index] = true;
      return newStates;
    });

    try {
      const res = await apiClient.post(
        "/maintenance/fetch-item/imageview",
        { id: fileList[index].id },
        { responseType: "blob" }
      );

      const blob = res.data;
      const contentType = res.headers["content-type"] || "";

      if (contentType.includes("video")) {
        await handleVideoFile(blob, contentType, index);
      } else if (contentType.includes("image")) {
        await handleImageFile(blob, index);
      } else if (contentType.includes("json")) {
        await handleJsonResponse(index);
      } else {
        const arrayBuffer = await blob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        if (isVideoFile(uint8Array)) {
          await handleVideoFile(blob, "video/mp4", index);
        } else {
          await handleImageFile(blob, index);
        }
      }
    } catch (error) {
      await handleJsonResponse(index);
    }
  };

  const handleJsonResponse = async (index: number) => {
    try {
      const res = await apiClient.post("/maintenance/fetch-item/imageview", {
        id: fileList[index].id,
      });
      const { content } = res.data;

      if (!content) {
        showToast("error", "No content found in response");
        updateMediaState(index, null, null);
        return;
      }
      const binaryString = content;
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      if (isVideoFile(bytes)) {
        await saveVideoFromBytes(bytes, index);
      } else {
        const base64String = btoa(binaryString);
        const base64Uri = `data:image/jpeg;base64,${base64String}`;
        updateMediaState(index, base64Uri, "image");
      }
    } catch (error) {
      showToast("error", "Failed to load media content");
      updateMediaState(index, null, null);
    }
  };

  const handleVideoFile = async (
    blob: Blob,
    contentType: string,
    index: number
  ) => {
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const arrayBuffer = reader.result as ArrayBuffer;
        const uint8Array = new Uint8Array(arrayBuffer);
        await saveVideoFromBytes(uint8Array, index);
      };
      reader.readAsArrayBuffer(blob);
    } catch (error) {
      showToast("error", "Error processing video file");
      updateMediaState(index, null, null);
    }
  };

  const handleImageFile = async (blob: Blob, index: number) => {
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Uri = reader.result as string;
        updateMediaState(index, base64Uri, "image");
      };
      reader.readAsDataURL(blob);
    } catch (error) {
      showToast("error", "Error processing image file");
      updateMediaState(index, null, null);
    }
  };

  const saveVideoFromBytes = async (bytes: Uint8Array, index: number) => {
    try {
      const fileName = `video_${Date.now()}_${index}.mp4`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      let binary = "";
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64String = btoa(binary);
      await FileSystem.writeAsStringAsync(fileUri, base64String, {
        encoding: "base64",
      });

      updateMediaState(index, fileUri, "video");
    } catch (error) {
      showToast("error", "Error saving video file");
      updateMediaState(index, null, null);
    }
  };

  const updateMediaState = (
    index: number,
    uri: string | null,
    type: "image" | "video" | null
  ) => {
    setMediaUris((prev) => {
      const newUris = [...prev];
      newUris[index] = uri;
      return newUris;
    });

    setMediaTypes((prev) => {
      const newTypes = [...prev];
      newTypes[index] = type;
      return newTypes;
    });

    setLoadingStates((prev) => {
      const newStates = [...prev];
      newStates[index] = false;
      return newStates;
    });
  };

  const isVideoFile = (bytes: Uint8Array): boolean => {
    const signatures = [
      [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70],
      [0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70],
      [0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70],
      [0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70],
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
    if (bytes.length >= 8) {
      const ftypString = String.fromCharCode(...bytes.slice(4, 8));
      return ftypString === "ftyp";
    }

    return false;
  };

  const cleanupVideoFile = async (uri: string) => {
    if (uri && uri.startsWith(FileSystem.documentDirectory as any)) {
      try {
        const fileInfo = await FileSystem.getInfoAsync(uri);
        if (fileInfo.exists) {
          await FileSystem.deleteAsync(uri);
        }
      } catch (error) {
        showToast("error", "Error cleaning up video file");
      }
    }
  };

  const openImageViewer = (index: number) => {
    if (mediaTypes[index] === "image") {
      setViewerImageIndex(index);
      setViewerVisible(true);
    }
  };

  useEffect(() => {
    setMediaUris(Array(fileList.length).fill(null));
    setMediaTypes(Array(fileList.length).fill(null));
    setLoadingStates(Array(fileList.length).fill(false));
  }, [fileList.length]);

  useEffect(() => {
    getMediaFile(currentIndex);

    if (currentIndex < fileList.length - 1) {
      getMediaFile(currentIndex + 1);
    }

    if (currentIndex > 0) {
      getMediaFile(currentIndex - 1);
    }
  }, [currentIndex]);

  useEffect(() => {
    mediaUris.forEach((uri, index) => {
      if (mediaTypes[index] === "video" && uri && players[index]) {
        players[index].replace(uri);
      }
    });
  }, [mediaUris, mediaTypes]);

  useEffect(() => {
    return () => {
      mediaUris.forEach((uri, index) => {
        if (mediaTypes[index] === "video" && uri) {
          cleanupVideoFile(uri);
        }
      });
    };
  }, []);

  const viewerImages = mediaUris
    .map((uri, index) =>
      mediaTypes[index] === "image" && uri ? { uri } : null
    )
    .filter(Boolean);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {FaultName}
        </Text>
      </View>

      <View style={styles.contentContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          style={styles.scrollView}
        >
          {fileList.map((file: any, index: number) => (
            <View key={file.id} style={styles.slide}>
              <View style={styles.mediaContainer}>
                {loadingStates[index] && (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#4c8bf5" />
                    <Text style={styles.loadingText}>Loading media...</Text>
                  </View>
                )}

                {!loadingStates[index] &&
                  mediaTypes[index] === "image" &&
                  mediaUris[index] && (
                    <TouchableOpacity
                      style={styles.imageTouchable}
                      onPress={() => openImageViewer(index)}
                    >
                      <Image
                        source={{ uri: mediaUris[index]! }}
                        style={styles.media}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  )}

                {!loadingStates[index] &&
                  mediaTypes[index] === "video" &&
                  mediaUris[index] && (
                    <View style={styles.videoContainer}>
                      <VideoView
                        style={styles.media}
                        player={players[index]}
                        allowsFullscreen
                        allowsPictureInPicture
                        contentFit="contain"
                      />
                      <TouchableOpacity
                        style={styles.playButton}
                        onPress={() => {
                          if (players[index].playing) {
                            players[index].pause();
                          } else {
                            players[index].play();
                          }
                        }}
                      >
                        <Ionicons
                          name={players[index].playing ? "pause" : "play"}
                          size={32}
                          color="#fff"
                        />
                      </TouchableOpacity>
                    </View>
                  )}

                {!loadingStates[index] && !mediaUris[index] && (
                  <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Unable to load file</Text>
                    <Text style={styles.errorSubText}>
                      File type may not be supported
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </ScrollView>

        {fileList.length > 1 && (
          <>
            <TouchableOpacity
              style={[
                styles.navArrow,
                styles.leftArrow,
                currentIndex === 0 && styles.arrowDisabled,
              ]}
              onPress={handlePrevious}
              disabled={currentIndex === 0}
            >
              <Ionicons
                name="chevron-back"
                size={32}
                color={currentIndex === 0 ? "#ccc" : "#fff"}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.navArrow,
                styles.rightArrow,
                currentIndex === fileList.length - 1 && styles.arrowDisabled,
              ]}
              onPress={handleNext}
              disabled={currentIndex === fileList.length - 1}
            >
              <Ionicons
                name="chevron-forward"
                size={32}
                color={currentIndex === fileList.length - 1 ? "#ccc" : "#fff"}
              />
            </TouchableOpacity>
          </>
        )}

        <ImageViewing
          images={viewerImages}
          imageIndex={viewerImageIndex}
          visible={isViewerVisible}
          onRequestClose={() => setViewerVisible(false)}
          onImageIndexChange={setViewerImageIndex}
        />

        <View style={styles.bottomContainer}>
          <Text style={styles.pageCount}>
            {currentIndex + 1} / {fileList.length}
          </Text>

          {fileList.length > 1 && (
            <View style={styles.dotsContainer}>
              {fileList.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === currentIndex
                      ? styles.activeDot
                      : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>
          )}

          {currentIndex === fileList.length - 1 && (
            <TouchableOpacity
              style={[
                styles.completeButton,
                completing && styles.completeButtonDisabled,
              ]}
              onPress={handleComplete}
              disabled={completing}
            >
              {completing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.completeButtonText}>Done</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ToastMessage
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f5f6fa",
  },
  contentContainer: {
    flex: 1,
    justifyContent: "space-between",
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: width,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: verticalScale(40),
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
  mediaContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: horizontalPadding,
    width: containerWidth,
  },
  imageTouchable: {
    width: containerWidth,
    height: verticalScale(400),
    justifyContent: "center",
    alignItems: "center",
  },
  media: {
    width: "100%",
    height: "100%",
    borderRadius: moderateScale(10),
    backgroundColor: "#eee",
  },
  videoContainer: {
    position: "relative",
    width: containerWidth,
    height: verticalScale(400),
    borderRadius: moderateScale(10),
    overflow: "hidden",
    backgroundColor: "#000",
  },
  playButton: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -16 }, { translateY: -16 }],
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 30,
    padding: scale(8),
  },
  loadingContainer: {
    width: containerWidth,
    height: verticalScale(400),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: moderateScale(10),
  },
  loadingText: {
    marginTop: verticalScale(10),
    fontSize: moderateScale(16),
    color: "#666",
  },
  errorContainer: {
    width: containerWidth,
    height: verticalScale(400),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: moderateScale(10),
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
  navArrow: {
    position: "absolute",
    top: "50%",
    transform: [{ translateY: -25 }],
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 25,
    padding: scale(8),
    zIndex: 10,
  },
  leftArrow: {
    left: 10,
  },
  rightArrow: {
    right: 10,
  },
  arrowDisabled: {
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  bottomContainer: {
    paddingHorizontal: horizontalPadding,
    paddingBottom: verticalScale(30),
    paddingTop: verticalScale(20),
    alignItems: "center",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  pageCount: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#333",
    marginBottom: verticalScale(10),
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(15),
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: "#4c8bf5",
    width: 12,
  },
  inactiveDot: {
    backgroundColor: "#ccc",
  },
  completeButton: {
    backgroundColor: "#16a34a",
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(24),
    borderRadius: moderateScale(10),
    elevation: 2,
    minWidth: 200,
    alignItems: "center",
  },
  completeButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  completeButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: moderateScale(16),
  },
});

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
//   Alert,
// } from "react-native";
// import { useRouter, useLocalSearchParams } from "expo-router";
// import { VideoView, useVideoPlayer } from "expo-video";
// import * as FileSystem from "expo-file-system/legacy";
// import apiClient from "@/lib/apiClient";
// import { Ionicons } from "@expo/vector-icons";
// import ImageViewing from "react-native-image-viewing";

// import { scale, verticalScale, moderateScale } from "../src/utils/responsive";
// import AsyncStorage from "@react-native-async-storage/async-storage";

// const { width, height } = Dimensions.get("window");
// const horizontalPadding = 20;
// const containerWidth = width - horizontalPadding * 2;

// export default function ImageViewerScreen() {
//   const { files, keyName, Description, stepNumber, referenceId } =
//     useLocalSearchParams();
//   const fileList = JSON.parse(files as any);
//   const router = useRouter();

//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [mediaUri, setMediaUri] = useState<string | null>(null);
//   const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [completing, setCompleting] = useState(false);
//   const [isViewerVisible, setViewerVisible] = useState(false);

//   const STORAGE_KEY = "seen_keys";
//   const player = useVideoPlayer(
//     mediaType === "video" && mediaUri ? mediaUri : "",
//     (player) => {
//       if (mediaType === "video" && mediaUri) {
//         player.loop = false;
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

//   const handleComplete = async () => {
//     try {
//       setCompleting(true);

//       if (!referenceId) {
//         throw new Error("Reference ID is missing");
//       }
//       const requestData = {
//         id: Number(referenceId),
//         is_completed: true,
//       };
//       const response = await apiClient.post(
//         "maintenance/upsert-item/updatekey_status",
//         requestData
//       );
//       if (response.data.success) {
//         Alert.alert(
//           "Completed",
//           `Step ${stepNumber}: ${keyName} Completed`,
//           [
//             {
//               text: "OK",
//               onPress: () => {
//                 router.back();
//               },
//             },
//           ]
//         );
//       } else {
//         throw new Error("API call failed");
//       }
//     } catch (error: any) {
//       console.error("Failed to update completion status", error);
//       console.error("Error response data:", error.response?.data);

//       Alert.alert(
//         "Error",
//         `Failed to mark as completed: ${
//           error.response?.data?.error || error.message
//         }`
//       );
//     } finally {
//       setCompleting(false);
//     }
//   };

//   const progress = ((currentIndex + 1) / fileList.length) * 100;

//   const getMediaFile = async () => {
//     setLoading(true);
//     setMediaUri(null);
//     setMediaType(null);

//     try {
//       const res = await apiClient.post(
//         "/maintenance/fetch-item/imageview",
//         { id: fileList[currentIndex].id },
//         { responseType: "blob" }
//       );

//       const blob = res.data;
//       const contentType = res.headers["content-type"] || "";

//       if (contentType.includes("video")) {
//         await handleVideoFile(blob, contentType);
//       } else if (contentType.includes("image")) {
//         await handleImageFile(blob);
//       } else if (contentType.includes("json")) {
//         await handleJsonResponse();
//       } else {
//         const arrayBuffer = await blob.arrayBuffer();
//         const uint8Array = new Uint8Array(arrayBuffer);
//         if (isVideoFile(uint8Array)) {
//           await handleVideoFile(blob, "video/mp4");
//         } else {
//           await handleImageFile(blob);
//         }
//       }
//     } catch (error) {
//       // console.error("Failed to fetch media:", error);
//       await handleJsonResponse();
//     }
//   };

//   const handleJsonResponse = async () => {
//     try {
//       const res = await apiClient.post("/maintenance/fetch-item/imageview", {
//         id: fileList[currentIndex].id,
//       });
//       const { content } = res.data;

//       if (!content) {
//         console.error("No content field in response");
//         setMediaUri(null);
//         setMediaType(null);
//         setLoading(false);
//         return;
//       }
//       const binaryString = content;
//       const bytes = new Uint8Array(binaryString.length);
//       for (let i = 0; i < binaryString.length; i++) {
//         bytes[i] = binaryString.charCodeAt(i);
//       }
//       if (isVideoFile(bytes)) {
//         await saveVideoFromBytes(bytes);
//       } else {
//         const base64String = btoa(binaryString);
//         const base64Uri = `data:image/jpeg;base64,${base64String}`;
//         setMediaUri(base64Uri);
//         setMediaType("image");
//       }
//     } catch (error) {
//       // console.error("JSON fallback failed:", error);
//       setMediaUri(null);
//       setMediaType(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleVideoFile = async (blob: Blob, contentType: string) => {
//     try {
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
//       let binary = "";
//       for (let i = 0; i < bytes.length; i++) {
//         binary += String.fromCharCode(bytes[i]);
//       }
//       const base64String = btoa(binary);
//       await FileSystem.writeAsStringAsync(fileUri, base64String, {
//         encoding: "base64",
//       });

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
//     const signatures = [
//       [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], // MP4
//       [0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70], // MP4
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
//     if (bytes.length >= 8) {
//       const ftypString = String.fromCharCode(...bytes.slice(4, 8));
//       return ftypString === "ftyp";
//     }

//     return false;
//   };

//   const cleanupVideoFile = async (uri: string) => {
//     if (uri && uri.startsWith(FileSystem.documentDirectory as any)) {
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
//     if (mediaType === "video" && mediaUri) {
//       cleanupVideoFile(mediaUri);
//     }

//     getMediaFile();
//   }, [currentIndex]);

//   useEffect(() => {
//     if (mediaType === "video" && mediaUri && player) {
//       player.replace(mediaUri);
//     }
//   }, [mediaUri, mediaType, player]);

//   useEffect(() => {
//     return () => {
//       if (mediaType === "video" && mediaUri) {
//         cleanupVideoFile(mediaUri);
//       }
//     };
//   }, []);

//   return (
//     <View style={styles.screen}>
//       <View style={styles.header}>
//         <TouchableOpacity
//           onPress={() => router.back()}
//           style={styles.backButton}
//         >
//           <Ionicons name="arrow-back" size={24} color="#000" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle} numberOfLines={1}>
//           {keyName}
//         </Text>
//       </View>

//       <View style={styles.contentContainer}>
//         {/* Media Display Area */}
//         <View style={styles.mediaContainer}>
//           {loading && (
//             <View style={styles.loadingContainer}>
//               <ActivityIndicator size="large" color="#4c8bf5" />
//               <Text style={styles.loadingText}>Loading media...</Text>
//             </View>
//           )}

//           {!loading && mediaType === "image" && mediaUri && (
//             <TouchableOpacity
//               style={styles.imageTouchable}
//               onPress={() => setViewerVisible(true)}
//             >
//               <Image
//                 source={{ uri: mediaUri }}
//                 style={styles.media}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//           )}

//           {!loading && mediaType === "video" && mediaUri && (
//             <View style={styles.videoContainer}>
//               <VideoView
//                 style={styles.media}
//                 player={player}
//                 allowsFullscreen
//                 allowsPictureInPicture
//                 contentFit="contain"
//               />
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
//                   size={32}
//                   color="#fff"
//                 />
//               </TouchableOpacity>
//             </View>
//           )}

//           {!loading && !mediaUri && (
//             <View style={styles.errorContainer}>
//               <Text style={styles.errorText}>Unable to load file</Text>
//               <Text style={styles.errorSubText}>
//                 File type may not be supported
//               </Text>
//             </View>
//           )}

//           {/* Navigation Arrows */}
//           {fileList.length > 1 && !loading && mediaUri && (
//             <>
//               {/* Previous Arrow */}
//               <TouchableOpacity
//                 style={[
//                   styles.navArrow,
//                   styles.leftArrow,
//                   currentIndex === 0 && styles.arrowDisabled
//                 ]}
//                 onPress={handlePrevious}
//                 disabled={currentIndex === 0}
//               >
//                 <Ionicons
//                   name="chevron-back"
//                   size={32}
//                   color={currentIndex === 0 ? "#ccc" : "#fff"}
//                 />
//               </TouchableOpacity>

//               {/* Next Arrow */}
//               <TouchableOpacity
//                 style={[
//                   styles.navArrow,
//                   styles.rightArrow,
//                   currentIndex === fileList.length - 1 && styles.arrowDisabled
//                 ]}
//                 onPress={handleNext}
//                 disabled={currentIndex === fileList.length - 1}
//               >
//                 <Ionicons
//                   name="chevron-forward"
//                   size={32}
//                   color={currentIndex === fileList.length - 1 ? "#ccc" : "#fff"}
//                 />
//               </TouchableOpacity>
//             </>
//           )}
//         </View>

//         <ImageViewing
//           images={[{ uri: mediaUri ?? "" }]}
//           imageIndex={0}
//           visible={isViewerVisible}
//           onRequestClose={() => setViewerVisible(false)}
//         />

//         {/* Bottom Controls */}
//         <View style={styles.bottomContainer}>
//           <Text style={styles.pageCount}>
//             {currentIndex + 1} / {fileList.length}
//           </Text>

//           {currentIndex === fileList.length - 1 && (
//             <TouchableOpacity
//               style={[styles.completeButton, completing && styles.completeButtonDisabled]}
//               onPress={handleComplete}
//               disabled={completing}
//             >
//               {completing ? (
//                 <ActivityIndicator size="small" color="#fff" />
//               ) : (
//                 <Text style={styles.completeButtonText}>Done</Text>
//               )}
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   screen: {
//     flex: 1,
//     backgroundColor: "#f5f6fa",
//   },
//   contentContainer: {
//     flex: 1,
//     justifyContent: "space-between",
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "flex-start",
//     paddingTop: verticalScale(40),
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
//   mediaContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: horizontalPadding,
//   },
//   imageTouchable: {
//     width: containerWidth,
//     height: verticalScale(400),
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   media: {
//     width: "100%",
//     height: "100%",
//     borderRadius: moderateScale(10),
//     backgroundColor: "#eee",
//   },
//   videoContainer: {
//     position: "relative",
//     width: containerWidth,
//     height: verticalScale(400),
//     borderRadius: moderateScale(10),
//     overflow: "hidden",
//     backgroundColor: "#000",
//   },
//   playButton: {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: [{ translateX: -16 }, { translateY: -16 }],
//     backgroundColor: "rgba(0,0,0,0.6)",
//     borderRadius: 30,
//     padding: scale(8),
//   },
//   loadingContainer: {
//     width: containerWidth,
//     height: verticalScale(400),
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#f0f0f0",
//     borderRadius: moderateScale(10),
//   },
//   loadingText: {
//     marginTop: verticalScale(10),
//     fontSize: moderateScale(16),
//     color: "#666",
//   },
//   errorContainer: {
//     width: containerWidth,
//     height: verticalScale(400),
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#f8f8f8",
//     borderRadius: moderateScale(10),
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
//   navArrow: {
//     position: "absolute",
//     top: "50%",
//     transform: [{ translateY: -25 }],
//     backgroundColor: "rgba(0,0,0,0.5)",
//     borderRadius: 25,
//     padding: scale(8),
//     zIndex: 10,
//   },
//   leftArrow: {
//     left: 10,
//   },
//   rightArrow: {
//     right: 10,
//   },
//   arrowDisabled: {
//     backgroundColor: "rgba(0,0,0,0.2)",
//   },
//   bottomContainer: {
//     paddingHorizontal: horizontalPadding,
//     paddingBottom: verticalScale(30),
//     paddingTop: verticalScale(20),
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderTopColor: "#ddd",
//   },
//   pageCount: {
//     fontSize: moderateScale(16),
//     fontWeight: "600",
//     color: "#333",
//     marginBottom: verticalScale(15),
//   },
//   completeButton: {
//     backgroundColor: "#16a34a",
//     paddingVertical: verticalScale(12),
//     paddingHorizontal: scale(24),
//     borderRadius: moderateScale(10),
//     elevation: 2,
//     minWidth: 200,
//     alignItems: "center",
//   },
//   completeButtonDisabled: {
//     backgroundColor: "#9ca3af",
//   },
//   completeButtonText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: moderateScale(16),
//   },
// });
