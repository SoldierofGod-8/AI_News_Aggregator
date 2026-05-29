import { View, TextInput, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function SearchBar({
  value,
  onChangeText,
  onSubmit,
  onClear,
}: {
  value: string;
  onChangeText: (t: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}) {
  return (
    <View className="px-4 mt-3">
      <View className="flex-row items-center px-4 py-3 border border-[#1B2A41] bg-[#0E1628] rounded-2xl">
        <Ionicons name="search-outline" size={18} color="#94A3B8" />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Search intelligence…"
          placeholderTextColor="#94A3B8"
          className="flex-1 ml-3 text-white"
          returnKeyType="search"
          onSubmitEditing={onSubmit}
          autoCapitalize="none"
        />
        {value.length > 0 && (
          <TouchableOpacity onPress={onClear} activeOpacity={0.8}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}