import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { apiOrigin } from "../session";
import { colors, font } from "../theme";

export function SocialAuth({ intent }: { intent: "signin" | "signup" }) {
  const params = useLocalSearchParams<{ oauth?: string }>();
  const [error, setError] = useState("");
  const note = error || socialNote(typeof params.oauth === "string" ? params.oauth : "");
  const verb = intent === "signup" ? "Sign up" : "Sign in";

  function start(provider: "apple" | "google") {
    const path = `/api/auth/${provider}/start?intent=${intent}`;
    if (Platform.OS === "web") {
      window.location.assign(path);
      return;
    }
    const origin = apiOrigin();
    if (!origin) {
      setError("Open Sidewink in the browser to use Apple or Google.");
      return;
    }
    void Linking.openURL(`${origin}${path}`);
  }

  return (
    <View style={styles.wrap}>
      <Pressable accessibilityRole="button" onPress={() => start("apple")} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Ionicons name="logo-apple" size={18} color={colors.navy} />
        <Text style={styles.label}>{verb} with Apple</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => start("google")} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Ionicons name="logo-google" size={16} color={colors.navy} />
        <Text style={styles.label}>{verb} with Google</Text>
      </Pressable>
      {note ? <Text style={styles.note}>{note}</Text> : null}
      <View style={styles.or}>
        <View style={styles.rule} />
        <Text style={styles.orText}>or</Text>
        <View style={styles.rule} />
      </View>
    </View>
  );
}

function socialNote(code: string) {
  if (code === "apple-missing") return "Apple sign-in is not connected on the server yet.";
  if (code === "google-missing") return "Google sign-in is not connected on the server yet.";
  if (code === "cancelled") return "Sign-in was cancelled.";
  if (code === "slow") return "Too many attempts. Wait a minute.";
  if (code === "taken") return "That email already has an account. Sign in with your password and confirm it first.";
  if (code === "unconfirmed") return "That account's email isn't confirmed with Apple or Google.";
  if (code === "failed") return "That sign-in could not be confirmed. You can try again.";
  return "";
}

const styles = StyleSheet.create({
  wrap: { marginTop: 18, gap: 10 },
  button: {
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  pressed: { opacity: 0.88 },
  label: { fontFamily: font.sansSemi, fontSize: 15, color: colors.navy },
  note: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.red },
  or: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  rule: { flex: 1, height: 1, backgroundColor: colors.line },
  orText: { fontFamily: font.sans, fontSize: 13, color: colors.muted },
});
