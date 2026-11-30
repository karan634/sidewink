# Sidewink

Sidewink is a friendship app. One companion stays in the frame, remembers what you keep, and does not pretend to be help.

The default companion is Mira. You can pick Noor or Julian, rename them, and choose a look. Friendly is the starting vibe. Flirty and romantic stay affectionate, never explicit.

## What you can do

- Create an account with Apple, Google, or email and password. Email signup confirms a code, then you pick a companion, a look, and a vibe. Sign-in restores that account. Try the demo, on sign-in and create account, opens a sample account with no email code so you can walk through setup.
- Chat. The first 25 messages a day are the full friend. After that, replies get shorter until tomorrow. Plus removes the cap. Replies stay on the device for now. A live chat model comes later. Crisis and explicit lines never leave the phone.
- Keep a notebook. Interests, people, and routines are visible and editable. Say “remember that…” and it lands there.
- Ask for a picture. Free is one a day. Plus is five. Unused pictures do not roll over.
- Call. Free is one 60-second call, once, on this device. Plus is 3 minutes a day. Voice is on-device speech.
- Plus is a demo purchase at $7.99 a month or $59.99 a year. It flips on for this device. App Store and Play billing are not wired yet.

If a message sounds like a crisis, Sidewink steps aside: 988 in the US, and iCall +91 9152987821 in India.

## Run it

```bash
npm install
npx expo start --web --port 3947
```

Accounts can use Apple, Google, or email and password. A 6-digit code confirms an email address and resets a password. Codes are sent through Spacemail SMTP at `mail.spacemail.com` on port 465 with SSL. `AUTH_FROM_EMAIL` is the full mailbox address, and it is also the SMTP username. `SPACEMAIL_PASSWORD` is that mailbox's password. Until both are set, the app cannot email the code, and it does not write the code anywhere. Apple uses `APPLE_CLIENT_ID` (the Services ID), `APPLE_TEAM_ID`, `APPLE_KEY_ID`, and `APPLE_PRIVATE_KEY`. Google uses `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Until a provider's values are set, its button explains that it is not connected. Register the return addresses `https://sidewink.apps.grok.bot/api/auth/apple/callback` and `https://sidewink.apps.grok.bot/api/auth/google/callback` with Apple and Google. Each account's companion, chat, and notebook are stored separately on the device. Accounts live in Postgres when `DATABASE_URL` is set. A published app refuses to start accounts without it. Local development, outside production, uses `.data/pglite` on this machine only. Signing up again for an email that already exists does not change its password.

The web build is for trying the app. The product is the phone. Expo Go can open the same project for chat and pictures. Bundle id: `app.sidewink.friend`.
