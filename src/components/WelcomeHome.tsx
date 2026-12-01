import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { createElement } from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";

import { companions } from "../data";
import { colors, font } from "../theme";
import { Screen } from "./ui";

const face = require("../../assets/companions/mira-hero.webp") as number;
const mark = require("../../assets/wordmark.webp") as number;

const miraSrc = "/media/mira.webp";
const markSrc = "/media/wordmark.webp";

export function WelcomeHome() {
  return (
    <Screen
      wash={false}
      status="light"
      background="#142033"
      bleed={
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {Platform.OS === "web" ? (
            createElement("img", {
              src: miraSrc,
              alt: "",
              style: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" },
            })
          ) : (
            <Image source={companions[0].face} style={StyleSheet.absoluteFill} resizeMode="cover" />
          )}
          <LinearGradient
            colors={["rgba(20,32,51,0)", "rgba(20,32,51,0.02)", "rgba(16,24,40,0.62)"]}
            locations={[0, 0.52, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
      }
        footer={
        <View style={styles.footer}>
          {Platform.OS === "web" ? (
            <>
              {createElement("a", { href: "/create/", style: anchorStyle(true) }, "Get started")}
              {createElement("a", { href: "/sign-in/", style: anchorStyle(false) }, "Sign in")}
            </>
          ) : (
            <>
              <Link href="/create" style={styles.start}>
                <Text style={styles.startText}>Get started</Text>
              </Link>
              <Link href="/sign-in" style={styles.signIn}>
                <Text style={styles.signInText}>Sign in</Text>
              </Link>
            </>
          )}
        </View>
      }
    >
      <View style={styles.copy}>
        {Platform.OS === "web" ? (
          createElement("img", {
            src: markSrc,
            alt: "Sidewink",
            style: { width: 120, height: 27.3, marginBottom: 6, objectFit: "contain" },
          })
        ) : (
          <Image source={mark} style={styles.mark} resizeMode="contain" accessibilityLabel="Sidewink" />
        )}
        <Text style={styles.title}>Meet your companion.</Text>
      </View>
    </Screen>
  );
}

function anchorStyle(filled: boolean) {
  return {
    display: "flex",
    height: filled ? 54 : 44,
    borderRadius: filled ? 27 : 0,
    alignItems: "center",
    justifyContent: "center",
    background: filled ? "#ffffff" : "transparent",
    color: filled ? "#1B2744" : "#ffffff",
    textDecoration: "none",
    fontFamily: "Manrope, sans-serif",
    fontWeight: 600,
    fontSize: filled ? 16 : 15,
  };
}

const styles = StyleSheet.create({
  copy: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 24, paddingBottom: 18 },
  mark: { width: 120, height: 27.3, marginBottom: 6 },
  title: { fontFamily: font.serif, fontSize: 40, lineHeight: 44, color: colors.white, maxWidth: 280 },
  footer: { gap: 4 },
  start: {
    display: "flex",
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    textDecorationLine: "none",
  },
  startText: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  signIn: {
    display: "flex",
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    textDecorationLine: "none",
  },
  signInText: { fontFamily: font.sansSemi, fontSize: 15, color: colors.white },
});
