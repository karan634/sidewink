import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { adoptAccount, authRequest } from "../account";
import { setupHref } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export function DemoLogin() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setError("");
    setBusy(true);
    const result = await authRequest("/api/auth/demo", {});
    if (!result.user || !result.token) {
      setBusy(false);
      setError(result.error || "The demo isn't available right now.");
      return;
    }
    await adoptAccount(result.user, result.token);
    const next = useApp.getState();
    setBusy(false);
    router.replace(next.onboarded ? "/chat" : setupHref(next.setupStep));
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Try the demo"
        disabled={busy}
        onPress={() => void start()}
        style={({ pressed }) => [styles.button, pressed && styles.pressed, busy && styles.disabled]}
      >
        <Text style={styles.label}>{busy ? "Opening demo…" : "Try the demo"}</Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: "center",
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
  label: { fontFamily: font.sansMedium, fontSize: 13, color: colors.muted, textDecorationLine: "underline" },
  error: { fontFamily: font.sans, fontSize: 13, color: colors.red, marginTop: 6, textAlign: "center" },
});
