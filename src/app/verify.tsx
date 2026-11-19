import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { adoptAccount, authRequest } from "../account";
import { BackButton, Button, Field, Screen, TextLink } from "../components/ui";
import { colors, font } from "../theme";

export default function Verify() {
  const params = useLocalSearchParams<{ email?: string; delivered?: string }>();
  const email = typeof params.email === "string" ? params.email : "";
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState(params.delivered === "0" ? "Email delivery isn't configured yet, so the code may not arrive." : "");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code.");
      return;
    }
    setBusy(true);
    const result = await authRequest("/api/auth/verify", { email, code });
    if (!result.user || !result.token) {
      setBusy(false);
      setError(result.error || "That code doesn't match.");
      return;
    }
    await adoptAccount(result.user, result.token);
    setBusy(false);
    router.replace("/register");
  }

  async function resend() {
    setError("");
    setBusy(true);
    const result = await authRequest("/api/auth/verify", { email, resend: true });
    setBusy(false);
    setNote(result.delivered ? `Sent another code to ${email}.` : "Email delivery isn't configured yet, so the code may not arrive.");
  }

  return (
    <Screen footer={<Button label={busy ? "Checking…" : "Confirm email"} onPress={() => void submit()} disabled={busy} />}>
      <View style={styles.page}>
        <BackButton onPress={() => router.replace("/create")} />
        <Image source={require("../../assets/wordmark-navy.webp")} style={styles.brand} contentFit="contain" accessibilityLabel="Sidewink" />
        <Text style={styles.title}>Confirm your email</Text>
        <Text style={styles.sub}>Enter the 6-digit code sent to {email || "your email"}.</Text>
        <Field
          value={code}
          onChangeText={(value) => setCode(value.replace(/[^0-9]/g, "").slice(0, 6))}
          placeholder="6-digit code"
          keyboardType="number-pad"
          inputMode="numeric"
          autoComplete="one-time-code"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {note ? <Text style={styles.note}>{note}</Text> : null}
        <TextLink label="Resend code" onPress={() => void resend()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  brand: { width: 112, height: 24.7, marginTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy, marginTop: 18 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 8, marginBottom: 16 },
  error: { fontFamily: font.sans, fontSize: 13, color: colors.red, marginTop: 10 },
  note: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 10 },
});
