import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, Screen } from "../components/ui";
import { VoiceId, voices } from "../data";
import { speakLine } from "../speech";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Voice() {
  const voiceId = useApp((state) => state.voiceId);
  const setVoice = useApp((state) => state.setVoice);
  const name = useApp((state) => state.companionName);

  function pick(id: VoiceId) {
    setVoice(id);
    speakLine(`Hey. It's ${name}. I'm here.`, id);
  }

  return (
    <Screen footer={<Button label="Save" onPress={() => router.back()} />}>
      <View style={styles.page}>
        <Text style={styles.title}>Voice</Text>
        <Text style={styles.sub}>Choose {name}'s voice. This is on-device speech, so a call works without a server key.</Text>
        <View style={styles.list}>
          {voices.map((voice) => {
            const on = voice.id === voiceId;
            return (
              <Pressable key={voice.id} onPress={() => pick(voice.id)} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{voice.label}</Text>
                  <Text style={styles.cardBody}>{voice.detail}</Text>
                </View>
                <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.dot} /> : null}</View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 28 },
  title: { fontFamily: font.serif, fontSize: 34, color: colors.navy },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 18 },
  list: { gap: 10 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  cardBody: { fontFamily: font.sans, fontSize: 13, color: colors.muted, marginTop: 2 },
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
});
