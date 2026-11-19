import * as Crypto from "expo-crypto";
import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";

export type LockMethod = "" | "face" | "finger" | "pin";

export async function biometricSupport() {
  if (Platform.OS === "web") return { face: false, finger: false };
  try {
    const [hardware, enrolled, types] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);
    if (!hardware || !enrolled) return { face: false, finger: false };
    return {
      face: types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION),
      finger: types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT),
    };
  } catch {
    return { face: false, finger: false };
  }
}

export async function unlockBiometric(method: "face" | "finger") {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: method === "face" ? "Unlock Sidewink with Face ID" : "Unlock Sidewink with your fingerprint",
      cancelLabel: "Cancel",
      disableDeviceFallback: true,
    });
    return result.success;
  } catch {
    return false;
  }
}

export async function createPinSecret(pin: string) {
  const bytes = await Crypto.getRandomBytesAsync(16);
  const salt = Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
  const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
  return { salt, hash };
}

export async function pinMatches(pin: string, salt: string, hash: string) {
  const next = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
  if (next.length !== hash.length) return false;
  let diff = 0;
  for (let index = 0; index < hash.length; index += 1) {
    diff |= next.charCodeAt(index) ^ hash.charCodeAt(index);
  }
  return diff === 0;
}
