import { Redirect } from "expo-router";
import { Text, View } from "react-native";

import { Screen } from "../components/ui";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Index() {
  const hydrated = useApp((state) => state.hydrated);
  const signedIn = useApp((state) => state.signedIn);
  const onboarded = useApp((state) => state.onboarded);

  if (!hydrated) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontFamily: font.sansSemi, fontSize: 28, color: colors.navy }}>Sidewink</Text>
        </View>
      </Screen>
    );
  }

  if (!signedIn) return <Redirect href="/welcome" />;
  if (!onboarded) return <Redirect href="/interests" />;
  return <Redirect href="/chat" />;
}
