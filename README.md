# Sidewink

Sidewink is a friendship app. One companion stays in the frame, remembers what you keep, and does not pretend to be help.

The default companion is Mira. You can pick Noor or Julian, rename them, and choose a look. Friendly is the starting vibe. Flirty and romantic stay affectionate, never explicit.

## What you can do

- Create an account with email and password, confirm the code, then pick a companion, a look, and a vibe. Sign-in restores that account. Apple and Google appear only after their real sign-in is configured.
- Chat. The first 25 messages a day are the full friend. After that, replies get shorter until tomorrow. Plus removes the cap. Ordinary lines use GPT-5 nano when `OPENAI_API_KEY` is set, and the on-device lines when it is not. Crisis and explicit lines never leave the phone.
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

Copy `.env.example` to `.env` and set `OPENAI_API_KEY` if you want live replies. Without it, chat still answers from the on-device lines. The request sends a stable persona, up to three matching notes, and the last six turns, and the reply is capped at 80 tokens.

Accounts are email and password. A 6-digit code confirms the address and resets a password. Codes are sent through Spacemail SMTP at `mail.spacemail.com` on port 465 with SSL. `AUTH_FROM_EMAIL` is the full mailbox address, and it is also the SMTP username. `SPACEMAIL_PASSWORD` is that mailbox's password. Until both are set, the app still creates the code but cannot email it. Apple and Google stay hidden until a real sign-in client is connected. Each account's companion, chat, and notebook are stored separately on the device. With `DATABASE_URL`, accounts live in Postgres. Without it, they live in `.data/pglite`.

Privacy can save those ordinary pairs on this device for a later fine-tune. The app does not train a model. A private 8B model waits until 3,000 lines are saved and the API bill passes about $576, the cost of keeping a 24GB GPU on for a month.

The web build is for trying the app. The product is the phone. Expo Go can open the same project for chat and pictures. Bundle id: `app.sidewink.friend`.
