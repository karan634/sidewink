import { Pressable, StyleSheet, Text, View } from "react-native";

import { BackButton, Screen } from "../components/ui";
import { DisplayMode } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

const modes: { id: DisplayMode; label: string; detail: string }[] = [
  { id: "full", label: "Full", detail: "They stay in the frame beside the chat." },
  { id: "compact", label: "Compact", detail: "Just the thread, with a small portrait in the header." },
];

export default function Display() {
  const display = useApp((state) => state.display);
  const setDisplay = useApp((state) => state.setDisplay);
  const name = useApp((state) => state.companionName);

  return (
    <Screen>
      <View style={styles.page}>
        <BackButton />
        <Text style={styles.title}>Companion display</Text>
        <Text style={styles.sub}>Choose when and how {name} looks and appears.</Text>
        <View style={styles.list}>
          {modes.map((mode) => {
            const on = mode.id === display;
            return (
              <Pressable key={mode.id} onPress={() => setDisplay(mode.id)} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{mode.label}</Text>
                  <Text style={styles.cardBody}>{mode.detail}</Text>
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
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, color: colors.navy, marginTop: 8 },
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
});
