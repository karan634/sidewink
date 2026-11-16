import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button, Screen, TextLink } from "../components/ui";
import { colors, font } from "../theme";

const background = require("../../assets/chat-background.png");
const portrait = require("../../assets/chat-header.png");

export default function Welcome() {
  return (
    <Screen
      wash={false}
      background="#C8E4FD"
      bleed={
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Image source={background} style={StyleSheet.absoluteFill} contentFit="cover" />
          <Image source={portrait} style={styles.portrait} contentFit="cover" contentPosition="center" />
        </View>
      }
      footer={
        <>
          <Button label="Get started" onPress={() => router.push("/register")} />
          <TextLink label="Sign in" onPress={() => router.push("/sign-in")} />
        </>
      }
    >
      <View style={styles.copy}>
        <Text style={styles.brand}>Sidewink</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  portrait: { position: "absolute", top: 0, left: 0, right: 0, height: "68%" },
  copy: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 28, paddingBottom: 8 },
  brand: { fontFamily: font.sansSemi, fontSize: 40, color: colors.navy, letterSpacing: -0.8 },
});
