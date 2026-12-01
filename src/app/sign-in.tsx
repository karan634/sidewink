import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { adoptAccount, authRequest } from "../account";
import { SocialAuth } from "../components/SocialAuth";
import { BackButton, Button, Field, Screen, TextLink } from "../components/ui";
import { setupHref } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    setBusy(true);
    const result = await authRequest("/api/auth/signin", { email, password });
    if (result.status === 403) {
      setBusy(false);
      router.push({ pathname: "/verify", params: { email: email.trim().toLowerCase(), mail: result.mail ?? "" } });
      return;
    }
    if (!result.user || !result.token) {
      setBusy(false);
      setError(result.error || "That email and password don't match.");
      return;
    }
    await adoptAccount(result.user, result.token);
    const next = useApp.getState();
    setBusy(false);
    router.replace(next.onboarded ? "/chat" : setupHref(next.setupStep));
  }

  async function bypass() {
    setError("");
    setBusy(true);
    const result = await authRequest("/api/auth/bypass", {});
    if (!result.user || !result.token) {
      setBusy(false);
      setError(result.error || "The test sign-in isn't available right now.");
      return;
    }
    await adoptAccount(result.user, result.token);
    const next = useApp.getState();
    setBusy(false);
    router.replace(next.onboarded ? "/chat" : setupHref(next.setupStep));
  }

  return (
    <Screen footer={<Button label={busy ? "Signing in…" : "Sign in"} onPress={() => void submit()} disabled={busy} />}>
      <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <BackButton onPress={() => router.replace("/welcome")} />
        <Image source={require("../../assets/wordmark-navy.webp")} style={styles.brand} contentFit="contain" accessibilityLabel="Sidewink" />
        <Text style={styles.title}>Sign in</Text>
        <Text style={styles.sub}>Use Apple, Google, or the email and password for your account.</Text>
        <SocialAuth intent="signin" />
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
          placeholder="Password"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TextLink label="Forgot password" onPress={() => router.push({ pathname: "/reset", params: { email: email.trim().toLowerCase() } })} />
        <TextLink label="Create an account" onPress={() => router.replace("/create")} />
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => void bypass()} style={styles.bypass}>
          <Text style={styles.bypassText}>Bypass sign in</Text>
        </Pressable>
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
  bypass: {
    alignSelf: "center",
    marginTop: 16,
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  bypassText: { fontFamily: font.sansMedium, fontSize: 12, color: colors.muted },
});
