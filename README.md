# Sidewink

Sidewink is a friendship app. One companion stays in the frame, remembers what you keep, and does not pretend to be help.

The default companion is Mira. You can pick Noor or Julian, rename them, and choose a look. Friendly is the starting vibe. Flirty and romantic stay affectionate, never explicit.

## What you can do

- Sign in on this device, pick interests, a companion, a look, and a vibe.
- Chat. The first 25 messages a day are the full friend. After that, replies get shorter until tomorrow. Plus removes the cap.
- Keep a notebook. Interests, people, and routines are visible and editable. Say “remember that…” and it lands there.
- Ask for a picture. Free is one a day. Plus is five. Unused pictures do not roll over.
- Call. Free is one 60-second call, once, on this device. Plus is 3 minutes a day. Voice is on-device speech, so it works without a server key. A live OpenAI call still needs a dev build later.
- Plus is a demo purchase at $7.99 a month or $59.99 a year. It flips on for this device. App Store and Play billing are not wired yet.

If a message sounds like a crisis, Sidewink steps aside: 988 in the US, and iCall +91 9152987821 in India.

## Run it

```bash
npm install
npx expo start --web --port 3947
```

The web build is for trying the app. The product is the phone. Expo Go can open the same project for chat and pictures. Bundle id: `app.sidewink.friend`.
