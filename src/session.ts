import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Platform } from "react-native";

const SESSION_KEY = "sidewink-session";

let activeUserId: string | null = null;

export function getActiveUserId() {
  return activeUserId;
}

export function setActiveUserId(id: string | null) {
  activeUserId = id;
}

export function apiOrigin() {
  if (Platform.OS === "web") return "";
  const host = Constants.expoConfig?.hostUri;
  return host ? `http://${host}` : "";
}

export async function readSessionToken() {
  if (typeof window === "undefined") return "";
  return (await AsyncStorage.getItem(SESSION_KEY)) ?? "";
}

export async function writeSessionToken(token: string) {
  if (typeof window === "undefined") return;
  await AsyncStorage.setItem(SESSION_KEY, token);
}

export async function clearSessionToken() {
  if (typeof window === "undefined") return;
  await AsyncStorage.removeItem(SESSION_KEY);
}
