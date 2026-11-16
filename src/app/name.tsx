import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Field, Screen } from "../components/ui";
import { affectionateNames, companionById, spokenAddress } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Name() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const editing = params.edit === "1";
  const companionId = useApp((state) => state.companionId);
  const companionName = useApp((state) => state.companionName);
  const callName = useApp((state) => state.callName);
  const userName = useApp((state) => state.userName);
  const saveNaming = useApp((state) => state.saveNaming);
  const setCompanionName = useApp((state) => state.setCompanionName);
  const setCallName = useApp((state) => state.setCallName);
  const companion = companionById(companionId);
  const fallback = userName.trim().split(/\s+/)[0] || "";
  const [name, setName] = useState(companionName || companion.name);
  const [address, setAddress] = useState(callName || fallback);
  const [error, setError] = useState("");

  useEffect(() => {
    if (name.trim().length >= 2) setCompanionName(name);
    if (address.trim()) setCallName(address);
  }, [name, address, setCompanionName, setCallName]);

  function chooseName(value: string) {
    setName(value);
    setError("");
    const affection = affectionateNames.find((item) => item.toLowerCase() === value.toLowerCase());
    if (affection) setAddress(spokenAddress(affection));
  }

  function save() {
    if (name.trim().length < 2) {
      setError("Give them a name, or tap one below.");
      return;
    }
    if (editing) {
      setCompanionName(name);
      setCallName(address || fallback);
      router.back();
      return;
    }
    saveNaming({ companionName: name, callName: address || fallback });
    router.push("/vibe");
  }

  return (
    <Screen footer={<Button label={editing ? "Save" : "Continue"} onPress={save} />}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <BackButton onPress={() => (editing ? router.back() : router.replace("/outfit"))} />
        <Text style={styles.title}>Give your companion a name</Text>
        <Text style={styles.sub}>Use their name, or something closer.</Text>
        <Field value={name} onChangeText={setName} placeholder="Companion name" autoCapitalize="words" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.chips}>
          {companion.suggestions.map((item) => (
            <Chip key={item} label={item} selected={name.trim().toLowerCase() === item.toLowerCase()} onPress={() => chooseName(item)} />
          ))}
        </View>
        <Text style={styles.label}>Closer names</Text>
        <View style={styles.chips}>
          {affectionateNames.map((item) => (
            <Chip key={item} label={item} selected={name.trim().toLowerCase() === item.toLowerCase()} onPress={() => chooseName(item)} />
          ))}
        </View>
        <Text style={styles.label}>What should they call you?</Text>
        <Field value={address} onChangeText={setAddress} placeholder={fallback || "Your name"} autoCapitalize="words" />
        <View style={styles.chips}>
          <Chip label={fallback || "Your name"} selected={address.trim().toLowerCase() === fallback.toLowerCase()} onPress={() => setAddress(fallback)} />
          {affectionateNames.map((item) => (
            <Chip
              key={`call-${item}`}
              label={item}
              selected={address.trim().toLowerCase() === item.toLowerCase()}
              onPress={() => setAddress(spokenAddress(item))}
            />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 24 },
  title: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.navy, marginTop: 4 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 8, marginBottom: 16 },
  label: { fontFamily: font.sansSemi, fontSize: 13, color: colors.navy, marginTop: 18, marginBottom: 8 },
  error: { fontFamily: font.sans, fontSize: 13, color: colors.red, marginTop: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  chipOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { fontFamily: font.sansMedium, fontSize: 14, color: colors.navy },
  chipTextOn: { color: colors.white },
});
