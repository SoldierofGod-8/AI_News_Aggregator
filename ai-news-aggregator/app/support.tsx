// app/support.tsx

import { View, Text, ScrollView, TouchableOpacity, Linking, Alert } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Screen from "./components/Screen";

export default function Support() {
  async function openEmail() {
    const url = "mailto:support@thepulseapp.local?subject=Support%20Request";
    const can = await Linking.canOpenURL(url);
    if (!can) {
      Alert.alert("Not supported", "Email is not available on this device.");
      return;
    }
    Linking.openURL(url);
  }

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
          Help & Support
        </Text>
        <Text className="text-slate-600 dark:text-[#94A3B8] mt-2">
          Contact us for bugs, feedback, or project questions.
        </Text>

        <View className="mt-6 bg-white/60 dark:bg-[#0E1628] border border-[#E5E7EB] dark:border-[#1B2A41] rounded-3xl p-4">
          <Text className="text-slate-900 dark:text-white font-bold text-lg">
            Contact
          </Text>

          <TouchableOpacity
            onPress={openEmail}
            activeOpacity={0.85}
            className="mt-4 bg-black/5 dark:bg-black/25 border border-[#E5E7EB] dark:border-white/20 rounded-2xl py-4 items-center justify-center"
          >
            <Text className="text-slate-900 dark:text-white font-semibold">
              Email Support
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Screen>
  );
}