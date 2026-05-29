import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
}) {
  return (
    <View className="flex-1 items-center justify-center px-8">
      <View className="h-16 w-16 rounded-2xl bg-[#0E1628] border border-[#1B2A41] items-center justify-center">
        <Ionicons name={icon} size={26} color="#94A3B8" />
      </View>

      <Text className="text-white text-xl font-bold mt-4 text-center">
        {title}
      </Text>
      <Text className="text-[#94A3B8] mt-2 text-center leading-6">
        {subtitle}
      </Text>
    </View>
  );
}