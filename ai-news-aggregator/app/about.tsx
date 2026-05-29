// app/about.tsx

import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Screen from "./components/Screen";

export default function About() {
  return (
    <Screen>
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 30 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.85}
          className="h-11 w-11 rounded-2xl bg-white/50 dark:bg-[#0E1628] border border-[#E5E7EB] dark:border-[#1B2A41] items-center justify-center"
        >
          <Ionicons name="chevron-back" size={20} color="#94A3B8" />
        </TouchableOpacity>

        <Text className="text-slate-900 dark:text-white text-3xl font-bold mt-4">
          About
        </Text>
        <Text className="text-slate-600 dark:text-[#94A3B8] mt-2">
          AI News Aggregator (Final Year Project)
        </Text>

        <View className="mt-6 bg-white/60 dark:bg-[#0E1628] border border-[#E5E7EB] dark:border-[#1B2A41] rounded-3xl p-4">
          <Text className="text-slate-900 dark:text-white font-bold text-lg">
            Project Summary
          </Text>
          <Text className="text-slate-700 dark:text-gray-200 mt-2 leading-7">
            This application aggregates live news content and uses AI to generate concise summaries,
            sentiment, and key points. It also supports personalization and cloud-based bookmarks.
          </Text>
        </View>

        <View className="mt-4 bg-white/60 dark:bg-[#0E1628] border border-[#E5E7EB] dark:border-[#1B2A41] rounded-3xl p-4">
          <Text className="text-slate-900 dark:text-white font-bold text-lg">
            Key Features
          </Text>
          <Text className="text-slate-700 dark:text-gray-200 mt-2 leading-7">
            • Authentication (Firebase Auth){"\n"}
            • News aggregation (NewsAPI){"\n"}
            • AI summaries (LLM API){"\n"}
            • Bookmarks (Firestore){"\n"}
            • Insights dashboard{"\n"}
            • Personalization (behavioral signals)
          </Text>
        </View>

        <View className="mt-4 bg-white/60 dark:bg-[#0E1628] border border-[#E5E7EB] dark:border-[#1B2A41] rounded-3xl p-4">
          <Text className="text-slate-900 dark:text-white font-bold text-lg">
            Tech Stack
          </Text>
          <Text className="text-slate-700 dark:text-gray-200 mt-2 leading-7">
            React Native (Expo), Expo Router, NativeWind, Firebase (Auth + Firestore), NewsAPI.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}