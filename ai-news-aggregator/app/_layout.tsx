// app/_layout.tsx

import "./globals.css";
import { Stack, router, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "../lib/firebase";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  const segments = useSegments();

  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!ready) return;
    const inAuthGroup = segments[0] === "auth";

    if (!user && !inAuthGroup) router.replace("/auth/login");
    if (user && inAuthGroup) router.replace("/(tabs)");
  }, [user, ready, segments]);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}