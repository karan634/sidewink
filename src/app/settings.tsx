import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BackButton, Screen } from "../components/ui";
import { useApp } from "../store";
import { colors, font } from "../theme";

const rows: { href: "/account" | "/notifications" | "/display" | "/privacy" | "/app-lock" | "/plus"; icon: keyof typeof Ionicons.glyphMap; title: string; detail: string }[] = [
  { href: "/account", icon: "person-outline", title: "Account", detail: "Manage your account and sign-in." },
  { href: "/notifications", icon: "notifications-outline", title: "Notifications", detail: "Choose when and how to hear from them." },
  { href: "/display", icon: "image-outline", title: "Companion display", detail: "Choose when and how they look and appear." },
  { href: "/privacy", icon: "lock-closed-outline", title: "Privacy", detail: "Control your data and conversation." },
  { href: "/app-lock", icon: "key-outline", title: "App lock", detail: "Face ID, fingerprint, or a 6-digit PIN." },
  { href: "/plus", icon: "sparkles-outline", title: "Sidewink Plus", detail: "Longer chats, pictures, and a daily call." },
];

export default function Settings() {
  const name = useApp((state) => state.companionName);
  const lockMethod = useApp((state) => state.lockMethod);
  const resetSetup = useApp((state) => state.resetSetup);
  const [confirming, setConfirming] = useState(false);

  function reset() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    resetSetup();
    router.replace("/welcome");
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page}>
        <BackButton />
        <Text style={styles.title}>Settings</Text>
        <View style={styles.list}>
          {rows.map((row) => (
            <Pressable key={row.href} accessibilityRole="button" onPress={() => router.push(row.href)} style={styles.row}>
              <View style={styles.icon}>
                <Ionicons name={row.icon} size={18} color={colors.navy} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{row.title}</Text>
                <Text style={styles.rowDetail}>
                  {row.href === "/notifications"
                    ? `Choose when and how to hear from ${name}.`
                    : row.href === "/app-lock"
                      ? lockDetail(lockMethod)
                      : row.detail}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.faint} />
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" onPress={reset} style={styles.row}>
            <View style={styles.icon}>
              <Ionicons name="refresh-outline" size={18} color={colors.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{confirming ? "Reset now" : "Reset setup"}</Text>
              <Text style={styles.rowDetail}>
                {confirming
                  ? "This clears the chat and companion on this device."
                  : "See the welcome and setup again."}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.faint} />
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

function lockDetail(method: "" | "face" | "finger" | "pin") {
  if (method === "pin") return "On · 6-digit PIN.";
  if (method === "face") return "On · Face ID.";
  if (method === "finger") return "On · Fingerprint.";
  return "Face ID, fingerprint, or a 6-digit PIN.";
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 24 },
  title: { fontFamily: font.serif, fontSize: 34, color: colors.navy, marginTop: 8, marginBottom: 18 },
  list: { gap: 10 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.icon,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  rowDetail: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 2 },
});
