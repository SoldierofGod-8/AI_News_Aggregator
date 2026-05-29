// components/Screen.tsx

import { ReactNode } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Screen({ children }: { children: ReactNode }) {
  return (
    <LinearGradient
      colors={["#060B18", "#060B18", "#0B1024"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      {/* ambient glow accents */}
      <View className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#7C3AED]/20" />
      <View className="absolute top-52 -right-24 h-72 w-72 rounded-full bg-[#3B82F6]/15" />

      <SafeAreaView style={{ flex: 1 }}>{children}</SafeAreaView>
    </LinearGradient>
  );
}