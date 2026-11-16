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
  const faces = companionsByGender(tab);

  function next() {
    if (editing) {
      router.back();
      return;
    }
    markStep("look");
    router.push("/outfit");
  }

  return (
    <Screen footer={<Button label={editing ? "Save" : "Continue"} onPress={next} />}>
      <View style={styles.page}>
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
                onPress={() => setTab(gender)}
                style={[styles.tab, on && styles.tabOn]}
              >
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{gender === "female" ? "Female" : "Male"}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.card}>
          <Image source={selected.face} style={styles.photo} contentFit="cover" contentPosition="top" />
          <LinearGradient colors={["transparent", "rgba(12,18,32,0.78)"]} style={styles.fade} />
          <View style={styles.caption}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.faces}>
              {faces.map((item) => {
                const on = item.id === selected.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityLabel={item.name}
                    accessibilityState={{ selected: on }}
                    onPress={() => chooseCompanion(item.id)}
                    style={[styles.face, on && styles.faceOn]}
                  >
                    <Image source={item.face} style={styles.faceImage} contentFit="cover" contentPosition="top" />
                  </Pressable>
                );
              })}
            </ScrollView>
            <Text style={styles.name}>{selected.name}</Text>
            <Text style={styles.line}>{selected.line}</Text>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.navy, marginTop: 4 },
  tabs: { flexDirection: "row", gap: 8, marginTop: 14, marginBottom: 14 },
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
  card: { flex: 1, borderRadius: 28, overflow: "hidden", backgroundColor: colors.navy },
  photo: { width: "100%", height: "100%" },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 220 },
  caption: { position: "absolute", left: 16, right: 16, bottom: 16 },
  name: { fontFamily: font.serif, fontSize: 32, color: colors.white, marginTop: 12 },
  line: { fontFamily: font.sans, fontSize: 14, color: "rgba(255,255,255,0.86)", marginTop: 2 },
  faces: { gap: 12 },
  face: { width: 64, height: 64, borderRadius: 32, overflow: "hidden", borderWidth: 2, borderColor: "rgba(255,255,255,0.8)" },
  faceOn: { borderColor: colors.navy },
  faceImage: { width: "100%", height: "100%" },
});
