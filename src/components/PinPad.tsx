import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, font } from "../theme";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

export function PinPad({
  title,
  subtitle,
  error,
  resetKey,
  onComplete,
}: {
  title: string;
  subtitle: string;
  error?: string;
  resetKey: number;
  onComplete: (pin: string) => void;
}) {
  const [digits, setDigits] = useState("");
  const [shown, setShown] = useState(error);
  const shake = useRef(new Animated.Value(0)).current;
  const complete = useRef(onComplete);
  complete.current = onComplete;

  useEffect(() => {
    setDigits("");
    setShown(error);
    if (!error) return;
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  }, [resetKey, error, shake]);

  useEffect(() => {
    if (digits.length === 6) complete.current(digits);
  }, [digits]);

  function press(key: string) {
    setShown("");
    if (key === "del") {
      setDigits((current) => current.slice(0, -1));
      return;
    }
    setDigits((current) => (current.length >= 6 ? current : current + key));
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>{subtitle}</Text>
      <Animated.View
        style={[styles.dots, { transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] }) }] }]}
        accessibilityLabel={`${digits.length} of 6 digits`}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <View key={index} style={[styles.dot, index < digits.length && styles.dotOn]} />
        ))}
      </Animated.View>
      <View style={styles.pillSlot}>
        {shown ? (
          <View style={styles.pill} accessibilityLiveRegion="polite">
            <Text style={styles.pillText}>{shown}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.grid}>
        {keys.map((key) =>
          key === "" ? (
            <View key="spacer" style={styles.key} />
          ) : (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === "del" ? "Delete" : key}
              onPress={() => press(key)}
              style={({ pressed }) => [styles.key, styles.keyOn, pressed && styles.pressed]}
            >
              {key === "del" ? (
                <Ionicons name="backspace-outline" size={22} color={colors.navy} />
              ) : (
                <Text style={styles.keyText}>{key}</Text>
              )}
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center" },
  title: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.navy, textAlign: "center" },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, textAlign: "center", marginTop: 8 },
  dots: { flexDirection: "row", gap: 12, marginTop: 22 },
  pillSlot: { height: 32, marginTop: 16, marginBottom: 18, alignItems: "center", justifyContent: "center" },
  pill: { height: 28, paddingHorizontal: 12, borderRadius: 14, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  pillText: { fontFamily: font.sansSemi, fontSize: 13, color: colors.white },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: colors.navy },
  dotOn: { backgroundColor: colors.navy },
  grid: { width: 264, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  key: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  keyOn: { backgroundColor: colors.white },
  keyText: { fontFamily: font.sansSemi, fontSize: 26, color: colors.navy },
  pressed: { opacity: 0.7 },
});
