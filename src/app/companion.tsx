import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Screen } from "../components/ui";
import { companionById, companionsByGender, type CompanionGender } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Companion() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const editing = params.edit === "1";
  const companionId = useApp((state) => state.companionId);
  const chooseCompanion = useApp((state) => state.chooseCompanion);
  const markStep = useApp((state) => state.markStep);
  const selected = companionById(companionId);
  const [tab, setTab] = useState<CompanionGender>(selected.gender);
  const [picked, setPicked] = useState<Partial<Record<CompanionGender, string>>>({
    [selected.gender]: selected.id,
  });
  const faces = companionsByGender(tab);
  const shown = (selected.gender === tab ? selected : faces[0]) ?? selected;

  function selectTab(gender: CompanionGender) {
    setTab(gender);
    const group = companionsByGender(gender);
    const next = group.find((item) => item.id === picked[gender]) ?? group[0];
    if (next) chooseCompanion(next.id);
  }

  function choose(id: string) {
    setPicked((current) => ({ ...current, [tab]: id }));
    chooseCompanion(id);
  }

  function next() {
    if (editing) {
      router.back();
      return;
    }
    markStep("look");
    router.push("/outfit");
  }

  return (
    <Screen>
      <View style={styles.page}>
        <View>
          <BackButton onPress={() => (editing ? router.back() : router.replace("/register"))} />
          <Text style={styles.title}>Choose your companion</Text>
          <View style={styles.tabs}>
            {(["female", "male"] as CompanionGender[]).map((gender) => {
              const on = tab === gender;
              return (
                <Pressable
                  key={gender}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => selectTab(gender)}
                  style={[styles.tab, on && styles.tabOn]}
                >
                  <Text style={[styles.tabText, on && styles.tabTextOn]}>{gender === "female" ? "Female" : "Male"}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.intro}>
            A little company. A deeper connection.{"\n"}
            Choose someone you feel comfortable being yourself with.
          </Text>
        </View>
        <View style={styles.card}>
          <Image source={shown.face} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
          <LinearGradient colors={["transparent", "rgba(12,18,32,0.78)"]} style={styles.fade} />
          <View style={styles.caption}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.faces}>
              {faces.map((item) => {
                const on = item.id === shown.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityLabel={item.name}
                    accessibilityState={{ selected: on }}
                    onPress={() => choose(item.id)}
                    style={[styles.face, on && styles.faceOn]}
                  >
                    <Image source={item.face} style={styles.faceImage} contentFit="cover" contentPosition="top" />
                  </Pressable>
                );
              })}
            </ScrollView>
            <Text style={styles.name}>{shown.name}</Text>
            <Text style={styles.line}>{shown.line}</Text>
          </View>
        </View>
        <View style={styles.footer}>
          <Button label={editing ? "Save" : "Continue"} onPress={next} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: 0, paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.navy, marginTop: 4 },
  tabs: { flexDirection: "row", gap: 10, marginTop: 16 },
  intro: { fontFamily: font.sans, fontSize: 12.5, lineHeight: 18, color: colors.navy, marginTop: 14 },
  tab: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  tabOn: { backgroundColor: colors.navy },
  tabText: { fontFamily: font.sansSemi, fontSize: 15, color: colors.navy },
  tabTextOn: { color: colors.white },
  card: {
    flex: 1,
    minHeight: 0,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: colors.navy,
  },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 220 },
  caption: { position: "absolute", left: 16, right: 16, bottom: 16 },
  name: { fontFamily: font.serif, fontSize: 32, color: colors.white, marginTop: 12 },
  line: { fontFamily: font.sans, fontSize: 14, color: "rgba(255,255,255,0.86)", marginTop: 2 },
  faces: { gap: 12 },
  face: { width: 64, height: 64, borderRadius: 32, overflow: "hidden", borderWidth: 2, borderColor: "rgba(255,255,255,0.8)" },
  faceOn: { borderColor: colors.navy },
  faceImage: { width: "100%", height: "100%" },
  footer: { paddingTop: 8, paddingBottom: 8 },
});
