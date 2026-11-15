import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Screen, Button } from "../components/ui";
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
          <Image source={companions[0].hero} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
          <LinearGradient
            colors={["rgba(20,32,51,0.05)", "rgba(20,32,51,0.08)", "rgba(12,18,32,0.88)"]}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
      }
      footer={<Button tone="light" label="Sign in" onPress={() => router.push("/sign-in")} />}
    >
      <View style={styles.copy}>
        <Text style={styles.brand}>Sidewink</Text>
        <Text style={styles.title}>Meet your companion.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 24, paddingBottom: 18 },
  brand: { fontFamily: font.sansSemi, fontSize: 18, color: colors.white, marginBottom: 8 },
  title: { fontFamily: font.serif, fontSize: 42, lineHeight: 46, color: colors.white },
});
