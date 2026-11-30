import { Redirect } from "expo-router";

import { WelcomeHome } from "../components/WelcomeHome";
import { setupHref } from "../data";
import { useApp } from "../store";

export default function Index() {
  const hydrated = useApp((state) => state.hydrated);
  const signedIn = useApp((state) => state.signedIn);
  const onboarded = useApp((state) => state.onboarded);
  const setupStep = useApp((state) => state.setupStep);

  if (hydrated && signedIn && onboarded) return <Redirect href="/chat" />;
  if (hydrated && signedIn) return <Redirect href={setupHref(setupStep)} />;
  return <WelcomeHome />;
}
