import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Screen, TextLink } from "../components/ui";
import { decideFinetune, GPU_MONTH_USD, MODEL_ID } from "../model";
import { CRISIS_TEXT } from "../reply";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Privacy() {
  const clearChat = useApp((state) => state.clearChat);
  const clearMemories = useApp((state) => state.clearMemories);
  const clearTrainingPairs = useApp((state) => state.clearTrainingPairs);
  const trainConsent = useApp((state) => state.trainConsent);
  const setTrainConsent = useApp((state) => state.setTrainConsent);
  const pairs = useApp((state) => state.trainingPairs.length);
  const tokensIn = useApp((state) => state.tokensIn);
  const tokensOut = useApp((state) => state.tokensOut);
  const [note, setNote] = useState("");
  const decision = decideFinetune({ tokensIn, tokensOut, pairs });

  return (
    <Screen>
      <View style={styles.page}>
        <BackButton />
        <Text style={styles.title}>Privacy</Text>
        <Text style={styles.sub}>
          The notebook stays on this device. An ordinary line can go to {MODEL_ID} for the reply. Crisis lines stay here.
        </Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>If someone is in crisis</Text>
          <Text style={styles.cardBody}>{CRISIS_TEXT}</Text>
        </View>
        <View style={styles.rowCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Save lines for a later voice</Text>
            <Text style={styles.cardBody}>
              Off until you turn it on. An ordinary line and the reply stay on this device. Crisis lines are never saved, and this app does not start training.
            </Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Save lines for a later voice"
            accessibilityState={{ checked: trainConsent }}
            onPress={() => setTrainConsent(!trainConsent)}
            style={[styles.switch, trainConsent && styles.switchOn]}
          >
            <View style={[styles.knob, trainConsent && styles.knobOn]} />
          </Pressable>
        </View>
        <Text style={styles.status}>{decision.reason}</Text>
        <Text style={styles.status}>A private model waits until saved lines and the API bill both pass a GPU month, about ${GPU_MONTH_USD}.</Text>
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
        {pairs > 0 ? (
          <TextLink
            label="Delete saved lines"
            onPress={() => {
              clearTrainingPairs();
              setNote("Saved lines deleted from this device.");
            }}
          />
        ) : null}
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
  rowCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  cardTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy, marginBottom: 6 },
  cardBody: { fontFamily: font.sans, fontSize: 14, lineHeight: 20, color: colors.muted },
  status: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.muted, marginBottom: 8 },
  switch: { width: 48, height: 28, borderRadius: 14, backgroundColor: "#D5DDEA", padding: 3 },
  switchOn: { backgroundColor: colors.navy },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white },
  knobOn: { marginLeft: 20 },
  note: { marginTop: 14, fontFamily: font.sans, fontSize: 13, color: colors.muted },
});
