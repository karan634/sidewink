import * as Speech from "expo-speech";

import { VoiceId, voices } from "./data";

export function speakLine(text: string, voiceId: VoiceId) {
  const voice = voices.find((item) => item.id === voiceId) ?? voices[1];
  try {
    Speech.stop();
    Speech.speak(text, {
      pitch: voice.pitch,
      rate: voice.rate,
      language: "en-US",
    });
  } catch {
    // Browsers can block speech until a gesture. The line still shows on screen.
  }
}

export function stopSpeaking() {
  try {
    Speech.stop();
  } catch {
    // Nothing was speaking.
  }
}
