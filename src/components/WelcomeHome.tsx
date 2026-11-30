import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { createElement } from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";

import { companions } from "../data";
import { colors, font } from "../theme";
import { Screen } from "./ui";

const face = require("../../assets/companions/mira-hero.webp") as { uri?: string } | number;
const mark = require("../../assets/wordmark.webp") as { uri?: string } | number;

function assetUri(asset: { uri?: string } | number) {
  return typeof asset === "object" && asset.uri ? asset.uri : "";
}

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
              src: assetUri(face),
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
          <Link href="/create" style={styles.start}>
            <Text style={styles.startText}>Get started</Text>
          </Link>
          <Link href="/sign-in" style={styles.signIn}>
            <Text style={styles.signInText}>Sign in</Text>
          </Link>
        </View>
      }
    >
      <View style={styles.copy}>
        {Platform.OS === "web" ? (
          createElement("img", {
            src: assetUri(mark),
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

const styles = StyleSheet.create({
  copy: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 24, paddingBottom: 18 },
  mark: { width: 120, height: 27.3, marginBottom: 6 },
  title: { fontFamily: font.serif, fontSize: 40, lineHeight: 44, color: colors.white, maxWidth: 280 },
  footer: { gap: 4 },
  start: {
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
    textDecorationLine: "none",
  },
  startText: { fontFamily: font.sansSemi, fontSize: 16, lineHeight: 54, color: colors.navy, textAlign: "center" },
  signIn: { height: 44, alignItems: "center", justifyContent: "center", textDecorationLine: "none" },
  signInText: { fontFamily: font.sansSemi, fontSize: 15, lineHeight: 44, color: colors.white, textAlign: "center" },
});
