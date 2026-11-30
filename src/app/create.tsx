import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";

import { authRequest } from "../account";
import { DemoLogin } from "../components/DemoLogin";
import { SocialAuth } from "../components/SocialAuth";
import { BackButton, Button, Field, Screen, TextLink } from "../components/ui";
import { colors, font } from "../theme";

export default function CreateAccount() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    if (!email.includes("@") || !email.includes(".")) {
      setError("Enter a valid email.");
      return;
    }
    if (password.trim().length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setBusy(true);
    const result = await authRequest("/api/auth/signup", { email, password });
    setBusy(false);
    if (result.error || !result.ok) {
      setError(result.error || "Can't reach Sidewink right now.");
      return;
    }
    router.push({ pathname: "/verify", params: { email: email.trim().toLowerCase(), mail: result.mail ?? "" } });
  }

  return (
    <Screen footer={<Button label={busy ? "Creating account…" : "Create account"} onPress={() => void submit()} disabled={busy} />}>
      <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <BackButton onPress={() => router.replace("/welcome")} />
        <Image source={require("../../assets/wordmark-navy.webp")} style={styles.brand} contentFit="contain" accessibilityLabel="Sidewink" />
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.sub}>Use Apple or Google, or an email and password. Email signup sends a 6-digit confirmation code.</Text>
        <SocialAuth intent="signup" />
        <DemoLogin />
        <Text style={styles.label}>Email</Text>
        <Field
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          inputMode="email"
        />
        <Text style={styles.label}>Password</Text>
        <Field
          value={password}
          onChangeText={setPassword}
          placeholder="At least 8 characters"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TextLink label="Already have an account? Sign in" onPress={() => router.replace("/sign-in")} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 12 },
  brand: { width: 112, height: 24.7, marginTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy, marginTop: 18 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 8, marginBottom: 8 },
  label: { fontFamily: font.sansSemi, fontSize: 13, color: colors.navy, marginTop: 16, marginBottom: 8 },
  error: { fontFamily: font.sans, fontSize: 13, color: colors.red, marginTop: 10 },
});
