import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { logout } from "../account";
import { BackButton, Button, Field, Screen, TextLink } from "../components/ui";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Account() {
  const userName = useApp((state) => state.userName);
  const email = useApp((state) => state.email);
  const provider = useApp((state) => state.provider);
  const setUserName = useApp((state) => state.setUserName);
  const [name, setName] = useState(userName);
  const [busy, setBusy] = useState(false);

  const via = provider === "apple" ? "Apple" : provider === "google" ? "Google" : email || "Email";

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
            label={busy ? "Signing out…" : "Sign out"}
            onPress={() => {
              if (busy) return;
              setBusy(true);
              void logout().then(() => router.replace("/welcome"));
            }}
          />
        </>
      }
    >
      <View style={styles.page}>
        <BackButton />
        <Text style={styles.title}>Account</Text>
        <Text style={styles.sub}>Signed in with {via}.</Text>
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
