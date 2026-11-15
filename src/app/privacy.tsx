import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Screen, TextLink } from "../components/ui";
import { CRISIS_TEXT } from "../reply";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Privacy() {
  const clearChat = useApp((state) => state.clearChat);
  const clearMemories = useApp((state) => state.clearMemories);
  const [note, setNote] = useState("");

  return (
    <Screen>
      <View style={styles.page}>
        <BackButton />
        <Text style={styles.title}>Privacy</Text>
        <Text style={styles.sub}>Chats and the notebook stay on this device. Nothing here is a clinic.</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>If someone is in crisis</Text>
          <Text style={styles.cardBody}>{CRISIS_TEXT}</Text>
        </View>
        <Button
          label="Clear conversation"
          onPress={() => {
            clearChat();
            setNote("Conversation cleared. The notebook is still there.");
          }}
        />
        <TextLink
          label="Delete notebook"
          onPress={() => {
            clearMemories();
            setNote("Notebook deleted from this device.");
          }}
        />
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, color: colors.navy, marginTop: 8 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 16 },
  card: { backgroundColor: colors.white, borderRadius: 18, padding: 16, marginBottom: 16 },
  cardTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy, marginBottom: 6 },
  cardBody: { fontFamily: font.sans, fontSize: 14, lineHeight: 20, color: colors.muted },
  note: { marginTop: 14, fontFamily: font.sans, fontSize: 13, color: colors.muted },
});
