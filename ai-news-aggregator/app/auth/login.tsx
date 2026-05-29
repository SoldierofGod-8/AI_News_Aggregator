// app/(auth)/login.tsx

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
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../lib/firebase";
import Screen from "../components/Screen";
import { LinearGradient } from "expo-linear-gradient";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setError(null);
      setLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/(tabs)");
    } catch (e: any) {
      setError(e?.message ?? "Login failed. Please try again.");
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
              <Ionicons name="pulse-outline" size={28} color="#FFFFFF" />
            </View>

            <Text className="text-white text-3xl font-extrabold tracking-widest mt-4">
              THE PULSE
            </Text>
            <Text className="text-[#94A3B8] mt-2 text-center">
              Sign in to your AI‑curated briefing.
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
                placeholder="••••••••"
                placeholderTextColor="#64748B"
                secureTextEntry
                className="flex-1 ml-3 text-white"
              />
            </View>

            {/* Error */}
            {!!error && (
              <Text className="text-red-300 mt-4 leading-5">{error}</Text>
            )}

            {/* Button */}
            <TouchableOpacity
              onPress={handleLogin}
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
                    Sign In
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Divider */}
            <View className="flex-row items-center mt-6">
              <View className="flex-1 h-[1px] bg-white/10" />
              <Text className="text-[#94A3B8] text-xs mx-3">OR</Text>
              <View className="flex-1 h-[1px] bg-white/10" />
            </View>

            {/* Create account */}
            <TouchableOpacity
              onPress={() => router.push("/auth/register")}
              activeOpacity={0.85}
              className="mt-5 bg-[#0B1222] border border-[#1B2A41] rounded-2xl py-4 items-center"
            >
              <Text className="text-white font-semibold">
                Create an account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <Text className="text-[#64748B] text-center mt-6 text-xs leading-5">
            By continuing, you agree to use this student project responsibly.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}