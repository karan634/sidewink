import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Button, Screen } from "../components/ui";
import { companions } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Companion() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const companionId = useApp((state) => state.companionId);
  const chooseCompanion = useApp((state) => state.chooseCompanion);
  const index = Math.max(0, companions.findIndex((item) => item.id === companionId));
  const current = companions[index] ?? companions[0];

  function step(direction: number) {
    const next = companions[(index + direction + companions.length) % companions.length];
    chooseCompanion(next.id);
  }

  return (
    <Screen
      footer={
        <Button
          label={params.edit === "1" ? "Save" : "Continue"}
          onPress={() => (params.edit === "1" ? router.back() : router.push("/outfit"))}
        />
      }
    >
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Choose your companion</Text>
        <Text style={styles.sub}>Pick the AI companion you'd like to chat with.</Text>
        <View style={styles.card}>
          <Image source={current.hero} style={styles.photo} contentFit="cover" contentPosition="top" />
          <LinearGradient colors={["transparent", "rgba(12,18,32,0.82)"]} style={styles.fade} />
          <View style={styles.overlay}>
            <Pressable accessibilityLabel="Previous companion" onPress={() => step(-1)} hitSlop={8}>
              <Ionicons name="chevron-back" size={26} color={colors.white} />
            </Pressable>
            <View style={styles.identity}>
              <Text style={styles.kicker}>AI companion</Text>
              <Text style={styles.name}>{current.name}</Text>
            </View>
            <Pressable accessibilityLabel="Next companion" onPress={() => step(1)} hitSlop={8}>
              <Ionicons name="chevron-forward" size={26} color={colors.white} />
            </Pressable>
          </View>
        </View>
        <Text style={styles.line}>{current.line}</Text>
        <View style={styles.thumbs}>
          {companions.map((item) => (
            <Pressable key={item.id} onPress={() => chooseCompanion(item.id)} style={[styles.thumb, item.id === current.id && styles.thumbOn]}>
              <Image source={item.hero} style={styles.thumbImage} contentFit="cover" contentPosition="top" />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 12 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 16 },
  card: { height: 430, borderRadius: 28, overflow: "hidden", backgroundColor: colors.navy },
  photo: { width: "100%", height: "100%" },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 160 },
  overlay: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  identity: { alignItems: "center" },
  kicker: { fontFamily: font.sans, fontSize: 13, color: "rgba(255,255,255,0.8)" },
  name: { fontFamily: font.serif, fontSize: 32, color: colors.white },
  line: { fontFamily: font.sans, fontSize: 14, color: colors.muted, textAlign: "center", marginTop: 14 },
  thumbs: { flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 14 },
  thumb: { width: 54, height: 54, borderRadius: 27, overflow: "hidden", borderWidth: 2, borderColor: "transparent" },
  thumbOn: { borderColor: colors.navy },
  thumbImage: { width: "100%", height: "100%" },
});
