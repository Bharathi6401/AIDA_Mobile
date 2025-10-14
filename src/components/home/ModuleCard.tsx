import React, { useRef } from "react";
import {
  TouchableWithoutFeedback,
  Animated,
  StyleSheet,
  Dimensions,
  Text,
  View,
  Image,
} from "react-native";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

interface ModuleCardProps {
  module: {
    id: number;
    title: string;
    subtitle?: string;
    icon?: any;
    image?: any;
    iconColor?: string;
    bgColor?: string;
    badgeCount?: number;
  };
}

export default function ModuleCard({ module }: ModuleCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start(() => {
      requestAnimationFrame(() => {
        switch (module.id) {
          case 1:
            router.push("/(tabs)/tasks");
            break;
          case 2:
            router.push("/(tabs)/machine_wise_task");
            break;
          case 3:
            router.push("/quality-control");
            break;
          case 4:
            router.push("/inventory");
            break;
          case 5:
            router.push("/guided_maintenance");
            break;
          case 6:
            router.push("/Ticket");
            break;
          default:
            break;
        }
      });
    });
  };

  const IconComponent = module.icon;

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <Animated.View
        style={[styles.moduleCard, { transform: [{ scale: scaleAnim }] }]}
      >
        {/* Image / Icon Container */}
        <View style={styles.imageContainer}>
          {module.image ? (
            <Image
              source={module.image}
              style={styles.moduleImage}
              resizeMode="contain"
            />
          ) : IconComponent ? (
            <IconComponent size={50} color={module.iconColor || "#333"} />
          ) : null}

          {/* Badge */}
          {module.badgeCount !== undefined && module.badgeCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {module.badgeCount > 99 ? "99+" : module.badgeCount}
              </Text>
            </View>
          )}
        </View>

        {/* Title */}
        <View style={styles.contentContainer}>
          <Text style={styles.moduleTitle}>{module.title}</Text>
        </View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  moduleCard: {
    flexBasis: (width - 60) / 2,
    height: width * 0.35,
    marginBottom: 20,
    backgroundColor: "transparent", // removed card background
    alignItems: "center",
  },

  imageContainer: {
    height: "70%",
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  moduleImage: {
    width: "70%",
    height: "100%",
  },

  contentContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  moduleTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#1E293B",
    letterSpacing: 0.3,
    textAlign: "center",
  },

  badge: {
    position: "absolute",
    top: 1,
    right: 35,
    backgroundColor: "#ce2121",
    borderRadius: 12,
    minWidth: 22,
    height: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
    zIndex: 10,
  },

  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
});
