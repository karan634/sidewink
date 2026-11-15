import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Button, Choice, Screen, TextLink } from "../components/ui";
import { interests as options } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Interests() {
  const saved = useApp((state) => state.interests);
  const companionName = useApp((state) => state.companionName);
  const setInterests = useApp((state) => state.setInterests);
  const [picked, setPicked] = useState<string[]>(saved);

  function toggle(label: string) {
    setPicked((current) => (current.includes(label) ? current.filter((item) => item !== label) : [...current, label]));
  }

  function next(labels: string[]) {
    setInterests(labels);
    router.push("/companion");
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Continue" onPress={() => next(picked)} disabled={picked.length === 0} />
          <TextLink label="Skip" onPress={() => next([])} />
        </>
      }
    >
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Select your interests</Text>
        <Text style={styles.sub}>Choose a few to help shape your experience with {companionName}.</Text>
        <View style={styles.wrap}>
          {options.map((label) => (
            <Choice key={label} label={label} selected={picked.includes(label)} onPress={() => toggle(label)} />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 28, paddingBottom: 20 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 22 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
