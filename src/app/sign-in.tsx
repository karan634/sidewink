import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, Field, Screen, TextLink } from "../components/ui";
import { Provider } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function SignIn() {
  const signIn = useApp((state) => state.signIn);
  const onboarded = useApp((state) => state.onboarded);
  const [emailOpen, setEmailOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function enter(input: { userName?: string; email?: string; provider: Provider }) {
    signIn(input);
    if (onboarded || useApp.getState().onboarded) {
      router.replace("/chat");
      return;
    }
    router.push("/interests");
  }

  function submitEmail() {
    if (name.trim().length < 2) {
      setError("Add the name they should use.");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError("Add an email so this device can keep you signed in.");
      return;
    }
    enter({ userName: name, email, provider: "email" });
  }

  return (
    <Screen wash>
      <View style={styles.page}>
        <Text style={styles.brand}>Sidewink</Text>
        <Text style={styles.sub}>Sign in to continue</Text>
        <View style={styles.stack}>
          <AuthButton icon="mail-outline" label="Continue with Email" onPress={() => setEmailOpen(true)} />
          <AuthButton icon="logo-apple" label="Continue with Apple" onPress={() => enter({ provider: "apple" })} />
          <AuthButton icon="logo-google" label="Continue with Google" onPress={() => enter({ provider: "google" })} />
        </View>
        <Text style={styles.note}>On this device only. Apple and Google are a demo sign-in.</Text>
      </View>
      {emailOpen ? (
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>What should we call you?</Text>
            <Field value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
            <Field
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button label="Continue" onPress={submitEmail} />
            <TextLink label="Cancel" onPress={() => setEmailOpen(false)} />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

function AuthButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.auth, pressed && { opacity: 0.9 }]}>
      <Ionicons name={icon} size={18} color={colors.navy} style={styles.authIcon} />
      <Text style={styles.authLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 24, paddingTop: 72 },
  brand: { fontFamily: font.sansSemi, fontSize: 36, color: colors.navy, textAlign: "center" },
  sub: { fontFamily: font.sans, fontSize: 16, color: colors.muted, textAlign: "center", marginTop: 8 },
  stack: { marginTop: 56, gap: 12 },
  note: {
    marginTop: 22,
    textAlign: "center",
    fontFamily: font.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.faint,
  },
  auth: {
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.white,
    justifyContent: "center",
    shadowColor: "#1B2744",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  authIcon: { position: "absolute", left: 20 },
  authLabel: { textAlign: "center", fontFamily: font.sansSemi, fontSize: 15, color: colors.navy },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(20, 28, 48, 0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    gap: 12,
  },
  sheetTitle: { fontFamily: font.serif, fontSize: 30, color: colors.navy, marginBottom: 4 },
  error: { fontFamily: font.sans, color: colors.red, fontSize: 13 },
});
