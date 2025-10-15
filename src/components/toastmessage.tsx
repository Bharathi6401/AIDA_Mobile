import React, { useEffect, useRef } from "react";
import { Animated, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type ToastType = "success" | "error";

interface ToastMessageProps {
  type?: ToastType;
  message: string;
  visible: boolean;
  onHide?: () => void;
}

const ToastMessage: React.FC<ToastMessageProps> = ({
  type = "success",
  message,
  visible,
  onHide,
}) => {
  const translateY = useRef(new Animated.Value(100)).current; // start below screen
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Slide up & fade in
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        // Slide down & fade out
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 100,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => onHide && onHide());
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  const backgroundColor = type === "success" ? "#22C55E" : "#EF4444";

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        {
          backgroundColor,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Ionicons
        name={type === "success" ? "checkmark-circle" : "close-circle"}
        size={22}
        color="#fff"
        style={{ marginRight: 8 }}
      />
      <Text style={styles.toastText}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    position: "absolute",
    bottom: 50,
    left: 20,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 6,
  },
  toastText: {
    color: "#fff",
    fontWeight: "600",
    flex: 1,
    fontSize: 15,
  },
});

export default ToastMessage;
