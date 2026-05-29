// app/interests.tsx

import { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { auth, db } from "../lib/firebase";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import Screen from "./components/Screen";

const ALL_INTERESTS = [
  "AI","Technology","Business","Sports","Health","Science","Crypto",
  "Politics","Entertainment","Finance","Startups","Security",
];

function InterestChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className={`px-4 py-3 rounded-full border mr-2 mb-2 ${
        selected ? "bg-[#7C3AED]/20 border-[#7C3AED]" : "bg-[#0E1628] border-[#1B2A41]"
      }`}
    >
      <Text className="text-white font-semibold">{label}</Text>
    </TouchableOpacity>
  );
}

export default function Interests() {
  const user = auth.currentUser;
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!user) return;
      const snap = await getDoc(doc(db, "users", user.uid));
      const interests = snap.data()?.interests;
      if (mounted && Array.isArray(interests)) setSelected(interests);
    }

    load();
    return () => {
      mounted = false;
    };
  }, [user]);

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  function toggleInterest(i: string) {
    setSelected((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  }

  async function save() {
    try {
      if (!user) return;

      setSaving(true);
      await setDoc(
        doc(db, "users", user.uid),
        { interests: selected, updatedAt: serverTimestamp() },
        { merge: true }
      );

      Alert.alert("Saved", "Your interests have been updated.");
      router.back();
    } catch (e: any) {
      Alert.alert("Failed", e?.message ?? "Could not save interests.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View className="px-4 pt-4 flex-1">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.85}
            className="h-11 w-11 rounded-2xl bg-[#0E1628] border border-[#1B2A41] items-center justify-center"
          >
            <Ionicons name="chevron-back" size={20} color="#94A3B8" />
          </TouchableOpacity>

          <Text className="text-white text-lg font-bold">Interests</Text>
          <View className="h-11 w-11" />
        </View>

        <Text className="text-[#94A3B8] mt-3">
          Select topics you want your feed to prioritize.
        </Text>

        <ScrollView className="mt-5" contentContainerStyle={{ paddingBottom: 30 }}>
          <View className="flex-row flex-wrap">
            {ALL_INTERESTS.map((i) => (
              <InterestChip
                key={i}
                label={i}
                selected={selectedSet.has(i)}
                onPress={() => toggleInterest(i)}
              />
            ))}
          </View>
        </ScrollView>

        <TouchableOpacity
          onPress={save}
          disabled={saving}
          activeOpacity={0.85}
          className="bg-[#7C3AED] rounded-2xl py-4 items-center justify-center mb-4"
        >
          <Text className="text-white font-bold text-lg">
            {saving ? "Saving..." : "Save Interests"}
          </Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}