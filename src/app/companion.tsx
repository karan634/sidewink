import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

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
      <View style={styles.page}>
        <Text style={styles.title}>Choose your companion</Text>
        <Text style={styles.sub}>Pick the AI companion you'd like to chat with.</Text>
        <View style={styles.card}>
          <Image source={current.hero} style={styles.photo} contentFit="cover" contentPosition="top" />
          <LinearGradient colors={["transparent", "rgba(12,18,32,0.72)"]} style={styles.fade} />
          <View style={styles.overlay}>
            <Pressable accessibilityLabel="Previous companion" onPress={() => step(-1)} hitSlop={8}>
              <Ionicons name="chevron-back" size={28} color={colors.white} />
            </Pressable>
            <View style={styles.identity}>
              <Text style={styles.kicker}>AI companion</Text>
              <Text style={styles.name}>{current.name}</Text>
            </View>
            <Pressable accessibilityLabel="Next companion" onPress={() => step(1)} hitSlop={8}>
              <Ionicons name="chevron-forward" size={28} color={colors.white} />
            </Pressable>
          </View>
          <View style={styles.thumbs}>
            {companions.map((item) => (
              <Pressable key={item.id} onPress={() => chooseCompanion(item.id)} style={[styles.thumb, item.id === current.id && styles.thumbOn]}>
                <Image source={item.hero} style={styles.thumbImage} contentFit="cover" contentPosition="top" />
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8, paddingBottom: 8 },
  title: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.navy },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 6, marginBottom: 14 },
  card: { flex: 1, borderRadius: 28, overflow: "hidden", backgroundColor: colors.navy },
  photo: { width: "100%", height: "100%" },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 210 },
  overlay: {
    position: "absolute",
    left: 8,
    right: 8,
    bottom: 86,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  identity: { alignItems: "center" },
  kicker: { fontFamily: font.sans, fontSize: 13, color: "rgba(255,255,255,0.82)" },
  name: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.white },
  thumbs: { position: "absolute", left: 0, right: 0, bottom: 16, flexDirection: "row", justifyContent: "center", gap: 10 },
  thumb: { width: 52, height: 52, borderRadius: 26, overflow: "hidden", borderWidth: 2, borderColor: "rgba(255,255,255,0.7)" },
  thumbOn: { borderColor: colors.white },
  thumbImage: { width: "100%", height: "100%" },
});
