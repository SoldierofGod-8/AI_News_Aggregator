import Screen from "./components/Screen";
import { useLocalSearchParams, router } from "expo-router";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import { useState } from "react";

export default function ArticleReader() {
  const { url, title } = useLocalSearchParams<{ url?: string; title?: string }>();
  const [loading, setLoading] = useState(true);

  if (!url) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-white text-lg font-bold">No article URL found.</Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="mt-4 bg-[#0E1628] border border-[#1B2A41] px-4 py-3 rounded-2xl"
          >
            <Text className="text-white">Go Back</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {/* Custom in-app header */}
      <View className="px-4 pt-3 pb-3 flex-row items-center justify-between border-b border-[#1B2A41]">
        <TouchableOpacity
          onPress={() => router.back()}
          className="h-11 w-11 rounded-2xl bg-[#0E1628] border border-[#1B2A41] items-center justify-center"
          activeOpacity={0.85}
        >
          <Ionicons name="chevron-back" size={20} color="#fff" />
        </TouchableOpacity>

        <Text className="text-white font-semibold flex-1 mx-3" numberOfLines={1}>
          {title ?? "Article"}
        </Text>

        <View className="h-11 w-11" />
      </View>

      {/* Loader overlay */}
      {loading && (
        <View className="absolute top-24 left-0 right-0 items-center z-10">
          <View className="bg-[#0E1628] border border-[#1B2A41] px-4 py-3 rounded-2xl flex-row items-center">
            <ActivityIndicator />
            <Text className="text-[#94A3B8] ml-3">Loading article…</Text>
          </View>
        </View>
      )}

      <WebView
        source={{ uri: url }}
        onLoadEnd={() => setLoading(false)}
        style={{ flex: 1, backgroundColor: "transparent" }}
      />
    </Screen>
  );
}