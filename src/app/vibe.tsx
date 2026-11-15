import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Button, Screen } from "../components/ui";
import { vibes } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Vibe() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const vibe = useApp((state) => state.vibe);
  const companionName = useApp((state) => state.companionName);
  const setVibe = useApp((state) => state.setVibe);
  const finishOnboarding = useApp((state) => state.finishOnboarding);
  const selected = vibes.find((item) => item.id === vibe) ?? vibes[0];

  function done() {
    if (params.edit === "1") {
      router.back();
      return;
    }
    finishOnboarding();
    router.replace("/chat");
  }

  return (
    <Screen footer={<Button label={params.edit === "1" ? "Save" : "Continue"} onPress={done} />}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Pick a vibe</Text>
        <Text style={styles.sub}>Set the tone for your chats with {companionName}.</Text>
        <View style={styles.list}>
          {vibes.map((item) => {
            const on = item.id === vibe;
            return (
              <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setVibe(item.id)} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.label}</Text>
                  <Text style={styles.cardBody}>{item.blurb}</Text>
                </View>
                <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.dot} /> : null}</View>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.example}>
          <Text style={styles.kicker}>Example reply</Text>
          <Text style={styles.quote}>“{selected.example}”</Text>
        </View>
        <Text style={styles.note}>Friendly is the one you start with. Flirty and romantic stay affectionate, never explicit.</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 28, paddingBottom: 16 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 18 },
  list: { gap: 10 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  cardTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  cardBody: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#C5CEDD",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { borderColor: colors.navy },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.navy },
  example: { marginTop: 16, backgroundColor: colors.example, borderRadius: 18, padding: 16 },
  kicker: { fontFamily: font.sansSemi, fontSize: 12, color: colors.muted, marginBottom: 6 },
  quote: { fontFamily: font.serif, fontSize: 18, lineHeight: 24, color: colors.navy },
  note: { marginTop: 12, fontFamily: font.sans, fontSize: 12, lineHeight: 17, color: colors.faint },
});
