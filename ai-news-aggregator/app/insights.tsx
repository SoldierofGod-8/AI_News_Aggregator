import { View, Text, ScrollView } from "react-native";

export default function Insights() {
  return (
    <ScrollView className="flex-1 bg-[#060B18] px-4 pt-14">
      <Text className="text-white text-3xl font-bold">
        AI Insights
      </Text>

      <View className="bg-[#0E1628] rounded-3xl p-4 mt-4">
        <Text className="text-white text-xl">
          AI Velocity Index
        </Text>
        <Text className="text-gray-400 mt-2">
          Market intelligence growth score
        </Text>
      </View>
    </ScrollView>
  );
}