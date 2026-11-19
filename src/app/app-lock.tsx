import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { PinPad } from "../components/PinPad";
import { BackButton, Button, Screen } from "../components/ui";
import { biometricSupport, createPinSecret, pinMatches, unlockBiometric, type LockMethod } from "../lock";
import { useApp } from "../store";
import { colors, font } from "../theme";

type Phase = "choose" | "enter" | "confirm" | "disable";

export default function AppLock() {
  const method = useApp((state) => state.lockMethod);
  const pinHash = useApp((state) => state.pinHash);
  const pinSalt = useApp((state) => state.pinSalt);
  const enableLock = useApp((state) => state.enableLock);
  const disableLock = useApp((state) => state.disableLock);
  const [support, setSupport] = useState({ face: false, finger: false });
  const [phase, setPhase] = useState<Phase>("choose");
  const [error, setError] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const first = useRef("");

  useEffect(() => {
    let live = true;
    biometricSupport().then((next) => {
      if (live) setSupport(next);
    });
    return () => {
      live = false;
    };
  }, []);

  function beginPin() {
    first.current = "";
    setError("");
    setPhase("enter");
    setResetKey((value) => value + 1);
  }

  async function chooseBiometric(kind: "face" | "finger") {
    if (!support[kind]) return;
    const ok = await unlockBiometric(kind);
    if (!ok) {
      setError(kind === "face" ? "Face ID didn't confirm." : "The fingerprint didn't confirm.");
      return;
    }
    enableLock(kind);
    setError("");
    setPhase("choose");
  }

  async function onPin(pin: string) {
    if (phase === "enter") {
      first.current = pin;
      setError("");
      setPhase("confirm");
      setResetKey((value) => value + 1);
      return;
    }
    if (phase === "confirm") {
      if (pin !== first.current) {
        first.current = "";
        setPhase("enter");
        setError("Those don't match. Once more.");
        setResetKey((value) => value + 1);
        return;
      }
      const secret = await createPinSecret(pin);
      enableLock("pin", secret);
      router.back();
      return;
    }
    const ok = await pinMatches(pin, pinSalt, pinHash);
    if (!ok) {
      setError("That isn't the one.");
      setResetKey((value) => value + 1);
      return;
    }
    disableLock();
    setPhase("choose");
    setError("");
  }

  async function turnOff() {
    if (method === "pin") {
      setError("");
      setPhase("disable");
      setResetKey((value) => value + 1);
      return;
    }
    if (method === "face" || method === "finger") {
      const ok = await unlockBiometric(method);
      if (!ok) {
        setError(method === "face" ? "Face ID didn't confirm." : "The fingerprint didn't confirm.");
        return;
      }
    }
    disableLock();
  }

  const padTitle = phase === "confirm" ? "Confirm your PIN" : phase === "disable" ? "Enter your PIN" : "Choose a PIN";
  const padSub =
    phase === "confirm"
      ? "Type the same six digits again."
      : phase === "disable"
        ? "This turns the lock off."
        : "Six digits. Sidewink will ask for them when you come back.";

  return (
    <Screen>
      <View style={styles.page}>
        <BackButton onPress={() => (phase === "choose" ? router.back() : setPhase("choose"))} />
        {phase === "choose" ? (
          <>
            <Text style={styles.title}>App lock</Text>
            <Text style={styles.sub}>Face ID, a fingerprint, or a 6-digit PIN.</Text>
            <View style={styles.list}>
              <Option
                icon="scan-outline"
                title="Face ID"
                detail={support.face ? "Look at the phone to open Sidewink." : "This phone doesn't have Face ID."}
                selected={method === "face"}
                disabled={!support.face}
                onPress={() => chooseBiometric("face")}
              />
              <Option
                icon="finger-print"
                title="Fingerprint"
                detail={support.finger ? "Use the fingerprint sensor." : "This phone doesn't have a fingerprint sensor."}
                selected={method === "finger"}
                disabled={!support.finger}
                onPress={() => chooseBiometric("finger")}
              />
              <Option
                icon="keypad-outline"
                title="6-digit PIN"
                detail="A code only you know."
                selected={method === "pin"}
                onPress={beginPin}
              />
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {method ? (
              <View style={styles.off}>
                <Button tone="light" label="Turn off" onPress={turnOff} />
              </View>
            ) : null}
          </>
        ) : (
          <View style={styles.pad}>
            <PinPad title={padTitle} subtitle={padSub} error={error} resetKey={resetKey} onComplete={onPin} />
          </View>
        )}
      </View>
    </Screen>
  );
}

function Option({
  icon,
  title,
  detail,
  selected,
  disabled,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  detail: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.option, selected && styles.optionOn, disabled && styles.optionOff]}
    >
      <View style={styles.icon}>
        <Ionicons name={icon} size={18} color={colors.navy} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionDetail}>{detail}</Text>
      </View>
      {selected ? <Ionicons name="checkmark" size={18} color={colors.navy} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, color: colors.navy, marginTop: 8 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 16 },
  list: { gap: 10 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  optionOn: { borderColor: colors.navy },
  optionOff: { opacity: 0.45 },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.icon,
    alignItems: "center",
    justifyContent: "center",
  },
  optionTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  optionDetail: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 2 },
  error: { marginTop: 14, fontFamily: font.sansMedium, fontSize: 13, color: colors.red },
  off: { marginTop: 18 },
  pad: { flex: 1, justifyContent: "center", paddingBottom: 24 },
});
