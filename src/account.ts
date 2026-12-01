import AsyncStorage from "@react-native-async-storage/async-storage";

import { todayKey } from "./data";
import { apiOrigin, clearSessionToken, readSessionToken, setActiveUserId, writeSessionToken } from "./session";
import { useApp } from "./store";

const DEMO_KEY = "sidewink-demo";
const DEMO_USER = { id: "demo-local", email: "demo@sidewink.test" };

export type AccountUser = { id: string; email: string; provider?: "email" | "apple" | "google" };

type AuthResult = {
  ok?: boolean;
  error?: string;
  token?: string;
  user?: AccountUser;
  email?: string;
  delivered?: boolean;
  mail?: "sent" | "missing" | "failed";
};

export function mailNote(mail?: string) {
  if (mail === "missing") return "The mailbox is not connected on the server, so the code was not emailed.";
  if (mail === "failed") return "Spacemail could not send the code. You can try again.";
  return "";
}

export async function authRequest(path: string, body?: unknown): Promise<AuthResult & { status: number }> {
  const token = await readSessionToken();
  const headers = new Headers({ "content-type": "application/json" });
  if (token) headers.set("authorization", `Bearer ${token}`);
  try {
    const response = await fetch(`${apiOrigin()}${path}`, {
      method: body === undefined && path.endsWith("/session") ? "GET" : "POST",
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "include",
    });
    const data = (await response.json().catch(() => ({}))) as AuthResult;
    return { ...data, status: response.status };
  } catch {
    return { status: 0, error: "Can't reach Sidewink right now." };
  }
}

export async function startLocalDemo() {
  await clearSessionToken();
  if (typeof window !== "undefined") await AsyncStorage.setItem(DEMO_KEY, "1");
  await adoptAccount(DEMO_USER);
}

export async function adoptAccount(user: AccountUser, token?: string) {
  if (token) {
    await writeSessionToken(token);
    if (typeof window !== "undefined") await AsyncStorage.removeItem(DEMO_KEY);
  }
  const epoch = useApp.getState().replyEpoch + 1;
  setActiveUserId(null);
  useApp.setState({
    ...blank(),
    hydrated: false,
    authReady: false,
    replyPending: false,
    replyEpoch: epoch,
  });
  setActiveUserId(user.id);
  await useApp.persist.rehydrate();
  const lockMethod = useApp.getState().lockMethod;
  useApp.setState({
    signedIn: true,
    email: user.email,
    userId: user.id,
    provider: user.provider === "apple" || user.provider === "google" ? user.provider : "email",
    hydrated: true,
    authReady: true,
    unlocked: !lockMethod,
  });
}

let restoring: Promise<void> | null = null;

export function restoreSession() {
  if (typeof window === "undefined") return Promise.resolve();
  restoring ??= restoreSessionOnce().finally(() => {
    restoring = null;
  });
  return restoring;
}

async function restoreSessionOnce() {
  if (typeof window !== "undefined" && (await AsyncStorage.getItem(DEMO_KEY)) === "1") {
    await adoptAccount(DEMO_USER);
    return;
  }
  const result = await authRequest("/api/auth/session");
  if (result.status !== 200 || !result.user) {
    await clearSessionToken();
    setActiveUserId(null);
    useApp.setState({ ...blank(), hydrated: true, authReady: true, unlocked: true });
    return;
  }
  await adoptAccount(result.user);
}

export async function logout() {
  await authRequest("/api/auth/logout", {});
  await clearSessionToken();
  if (typeof window !== "undefined") await AsyncStorage.removeItem(DEMO_KEY);
  setActiveUserId(null);
  useApp.setState({
    ...blank(),
    hydrated: true,
    authReady: true,
    unlocked: true,
    replyPending: false,
    replyEpoch: useApp.getState().replyEpoch + 1,
  });
}

function blank() {
  return {
    signedIn: false,
    onboarded: false,
    setupStep: "about" as const,
    userName: "",
    userAge: null,
    userGender: "" as const,
    email: "",
    provider: "" as const,
    userId: "",
    companionId: "mira",
    companionName: "Mira",
    nameSet: false,
    outfitId: "knit",
    vibe: "friendly" as const,
    personality: "warm" as const,
    callName: "",
    interests: [] as string[],
    memories: [],
    messages: [],
    plus: false,
    plusPlan: null,
    messagesToday: 0,
    imagesToday: 0,
    callSecondsToday: 0,
    freeCallUsed: false,
    dayKey: todayKey(),
    notifications: true,
    display: "full" as const,
    voiceId: "clear" as const,
    lockMethod: "" as const,
    pinHash: "",
    pinSalt: "",
    trainConsent: false,
    trainingPairs: [],
    tokensIn: 0,
    tokensOut: 0,
  };
}
