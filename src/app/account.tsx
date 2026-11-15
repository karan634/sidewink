import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Field, Screen, TextLink } from "../components/ui";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Account() {
  const userName = useApp((state) => state.userName);
  const email = useApp((state) => state.email);
  const provider = useApp((state) => state.provider);
  const setUserName = useApp((state) => state.setUserName);
  const signOut = useApp((state) => state.signOut);
  const [name, setName] = useState(userName);

  const via = provider === "apple" ? "Apple" : provider === "google" ? "Google" : email || "This device";

  return (
    <Screen
      footer={
        <>
          <Button
            label="Save"
            onPress={() => {
              setUserName(name);
              router.back();
            }}
          />
          <TextLink
            label="Sign out"
            onPress={() => {
              signOut();
              router.replace("/welcome");
            }}
          />
        </>
      }
    >
      <View style={styles.page}>
        <BackButton />
        <Text style={styles.title}>Account</Text>
        <Text style={styles.sub}>Signed in with {via}. This stays on the device.</Text>
        <Text style={styles.label}>Name</Text>
        <Field value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: font.serif, fontSize: 34, color: colors.navy, marginTop: 8 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 20 },
  label: { fontFamily: font.sansMedium, fontSize: 13, color: colors.muted, marginBottom: 8 },
});
