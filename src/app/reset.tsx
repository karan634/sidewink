import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { adoptAccount, authRequest } from "../account";
import { BackButton, Button, Field, Screen } from "../components/ui";
import { setupHref } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Reset() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(typeof params.email === "string" ? params.email : "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function requestCode() {
    setError("");
    if (!email.includes("@")) {
      setError("Enter the email on the account.");
      return;
    }
    setBusy(true);
    const result = await authRequest("/api/auth/reset", { email });
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSent(true);
    setNote(result.delivered ? `If an account exists, a code is on its way to ${email.trim().toLowerCase()}.` : "If an account exists, a code was created. Email delivery isn't configured yet, so it may not arrive.");
  }

  async function confirm() {
    setError("");
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code.");
      return;
    }
    if (password.trim().length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setBusy(true);
    const result = await authRequest("/api/auth/reset", { email, code, password });
    if (!result.user || !result.token) {
      setBusy(false);
      setError(result.error || "That code doesn't match.");
      return;
    }
    await adoptAccount(result.user, result.token);
    const next = useApp.getState();
    setBusy(false);
    router.replace(next.onboarded ? "/chat" : setupHref(next.setupStep));
  }

  return (
    <Screen
      footer={
        <Button
          label={busy ? "Sending…" : sent ? "Save password" : "Send reset code"}
          onPress={() => void (sent ? confirm() : requestCode())}
          disabled={busy}
        />
      }
    >
      <View style={styles.page}>
        <BackButton onPress={() => router.replace("/sign-in")} />
        <Image source={require("../../assets/wordmark-navy.webp")} style={styles.brand} contentFit="contain" accessibilityLabel="Sidewink" />
        <Text style={styles.title}>Reset password</Text>
        <Text style={styles.sub}>We'll send a 6-digit code, then you can choose a new password.</Text>
        <Text style={styles.label}>Email</Text>
        <Field
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          editable={!sent}
        />
        {sent ? (
          <>
            <Text style={styles.label}>Code</Text>
            <Field
              value={code}
              onChangeText={(value) => setCode(value.replace(/[^0-9]/g, "").slice(0, 6))}
              placeholder="6-digit code"
              keyboardType="number-pad"
              inputMode="numeric"
            />
            <Text style={styles.label}>New password</Text>
            <Field
              value={password}
              onChangeText={setPassword}
              placeholder="At least 8 characters"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
            />
          </>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  brand: { width: 112, height: 24.7, marginTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy, marginTop: 18 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 8, marginBottom: 8 },
  label: { fontFamily: font.sansSemi, fontSize: 13, color: colors.navy, marginTop: 16, marginBottom: 8 },
  error: { fontFamily: font.sans, fontSize: 13, color: colors.red, marginTop: 10 },
  note: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 10 },
});
