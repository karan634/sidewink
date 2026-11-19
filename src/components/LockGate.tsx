import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { pinMatches, unlockBiometric, type LockMethod } from "../lock";
import { useApp } from "../store";
import { colors, font } from "../theme";
import { PinPad } from "./PinPad";
import { Screen } from "./ui";

export function LockGate() {
  const method = useApp((state) => state.lockMethod);
  const pinHash = useApp((state) => state.pinHash);
  const pinSalt = useApp((state) => state.pinSalt);
  const unlock = useApp((state) => state.unlock);
  const [error, setError] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (method === "face" || method === "finger") void scan(method);
    // Ask once when the gate appears. A cancelled prompt leaves the button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [method]);

  async function scan(kind: "face" | "finger") {
    if (busy) return;
    setBusy(true);
    const ok = await unlockBiometric(kind);
    setBusy(false);
    if (ok) unlock();
    else setError(kind === "face" ? "Face ID didn't unlock Sidewink." : "The fingerprint didn't unlock Sidewink.");
  }

  async function onPin(pin: string) {
    const ok = await pinMatches(pin, pinSalt, pinHash);
    if (ok) {
      unlock();
      return;
    }
    setError("That isn't the one.");
    setResetKey((value) => value + 1);
  }

  return (
    <View style={styles.cover}>
      <Screen>
        <View style={styles.page}>
          {method === "pin" ? (
            <PinPad
              title="Enter your PIN"
              subtitle="Six digits to open Sidewink."
              error={error}
              resetKey={resetKey}
              onComplete={onPin}
            />
          ) : (
            <BiometricPrompt method={method} error={error} busy={busy} onPress={() => method && scan(method)} />
          )}
        </View>
      </Screen>
    </View>
  );
}

function BiometricPrompt({
  method,
  error,
  busy,
  onPress,
}: {
  method: LockMethod;
  error: string;
  busy: boolean;
  onPress: () => void;
}) {
  const face = method === "face";
  return (
    <View style={styles.bio}>
      <Text style={styles.title}>{face ? "Face ID" : "Fingerprint"}</Text>
      <Text style={styles.sub}>{face ? "Look at the phone to open Sidewink." : "Use the fingerprint sensor to open Sidewink."}</Text>
      <Pressable accessibilityRole="button" disabled={busy} onPress={onPress} style={styles.bioButton}>
        <Text style={styles.bioLabel}>{busy ? "Checking…" : face ? "Unlock with Face ID" : "Unlock with fingerprint"}</Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, zIndex: 20 },
  page: { flex: 1, justifyContent: "center", paddingHorizontal: 22 },
  bio: { alignItems: "center" },
  title: { fontFamily: font.serif, fontSize: 32, color: colors.navy },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, textAlign: "center", marginTop: 8 },
  bioButton: {
    marginTop: 28,
    height: 54,
    borderRadius: 27,
    paddingHorizontal: 22,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  bioLabel: { fontFamily: font.sansSemi, fontSize: 16, color: colors.white },
  error: { marginTop: 14, fontFamily: font.sansMedium, fontSize: 13, color: colors.red, textAlign: "center" },
});
