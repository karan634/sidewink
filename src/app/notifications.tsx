import { Pressable, StyleSheet, Text, View } from "react-native";

import { BackButton, Screen } from "../components/ui";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Notifications() {
  const on = useApp((state) => state.notifications);
  const setNotifications = useApp((state) => state.setNotifications);
  const name = useApp((state) => state.companionName);

  return (
    <Screen>
      <View style={styles.page}>
        <BackButton />
        <Text style={styles.title}>Notifications</Text>
        <Text style={styles.sub}>Choose when and how to hear from {name}.</Text>
        <View style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Daily note</Text>
            <Text style={styles.cardBody}>A line when the day changes. On this device, inside the chat. No push server yet.</Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: on }}
            onPress={() => setNotifications(!on)}
            style={[styles.switch, on && styles.switchOn]}
          >
            <View style={[styles.knob, on && styles.knobOn]} />
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, color: colors.navy, marginTop: 8 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 18 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  cardTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  cardBody: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 4 },
  switch: { width: 48, height: 28, borderRadius: 14, backgroundColor: "#D5DDEA", padding: 3 },
  switchOn: { backgroundColor: colors.navy },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white },
  knobOn: { marginLeft: 20 },
});
