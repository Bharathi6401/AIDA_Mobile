// app/image-viewer.tsx

// import React from "react";
// import {
//   View,
//   Image,
//   ScrollView,
//   StyleSheet,
//   Dimensions,
//   Text,
// } from "react-native";
// import { useLocalSearchParams } from "expo-router";

// const { width } = Dimensions.get("window");

// export default function ImageViewerScreen() {
//   const { files } = useLocalSearchParams();
//   const fileList = JSON.parse(files);

//   return (
//     <ScrollView contentContainerStyle={styles.container}>

//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     paddingVertical: 20,
//     alignItems: "center",
//   },
//   image: {
//     width: width - 40,
//     height: 250,
//     marginBottom: 20,
//     borderRadius: 10,
//     backgroundColor: "#eee",
//   },
// });

// app/image-viewer.tsx

import React, { useEffect, useState } from "react";
import {
  View,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
  Text,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Video } from "expo-av";
import apiClient from "@/lib/apiClient";

const { width } = Dimensions.get("window");

export default function ImageViewerScreen() {
  const { files } = useLocalSearchParams();
  const fileList = JSON.parse(files);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [mediaUri, setMediaUri] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);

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

  const progress = ((currentIndex + 1) / fileList.length) * 100;

  const getImageFile = async () => {
    try {
      const res = await apiClient.post(
        "/maintenance/fetch-item/imageview",
        { id: fileList[currentIndex].id },
        { responseType: "blob" }
      );

      const blob = res.data;
      const contentType = res.headers["content-type"] || "";

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Uri = reader.result as string;
        setMediaUri(base64Uri);

        if (contentType.includes("video")) {
          setMediaType("video");
        } else if (contentType.includes("image")) {
          setMediaType("image");
        } else {
          setMediaType(null);
        }
      };

      reader.readAsDataURL(blob);
    } catch (error) {
      console.error("Failed to fetch media:", error);
      setMediaUri(null);
      setMediaType(null);
    }
  };

  useEffect(() => {
    getImageFile();
  }, [currentIndex]);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        {mediaType === "image" && mediaUri && (
          <Image
            source={{ uri: mediaUri }}
            style={styles.media}
            resizeMode="contain"
          />
        )}

        {mediaType === "video" && mediaUri && (
          <Video
            source={{ uri: mediaUri }}
            useNativeControls
            // resizeMode="contain"
            shouldPlay
            style={styles.media}
          />
        )}

        {!mediaUri && (
          <Text style={{ marginVertical: 20, color: "red" }}>
            Unable to load file
          </Text>
        )}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, currentIndex === 0 && styles.disabled]}
            onPress={handlePrevious}
            disabled={currentIndex === 0}
          >
            <Text style={styles.buttonText}>← Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              currentIndex === fileList.length - 1 && styles.disabled,
            ]}
            onPress={handleNext}
            disabled={currentIndex === fileList.length - 1}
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
    paddingVertical: 20,
    alignItems: "center",
  },
  media: {
    width: width - 40,
    height: 300,
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: "#eee",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 16,
    marginVertical: 10,
  },
  button: {
    backgroundColor: "#4c8bf5",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    elevation: 2,
  },
  disabled: {
    backgroundColor: "#aaa",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  progressBarContainer: {
    width: width - 60,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#ddd",
    marginTop: 16,
    overflow: "hidden",
  },
  progressBar: {
    height: 10,
    backgroundColor: "#4caf50",
    borderRadius: 5,
  },
  pageCount: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
});
