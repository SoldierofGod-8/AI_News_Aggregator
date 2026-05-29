import { View, Text } from "react-native";

export default function InsightCard() {
  return (
    <View className="bg-[#6D28D9] rounded-3xl p-4 mt-4">
      <Text className="text-white text-xl font-bold">
        AI Velocity Index
      </Text>

      <Text className="text-white/80 mt-2">
        Aggregated intelligence score for market movement
      </Text>
    </View>
  );
}