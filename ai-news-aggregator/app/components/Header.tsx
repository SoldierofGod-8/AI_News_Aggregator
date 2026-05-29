import { View, Text } from "react-native";

export default function Header() {
  return (
    <View className="pt-14 px-4">
      <Text className="text-white text-3xl font-bold">
        THE PULSE
      </Text>
      <Text className="text-gray-400 mt-1">
        AI-Curated Headlines
      </Text>
    </View>
  );
}