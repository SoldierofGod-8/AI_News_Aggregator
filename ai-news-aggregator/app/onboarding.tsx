import { View, Text, TouchableOpacity } from "react-native";

export default function Onboarding() {
  return (
    <View className="flex-1 bg-[#060B18] px-6 pt-20">
      <Text className="text-white text-4xl font-bold">
        THE PULSE OF PROGRESS
      </Text>

      <Text className="text-gray-400 mt-4">
        Our neural engine learns your interests
      </Text>

      <TouchableOpacity className="bg-[#7C3AED] rounded-2xl p-4 mt-8">
        <Text className="text-white text-center font-bold">
          Select Interests
        </Text>
      </TouchableOpacity>
    </View>
  );
}