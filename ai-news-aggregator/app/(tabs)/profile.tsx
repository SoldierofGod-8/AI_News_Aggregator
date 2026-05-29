// app/(tabs)/profile.tsx

import { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Switch, Alert } from "react-native";
import Screen from "../components/Screen";
import { Ionicons } from "@expo/vector-icons";
import { auth, db } from "../../lib/firebase";
import { signOut } from "firebase/auth";
import { collection, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { router } from "expo-router";

type UserPrefs = {
  dailyBriefing?: boolean;
  breakingAlerts?: boolean;
  interests?: string[];
};

function Row({
  icon,
  title,
  subtitle,
  right,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      className="bg-[#0E1628] border border-[#1B2A41] rounded-2xl px-4 py-4 mb-3 flex-row items-center"
    >
      <View className="h-10 w-10 rounded-xl bg-[#111B2E] border border-[#1B2A41] items-center justify-center">
        <Ionicons name={icon} size={18} color="#94A3B8" />
      </View>

      <View className="flex-1 ml-3">
        <Text className="text-white font-semibold">{title}</Text>
        {!!subtitle && (
          <Text className="text-[#94A3B8] text-xs mt-1">{subtitle}</Text>
        )}
      </View>

      {right ? right : <Ionicons name="chevron-forward" size={18} color="#64748B" />}
    </TouchableOpacity>
  );
}

function Chip({ label }: { label: string }) {
  return (
    <View className="px-3 py-2 rounded-full bg-black/25 border border-white/10 mr-2 mb-2">
      <Text className="text-white text-xs font-semibold">{label}</Text>
    </View>
  );
}

export default function Profile() {
  const user = auth.currentUser;

  const initials = useMemo(() => {
    const name = user?.displayName || user?.email || "User";
    const parts = name.split(" ").filter(Boolean);
    const first = parts[0]?.[0] ?? "U";
    const second = parts[1]?.[0] ?? "";
    return (first + second).toUpperCase();
  }, [user?.displayName, user?.email]);

  const [prefs, setPrefs] = useState<UserPrefs>({
    dailyBriefing: true,
    breakingAlerts: false,
    interests: ["AI", "Technology", "Business"],
  });

  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [summaryCount, setSummaryCount] = useState(0);

  // load preferences from Firestore
  useEffect(() => {
    if (!user) return;

    const ref = doc(db, "users", user.uid);
    const unsub = onSnapshot(ref, (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as any;

      setPrefs((prev) => ({
        ...prev,
        dailyBriefing: data?.dailyBriefing ?? prev.dailyBriefing,
        breakingAlerts: data?.breakingAlerts ?? prev.breakingAlerts,
        interests: Array.isArray(data?.interests) ? data.interests : prev.interests,
      }));
    });

    return unsub;
  }, [user]);

  // live counts
  useEffect(() => {
    if (!user) return;

    const unsubBookmarks = onSnapshot(
      collection(db, "users", user.uid, "bookmarks"),
      (snap) => setBookmarkCount(snap.size)
    );

    const unsubSummaries = onSnapshot(
      collection(db, "users", user.uid, "aiSummaries"),
      (snap) => setSummaryCount(snap.size)
    );

    return () => {
      unsubBookmarks();
      unsubSummaries();
    };
  }, [user]);

  async function updatePrefs(next: Partial<UserPrefs>) {
    if (!user) return;
    setPrefs((p) => ({ ...p, ...next }));

    try {
      await setDoc(
        doc(db, "users", user.uid),
        { ...next, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch {
      // ignore
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
    } catch (e: any) {
      Alert.alert("Logout failed", e?.message ?? "Try again");
    }
  }

  return (
    <Screen>
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 30 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-white text-3xl font-bold">Profile</Text>
            <Text className="text-[#94A3B8] mt-1">Preferences & settings</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            className="h-11 w-11 rounded-2xl bg-[#0E1628] border border-[#1B2A41] items-center justify-center"
            onPress={() => router.push("/about")}
          >
            <Ionicons name="information-circle-outline" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View className="bg-[#0E1628] border border-[#1B2A41] rounded-3xl p-4 mt-5">
          <View className="flex-row items-center">
            <View className="h-14 w-14 rounded-2xl bg-[#7C3AED]/25 border border-[#7C3AED]/40 items-center justify-center">
              <Text className="text-white font-bold text-lg">{initials}</Text>
            </View>

            <View className="ml-3 flex-1">
              <Text className="text-white font-bold text-lg">
                {user?.displayName ?? "Pulse User"}
              </Text>
              <Text className="text-[#94A3B8] mt-1">
                {user?.email ?? "Not signed in"}
              </Text>
            </View>
          </View>

          {/* Interests */}
          <View className="mt-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-white font-bold">Interests</Text>
              <TouchableOpacity
                onPress={() => router.push("/interests")}
                activeOpacity={0.85}
                className="px-3 py-2 rounded-full bg-[#7C3AED]/20 border border-[#7C3AED]/40"
              >
                <Text className="text-white text-xs font-semibold">Edit</Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row flex-wrap">
              {(prefs.interests ?? []).length === 0 ? (
                <Text className="text-[#94A3B8]">No interests selected yet.</Text>
              ) : (
                (prefs.interests ?? []).slice(0, 10).map((x) => <Chip key={x} label={x} />)
              )}
            </View>
          </View>

          {/* Quick Stats */}
          <View className="flex-row mt-4">
            <View className="flex-1 bg-[#111B2E] border border-[#1B2A41] rounded-2xl p-3 mr-2">
              <Text className="text-[#94A3B8] text-xs">Saved</Text>
              <Text className="text-white text-lg font-bold mt-1">
                {bookmarkCount}
              </Text>
            </View>
            <View className="flex-1 bg-[#111B2E] border border-[#1B2A41] rounded-2xl p-3 ml-2">
              <Text className="text-[#94A3B8] text-xs">AI Summaries</Text>
              <Text className="text-white text-lg font-bold mt-1">
                {summaryCount}
              </Text>
            </View>
          </View>
        </View>

        {/* Preferences */}
        <Text className="text-white text-lg font-bold mt-6 mb-3">
          Preferences
        </Text>

        <Row
          icon="newspaper-outline"
          title="Daily briefing"
          subtitle="Get a curated summary every morning"
          right={
            <Switch
              value={!!prefs.dailyBriefing}
              onValueChange={(v) => updatePrefs({ dailyBriefing: v })}
              trackColor={{ false: "#1F2937", true: "#7C3AED" }}
              thumbColor={"#FFFFFF"}
            />
          }
        />

        <Row
          icon="flash-outline"
          title="Breaking alerts"
          subtitle="AI detects spikes in your topics"
          right={
            <Switch
              value={!!prefs.breakingAlerts}
              onValueChange={(v) => updatePrefs({ breakingAlerts: v })}
              trackColor={{ false: "#1F2937", true: "#7C3AED" }}
              thumbColor={"#FFFFFF"}
            />
          }
        />

        {/* Account */}
        <Text className="text-white text-lg font-bold mt-6 mb-3">
          Account
        </Text>

        <Row
          icon="sparkles-outline"
          title="Interests"
          subtitle="Choose topics you want"
          onPress={() => router.push("/interests")}
        />

        <Row
          icon="shield-checkmark-outline"
          title="Privacy"
          subtitle="Control personalization & data usage"
          onPress={() => router.push("/privacy")}
        />

        <Row
          icon="help-circle-outline"
          title="Help & Support"
          subtitle="FAQs and contact"
          onPress={() => router.push("/support")}
        />

        <Row
          icon="information-circle-outline"
          title="About"
          subtitle="Project details & features"
          onPress={() => router.push("/about")}
        />

        {/* Logout */}
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.85}
          className="mt-6 bg-[#0E1628] border border-red-500/40 rounded-2xl py-4"
        >
          <Text className="text-red-300 text-center font-bold">Log out</Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}