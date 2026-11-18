import { Image } from "expo-image";
import { Redirect } from "expo-router";
import { View } from "react-native";

import { Screen } from "../components/ui";
import { setupHref } from "../data";
import { useApp } from "../store";

export default function Index() {
  const hydrated = useApp((state) => state.hydrated);
  const signedIn = useApp((state) => state.signedIn);
  const onboarded = useApp((state) => state.onboarded);
  const setupStep = useApp((state) => state.setupStep);
  const userName = useApp((state) => state.userName);
  const userAge = useApp((state) => state.userAge);

  if (!hydrated) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Image
            source={require("../../assets/wordmark-navy.webp")}
            style={{ width: 126, height: 27.8 }}
            contentFit="contain"
            accessibilityLabel="Sidewink"
          />
        </View>
      </Screen>
    );
  }

  if (!signedIn) {
    if (!onboarded && (userName.trim().length >= 2 || userAge)) return <Redirect href="/register" />;
    return <Redirect href="/welcome" />;
  }
  if (!onboarded) return <Redirect href={setupHref(setupStep)} />;
  return <Redirect href="/chat" />;
}
