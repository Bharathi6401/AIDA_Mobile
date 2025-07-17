import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Menu, Search, ShoppingBag } from "lucide-react-native";
import { Image } from "react-native";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "expo-router";

export default function Header() {
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();
  const handleLogout = () => {
    logout();
    router.replace("/LoginScreen");
  };
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity onPress={handleLogout} style={styles.headerButton}>
          <Menu size={24} color="#1E293B" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.logoContainer}>
          <Image
            source={require("../../../assets/img/AIDA_FULL.png")}
            style={styles.logoImage}
          />
        </View>
      </View>

      
      {/* <View style={styles.headerRight}>
        <TouchableOpacity style={styles.headerButton}>
          <Search size={24} color="#64748B" strokeWidth={2} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <ShoppingBag size={24} color="#64748B" strokeWidth={2} />
        </TouchableOpacity>
      </View> */}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 50,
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
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerButton: {
    padding: 8,
    marginRight: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    letterSpacing: 0.5,
    marginLeft: 12,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: -10,
  },

  logoImage: {
    width: 80,
    height: 30,
    marginRight: 6,
    resizeMode: "contain",
  },
});
