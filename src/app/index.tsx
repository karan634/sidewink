import { Redirect } from "expo-router";

import { WelcomeHome } from "../components/WelcomeHome";
import { setupHref } from "../data";
import { useApp } from "../store";

export default function Index() {
  const hydrated = useApp((state) => state.hydrated);
  const signedIn = useApp((state) => state.signedIn);
  const onboarded = useApp((state) => state.onboarded);
  const setupStep = useApp((state) => state.setupStep);

  if (!hydrated || !signedIn) return <WelcomeHome />;
  if (!onboarded) return <Redirect href={setupHref(setupStep)} />;
  return <Redirect href="/chat" />;
}
