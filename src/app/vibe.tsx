import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Screen } from "../components/ui";
import { lookOf, personalities, sampleLine, tones, type Personality, type Vibe } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function VibeScreen() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const editing = params.edit === "1";
  const vibe = useApp((state) => state.vibe);
  const personality = useApp((state) => state.personality);
  const companionName = useApp((state) => state.companionName);
  const companionId = useApp((state) => state.companionId);
  const outfitId = useApp((state) => state.outfitId);
  const callName = useApp((state) => state.callName);
  const userName = useApp((state) => state.userName);
  const setVibe = useApp((state) => state.setVibe);
  const setPersonality = useApp((state) => state.setPersonality);
  const finishOnboarding = useApp((state) => state.finishOnboarding);
  const address = callName || userName.trim().split(/\s+/)[0] || "";
  const sample = sampleLine(vibe, personality, address);
  const look = lookOf(companionId, outfitId);

  function done() {
    if (editing) {
      router.back();
      return;
    }
    finishOnboarding();
    router.replace("/chat");
  }

  return (
    <Screen
      footer={
        <>
          <View accessibilityLabel="Sample reply" style={styles.example}>
            <Image source={look.thumb} style={styles.face} contentFit="cover" contentPosition="top" accessibilityLabel={companionName} />
            <View style={styles.bubble}>
              <Text style={styles.quote}>{sample}</Text>
            </View>
          </View>
          <Button label={editing ? "Save" : "Start chatting"} onPress={done} />
        </>
      }
    >
      <ScrollView contentContainerStyle={styles.page}>
        <BackButton onPress={() => (editing ? router.back() : router.replace("/name"))} />
        <Text style={styles.title}>How should they talk to you?</Text>
        <Text style={styles.sub}>One tone and one personality for {companionName}.</Text>
        <Text style={styles.label}>Relationship tone</Text>
        {tones.map((item) => (
          <Option key={item.id} label={item.label} detail={item.blurb} selected={vibe === item.id} onPress={() => setVibe(item.id as Vibe)} />
        ))}
        <Text style={styles.label}>Personality</Text>
        {personalities.map((item) => (
          <Option
            key={item.id}
            label={item.label}
            detail={item.blurb}
            selected={personality === item.id}
            onPress={() => setPersonality(item.id as Personality)}
          />
        ))}
      </ScrollView>
    </Screen>
  );
}

function Option({ label, detail, selected, onPress }: { label: string; detail: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{label}</Text>
        <Text style={styles.cardBody}>{detail}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.dot} /> : null}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 20 },
  title: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.navy, marginTop: 4 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 8 },
  label: { fontFamily: font.sansSemi, fontSize: 13, color: colors.navy, marginTop: 18, marginBottom: 8 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    marginBottom: 8,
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
  example: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 4 },
  face: { width: 32, height: 32, borderRadius: 16 },
  bubble: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: "#1B2744",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  quote: { fontFamily: font.sansMedium, fontSize: 16, lineHeight: 22, color: colors.navy },
});
