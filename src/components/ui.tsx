import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { ReactNode } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, font } from "../theme";

type ScreenProps = {
  children: ReactNode;
  footer?: ReactNode;
  bleed?: ReactNode;
  wash?: boolean;
  status?: "dark" | "light";
  background?: string;
  edges?: ("top" | "bottom" | "left" | "right")[];
};

export function Screen({
  children,
  footer,
  bleed,
  wash = true,
  status = "dark",
  background,
  edges = ["top", "bottom"],
}: ScreenProps) {
  const { width, height } = useWindowDimensions();
  const framed = Platform.OS === "web" && width >= 540;
  const phone = framed
    ? { width: 390, height: Math.min(Math.max(height - 36, 640), 844), borderRadius: 40 }
    : { flex: 1 as const, width: "100%" as const, minHeight: "100dvh" as const };

  return (
    <View style={[styles.desk, Platform.OS === "web" && styles.deskWeb, !framed && { backgroundColor: background ?? colors.bg }]}>
      <View style={[styles.phone, phone, framed && styles.phoneFrame, { backgroundColor: background ?? colors.bg }]}>
        {wash && !bleed ? (
          <LinearGradient
            colors={[colors.washTop, colors.washBottom, colors.washBottom]}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {bleed}
        <StatusBar style={status === "light" ? "light" : "dark"} />
        <SafeAreaView style={styles.safe} edges={edges}>
          <View style={styles.body}>{children}</View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </SafeAreaView>
      </View>
    </View>
  );
}

export function Button({
  label,
  onPress,
  tone = "navy",
  disabled,
}: {
  label: string;
  onPress: () => void;
  tone?: "navy" | "light";
  disabled?: boolean;
}) {
  const navy = tone === "navy";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        navy ? styles.buttonNavy : styles.buttonLight,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonText, { color: navy ? colors.white : colors.navy }]}>{label}</Text>
    </Pressable>
  );
}

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.linkHit}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

export function BackButton({ light, onPress }: { light?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={12}
      onPress={onPress ?? (() => router.back())}
      style={styles.back}
    >
      <Ionicons name="chevron-back" size={24} color={light ? colors.white : colors.navy} />
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.faint}
      nativeID={props.nativeID ?? slug(props.placeholder)}
      {...props}
      style={[styles.field, props.style, webOutline]}
    />
  );
}

export function Choice({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipOn]}
    >
      {selected ? <Ionicons name="checkmark" size={14} color={colors.white} /> : null}
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

const webOutline = Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : undefined;

function slug(value: TextInputProps["placeholder"]) {
  const text = typeof value === "string" ? value : "field";
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "field";
}

const styles = StyleSheet.create({
  desk: {
    flex: 1,
    backgroundColor: colors.desk,
    alignItems: "center",
    justifyContent: "center",
  },
  deskWeb: {
    minHeight: "100dvh",
  },
  phone: {
    overflow: "hidden",
    maxWidth: "100%",
  },
  phoneFrame: {
    shadowColor: "#1B2744",
    shadowOpacity: 0.12,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 18 },
  },
  safe: { flex: 1 },
  body: { flex: 1 },
  footer: { paddingHorizontal: 22, paddingBottom: 8, gap: 8 },
  button: {
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  buttonNavy: { backgroundColor: colors.navy },
  buttonLight: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
  },
  buttonText: { fontFamily: font.sansSemi, fontSize: 16 },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.4 },
  linkHit: { alignItems: "center", paddingVertical: 8 },
  link: { fontFamily: font.sansMedium, fontSize: 15, color: colors.muted },
  back: { width: 40, height: 40, alignItems: "flex-start", justifyContent: "center" },
  field: {
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    fontFamily: font.sans,
    fontSize: 16,
    color: colors.ink,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: colors.white,
    shadowColor: "#1B2744",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  chipOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { fontFamily: font.sansMedium, fontSize: 14, color: colors.navy },
  chipTextOn: { color: colors.white },
});
