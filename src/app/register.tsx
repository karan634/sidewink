import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Field, Screen } from "../components/ui";
import { UserGender } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

const genders: { id: UserGender; label: string }[] = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
  { id: "unspecified", label: "Prefer not to say" },
];

export default function Register() {
  const savedName = useApp((state) => state.userName);
  const savedAge = useApp((state) => state.userAge);
  const savedGender = useApp((state) => state.userGender);
  const saveAbout = useApp((state) => state.saveAbout);
  const draftAbout = useApp((state) => state.draftAbout);
  const [name, setName] = useState(savedName);
  const [age, setAge] = useState(savedAge ? String(savedAge) : "");
  const [gender, setGender] = useState<UserGender | "">(savedGender);
  const [errors, setErrors] = useState({ name: "", age: "", gender: "" });

  useEffect(() => {
    const parsed = /^\d+$/.test(age) ? Number(age) : null;
    draftAbout({ userName: name, age: parsed, gender });
  }, [name, age, gender, draftAbout]);

  function continueNext() {
    const next = {
      name: name.trim().length < 2 ? "Enter the name you go by." : "",
      age: validAge(age) ? "" : "Enter an age from 18 to 120.",
      gender: gender ? "" : "Choose one, or prefer not to say.",
    };
    setErrors(next);
    if (next.name || next.age || next.gender || !gender) return;
    saveAbout({ userName: name, age: Number(age), gender });
    router.push("/companion");
  }

  return (
    <Screen footer={<Button label="Continue" onPress={continueNext} />}>
      <View style={styles.page}>
        <BackButton onPress={() => router.replace("/welcome")} />
        <Image
          source={require("../../assets/wordmark-navy.webp")}
          style={styles.brand}
          contentFit="contain"
          accessibilityLabel="Sidewink"
        />
        <Text style={styles.title}>Tell us about yourself</Text>
        <Text style={styles.sub}>This stays on your device and shapes how your companion talks to you.</Text>
        <Text style={styles.label}>Name</Text>
        <Field value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" autoComplete="name" />
        {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}
        <Text style={styles.label}>Age</Text>
        <Field
          value={age}
          onChangeText={(value) => setAge(value.replace(/[^0-9]/g, "").slice(0, 3))}
          placeholder="Age"
          keyboardType="number-pad"
          inputMode="numeric"
        />
        {errors.age ? <Text style={styles.error}>{errors.age}</Text> : null}
        <Text style={styles.label}>Gender</Text>
        <View style={styles.genders}>
          {genders.map((item) => {
            const on = gender === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setGender(item.id)}
                style={[styles.gender, on && styles.genderOn]}
              >
                <Text style={[styles.genderText, on && styles.genderTextOn]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {errors.gender ? <Text style={styles.error}>{errors.gender}</Text> : null}
      </View>
    </Screen>
  );
}

function validAge(value: string) {
  if (!/^\d{2,3}$/.test(value.trim())) return false;
  const age = Number(value);
  return age >= 18 && age <= 120;
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  brand: { width: 112, height: 24.7, marginTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy, marginTop: 18 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 8, marginBottom: 8 },
  label: { fontFamily: font.sansSemi, fontSize: 13, color: colors.navy, marginTop: 16, marginBottom: 8 },
  error: { fontFamily: font.sans, fontSize: 13, color: colors.red, marginTop: 6 },
  genders: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  gender: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  genderOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  genderText: { fontFamily: font.sansMedium, fontSize: 14, color: colors.navy },
  genderTextOn: { color: colors.white },
});
