import {
  Newsreader_500Medium,
  Newsreader_600SemiBold,
} from "@expo-google-fonts/newsreader";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import { router, Stack, useGlobalSearchParams, useSegments } from "expo-router";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { AppState, Platform, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { restoreSession } from "../account";
import { LockGate } from "../components/LockGate";
import { setupHref } from "../data";
import { colors } from "../theme";
import { useApp } from "../store";

const APP = new Set([
  "chat",
  "call",
  "profile",
  "voice",
  "memories",
  "memory-form",
  "plus",
  "settings",
  "account",
  "notifications",
  "display",
  "privacy",
  "app-lock",
]);

const ONBOARD = new Set(["interests", "companion", "outfit", "name", "vibe"]);
const OPEN = new Set(["welcome", "sign-in", "create", "verify", "reset"]);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Newsreader_500Medium,
    Newsreader_600SemiBold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setOpened(true), 1200);
    return () => clearTimeout(id);
  }, []);
  const ready = fontsLoaded || fontError != null || opened;
  const hydrated = useApp((state) => state.hydrated);
  const lockMethod = useApp((state) => state.lockMethod);
  const unlocked = useApp((state) => state.unlocked);
  const signedIn = useApp((state) => state.signedIn);
  const onboarded = useApp((state) => state.onboarded);
  const setupStep = useApp((state) => state.setupStep);
  const ensureDay = useApp((state) => state.ensureDay);
  const segments = useSegments();
  const params = useGlobalSearchParams<{ edit?: string }>();

  useEffect(() => {
    void restoreSession();
  }, []);

  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.body.style.background = colors.desk;
      document.body.style.margin = "0";
    }
  }, []);

  useEffect(() => {
    if (hydrated) ensureDay();
  }, [hydrated, ensureDay]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "background") useApp.getState().lockNow();
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!hydrated || !ready) return;
    const top = segments[0] ?? "";
    if (!top || top === "index") return;
    const editing = params.edit === "1";
    if (!signedIn && !OPEN.has(top)) {
      router.replace("/welcome");
      return;
    }
    if (signedIn && !onboarded && (APP.has(top) || OPEN.has(top))) {
      router.replace(setupHref(setupStep));
      return;
    }
    if (signedIn && onboarded && (OPEN.has(top) || top === "register" || (ONBOARD.has(top) && !editing))) {
      router.replace("/chat");
    }
  }, [hydrated, ready, signedIn, onboarded, setupStep, segments, params.edit]);

  if (!ready || !hydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.washTop, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontFamily: "Georgia, serif", fontSize: 36, color: colors.navy }}>Sidewink</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />
        {lockMethod && !unlocked ? <LockGate /> : null}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
