import { Text, TouchableOpacity } from "react-native";

type Props = {
  title: string;
  active?: boolean;
  onPress?: () => void;
};

export default function TopicPill({ title, active = false, onPress }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className={`mr-2 px-4 py-2 rounded-full border ${
        active
          ? "bg-[#7C3AED]/20 border-[#7C3AED]"
          : "bg-[#0E1628] border-[#1B2A41]"
      }`}
    >
      <Text className={`${active ? "text-white" : "text-[#94A3B8]"} font-semibold`}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}