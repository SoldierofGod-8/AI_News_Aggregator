// app/(auth)/register.tsx

import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import Screen from "../components/Screen";
import { LinearGradient } from "expo-linear-gradient";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister() {
    if (!email.trim() || !password || !confirm) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setError(null);
      setLoading(true);

      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      // Create user profile document
      await setDoc(
        doc(db, "users", cred.user.uid),
        {
          email: cred.user.email,
          interests: [],
          dailyBriefing: true,
          breakingAlerts: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      router.replace("/(tabs)");
    } catch (e: any) {
      setError(e?.message ?? "Account creation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1 justify-center px-5">
          {/* Brand */}
          <View className="items-center mb-6">
            <View className="h-16 w-16 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 items-center justify-center">
              <Ionicons name="sparkles-outline" size={28} color="#FFFFFF" />
            </View>

            <Text className="text-white text-3xl font-extrabold tracking-widest mt-4">
              CREATE ACCOUNT
            </Text>
            <Text className="text-[#94A3B8] mt-2 text-center">
              Build your personalized AI news feed.
            </Text>
          </View>

          {/* Card */}
          <View className="bg-[#0E1628]/90 border border-[#1B2A41] rounded-3xl p-5">
            {/* Email */}
            <Text className="text-[#94A3B8] text-xs font-semibold mb-2">
              EMAIL
            </Text>
            <View className="flex-row items-center bg-[#0B1222] border border-[#1B2A41] rounded-2xl px-4 py-4">
              <Ionicons name="mail-outline" size={18} color="#94A3B8" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#64748B"
                autoCapitalize="none"
                keyboardType="email-address"
                className="flex-1 ml-3 text-white"
              />
              {!!email && (
                <Pressable onPress={() => setEmail("")} hitSlop={10}>
                  <Ionicons name="close-circle" size={18} color="#64748B" />
                </Pressable>
              )}
            </View>

            {/* Password */}
            <Text className="text-[#94A3B8] text-xs font-semibold mb-2 mt-5">
              PASSWORD
            </Text>
            <View className="flex-row items-center bg-[#0B1222] border border-[#1B2A41] rounded-2xl px-4 py-4">
              <Ionicons name="lock-closed-outline" size={18} color="#94A3B8" />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Min 6 characters"
                placeholderTextColor="#64748B"
                secureTextEntry
                className="flex-1 ml-3 text-white"
              />
            </View>

            {/* Confirm Password */}
            <Text className="text-[#94A3B8] text-xs font-semibold mb-2 mt-5">
              CONFIRM PASSWORD
            </Text>
            <View className="flex-row items-center bg-[#0B1222] border border-[#1B2A41] rounded-2xl px-4 py-4">
              <Ionicons name="key-outline" size={18} color="#94A3B8" />
              <TextInput
                value={confirm}
                onChangeText={setConfirm}
                placeholder="Repeat password"
                placeholderTextColor="#64748B"
                secureTextEntry
                className="flex-1 ml-3 text-white"
              />
              {!!confirm && (
                <Pressable onPress={() => setConfirm("")} hitSlop={10}>
                  <Ionicons name="close-circle" size={18} color="#64748B" />
                </Pressable>
              )}
            </View>

            {/* Error */}
            {!!error && (
              <Text className="text-red-300 mt-4 leading-5">{error}</Text>
            )}

            {/* Button */}
            <TouchableOpacity
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
              className="mt-6 rounded-2xl overflow-hidden"
            >
              <LinearGradient
                colors={["#7C3AED", "#4F46E5"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ paddingVertical: 16, alignItems: "center" }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-bold text-base">
                    Create Account
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Back to login */}
            <TouchableOpacity
              onPress={() => router.replace("/auth/login")}
              activeOpacity={0.85}
              className="mt-5 bg-[#0B1222] border border-[#1B2A41] rounded-2xl py-4 items-center"
            >
              <Text className="text-white font-semibold">
                I already have an account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <Text className="text-[#64748B] text-center mt-6 text-xs leading-5">
            Passwords are securely handled by Firebase Authentication.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}