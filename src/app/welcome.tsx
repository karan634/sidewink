import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, Screen } from "../components/ui";
import { companions } from "../data";
import { colors, font } from "../theme";

export default function Welcome() {
  return (
    <Screen
      wash={false}
      status="light"
      background="#142033"
      bleed={
        <View style={StyleSheet.absoluteFill}>
          <Image source={companions[0].face} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
          <LinearGradient
            colors={["rgba(20,32,51,0)", "rgba(20,32,51,0.02)", "rgba(16,24,40,0.62)"]}
            locations={[0, 0.52, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
      }
      footer={
        <View style={styles.footer}>
          <Button tone="light" label="Get started" onPress={() => router.push("/create")} />
          <Pressable accessibilityRole="button" onPress={() => router.push("/sign-in")} style={styles.signIn}>
            <Text style={styles.signInText}>Sign in</Text>
          </Pressable>
        </View>
      }
    >
      <View style={styles.copy}>
        <Image
          source={require("../../assets/wordmark.webp")}
          style={styles.mark}
          contentFit="contain"
          accessibilityLabel="Sidewink"
        />
        <Text style={styles.title}>Meet your companion.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 24, paddingBottom: 18 },
  mark: { width: 120, height: 27.3, marginBottom: 6 },
  title: { fontFamily: font.serif, fontSize: 40, lineHeight: 44, color: colors.white, maxWidth: 280 },
  footer: { gap: 4 },
  signIn: { height: 44, alignItems: "center", justifyContent: "center" },
  signInText: { fontFamily: font.sansSemi, fontSize: 15, color: colors.white },
});
