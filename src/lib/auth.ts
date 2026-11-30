import { sql } from "./db";
import { mailConfigured, sendSpacemail } from "./mail";

const SESSION_DAYS = 30;
const DEMO_EMAIL_LIKE = "demo.%@sidewink.test";
const CODE_MINUTES = 15;
const MAX_ATTEMPTS = 5;

type UserRow = { id: string; email: string; password_hash: string | null; email_verified: boolean; provider: string };
export type PublicUser = { id: string; email: string; provider: "email" | "apple" | "google" };
export type ProviderName = "apple" | "google";
export type MailStatus = "sent" | "missing" | "failed";

const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit = 8) {
  const now = Date.now();
  const current = hits.get(key);
  if (!current || current.reset < now) {
    hits.set(key, { count: 1, reset: now + 60_000 });
    return false;
  }
  current.count += 1;
  return current.count > limit;
}

export function readToken(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  if (header.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)sidewink_session=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

export function sessionCookie(token: string, maxAge: number, request: Request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `sidewink_session=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export async function userFromRequest(request: Request): Promise<PublicUser | null> {
  const token = readToken(request);
  if (!token) return null;
  const rows = await sql<{ id: string; email: string; provider: string }>(
    `select u.id, u.email, u.provider
     from sessions s
     join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [await sha256(token)],
  );
  const row = rows[0];
  return row ? { id: row.id, email: row.email, provider: asProvider(row.provider) } : null;
}

export async function createAccount(email: string, password: string) {
  if (await findUser(email)) return { error: "That email already has an account. Sign in." as const };
  const id = crypto.randomUUID();
  try {
    await sql("insert into users (id, email, password_hash) values ($1, $2, $3)", [id, email, await hashPassword(password)]);
  } catch (error) {
    if (isUnique(error)) return { error: "That email already has an account. Sign in." as const };
    throw error;
  }
  return { email, ...mailResult(await issueCode(id, email, "verify")) };
}

export async function resendVerification(email: string) {
  const user = await findUser(email);
  if (!user || user.email_verified) return { delivered: false as const };
  return mailResult(await issueCode(user.id, user.email, "verify"));
}

export async function verifyEmail(email: string, code: string) {
  const user = await findUser(email);
  if (!user) return { error: "That code doesn't match." as const };
  const ok = await consumeCode(user.id, "verify", code);
  if (!ok) return { error: "That code doesn't match." as const };
  await sql("update users set email_verified = true where id = $1", [user.id]);
  const token = await createSession(user.id);
  return { token, user: publicUser(user) };
}

export async function signInAccount(email: string, password: string) {
  const user = await findUser(email);
  if (!user || !(await passwordMatches(password, user.password_hash))) {
    return { error: "That email and password don't match." as const };
  }
  if (!user.email_verified) {
    return { error: "Confirm your email first." as const, email: user.email, ...mailResult(await issueCode(user.id, user.email, "verify")) };
  }
  const token = await createSession(user.id);
  return { token, user: publicUser(user) };
}

export async function requestReset(email: string) {
  const user = await findUser(email);
  if (!user) return { delivered: false as const };
  return mailResult(await issueCode(user.id, user.email, "reset"));
}

export async function confirmReset(email: string, code: string, password: string) {
  const user = await findUser(email);
  if (!user) return { error: "That code doesn't match." as const };
  const ok = await consumeCode(user.id, "reset", code);
  if (!ok) return { error: "That code doesn't match." as const };
  await sql("update users set password_hash = $2, email_verified = true where id = $1", [user.id, await hashPassword(password)]);
  await sql("delete from sessions where user_id = $1", [user.id]);
  const token = await createSession(user.id);
  return { token, user: publicUser({ ...user, email_verified: true }) };
}

export async function completeProviderSignIn(input: {
  provider: ProviderName;
  subject: string;
  email: string;
  emailVerified: boolean;
}): Promise<{ token: string; user: PublicUser } | { error: "taken" | "unconfirmed" | "failed" }> {
  const subject = input.subject.trim();
  if (!subject) return { error: "failed" as const };
  const linked = await sql<{ user_id: string }>("select user_id from identities where provider = $1 and subject = $2", [
    input.provider,
    subject,
  ]);
  if (linked[0]) {
    const user = await findUserById(linked[0].user_id);
    if (!user) return { error: "failed" as const };
    await sql("update users set provider = $2 where id = $1", [user.id, input.provider]);
    return { token: await createSession(user.id), user: publicUser({ ...user, provider: input.provider }) };
  }
  const email = input.email.trim().toLowerCase();
  if (!email || !input.emailVerified) return { error: "unconfirmed" as const };
  const existing = await findUser(email);
  if (existing) {
    if (!existing.email_verified) return { error: "taken" as const };
    try {
      await sql("insert into identities (provider, subject, user_id) values ($1, $2, $3)", [input.provider, subject, existing.id]);
    } catch (error) {
      if (!isUnique(error)) throw error;
    }
    await sql("update users set provider = $2 where id = $1", [existing.id, input.provider]);
    return { token: await createSession(existing.id), user: publicUser({ ...existing, provider: input.provider }) };
  }
  const id = crypto.randomUUID();
  try {
    await sql("insert into users (id, email, password_hash, email_verified, provider) values ($1, $2, null, true, $3)", [
      id,
      email,
      input.provider,
    ]);
    await sql("insert into identities (provider, subject, user_id) values ($1, $2, $3)", [input.provider, subject, id]);
  } catch (error) {
    if (isUnique(error)) return { error: "taken" as const };
    throw error;
  }
  return { token: await createSession(id), user: publicUser({ id, email, password_hash: null, email_verified: true, provider: input.provider }) };
}

export async function startDemo() {
  await sql(
    `delete from sessions where user_id in (
       select id from users where email like $1 and created_at < now() - interval '1 day'
     )`,
    [DEMO_EMAIL_LIKE],
  );
  await sql(
    `delete from email_codes where user_id in (
       select id from users where email like $1 and created_at < now() - interval '1 day'
     )`,
    [DEMO_EMAIL_LIKE],
  );
  await sql("delete from users where email like $1 and created_at < now() - interval '1 day'", [DEMO_EMAIL_LIKE]);
  const id = crypto.randomUUID();
  const email = `demo.${id.slice(0, 12)}@sidewink.test`;
  await sql("insert into users (id, email, password_hash, email_verified, provider) values ($1, $2, $3, true, 'email')", [
    id,
    email,
    await hashPassword(hex(crypto.getRandomValues(new Uint8Array(24)))),
  ]);
  const token = await createSession(id);
  return { token, user: publicUser({ id, email, password_hash: null, email_verified: true, provider: "email" }) };
}

export async function destroySession(request: Request) {
  const token = readToken(request);
  if (!token) return;
  await sql("delete from sessions where token_hash = $1", [await sha256(token)]);
}

async function findUser(email: string) {
  const rows = await sql<UserRow>("select id, email, password_hash, email_verified, provider from users where email = $1", [email]);
  return rows[0] ?? null;
}

async function findUserById(id: string) {
  const rows = await sql<UserRow>("select id, email, password_hash, email_verified, provider from users where id = $1", [id]);
  return rows[0] ?? null;
}

function publicUser(user: UserRow): PublicUser {
  return { id: user.id, email: user.email, provider: asProvider(user.provider) };
}

function asProvider(value: string): PublicUser["provider"] {
  return value === "apple" || value === "google" ? value : "email";
}

async function createSession(userId: string) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await sql("insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)", [await sha256(token), userId, expires]);
  return token;
}

async function issueCode(userId: string, email: string, purpose: "verify" | "reset") {
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
  const expires = new Date(Date.now() + CODE_MINUTES * 60 * 1000).toISOString();
  await sql("delete from email_codes where user_id = $1 and purpose = $2", [userId, purpose]);
  await sql("insert into email_codes (id, user_id, purpose, code_hash, expires_at) values ($1, $2, $3, $4, $5)", [
    crypto.randomUUID(),
    userId,
    purpose,
    await sha256(`${userId}:${code}`),
    expires,
  ]);
  return deliverCode(email, code, purpose);
}

function mailResult(mail: MailStatus) {
  return { delivered: mail === "sent", mail };
}

async function consumeCode(userId: string, purpose: "verify" | "reset", code: string) {
  const rows = await sql<{ id: string; code_hash: string; attempts: number }>(
    "select id, code_hash, attempts from email_codes where user_id = $1 and purpose = $2 and expires_at > now()",
    [userId, purpose],
  );
  const row = rows[0];
  if (!row) return false;
  if (row.attempts >= MAX_ATTEMPTS) {
    await sql("delete from email_codes where id = $1", [row.id]);
    return false;
  }
  const match = same(row.code_hash, await sha256(`${userId}:${code.trim()}`));
  if (!match) {
    await sql("update email_codes set attempts = attempts + 1 where id = $1", [row.id]);
    return false;
  }
  await sql("delete from email_codes where id = $1", [row.id]);
  return true;
}

async function deliverCode(email: string, code: string, purpose: "verify" | "reset") {
  const subject = purpose === "verify" ? "Your Sidewink confirmation code" : "Reset your Sidewink password";
  const text =
    purpose === "verify"
      ? `Your 6-digit confirmation code is ${code}. Enter it in Sidewink to confirm this email. It expires in 15 minutes.`
      : `Your 6-digit Sidewink code is ${code}. It expires in 15 minutes.`;
  if (!mailConfigured()) return "missing";
  try {
    await sendSpacemail({ to: email, subject, text });
    return "sent";
  } catch (error) {
    console.error("spacemail", redactSendError(error));
    return "failed";
  }
}

function redactSendError(error: unknown) {
  const message = error instanceof Error ? error.message : "send failed";
  return message.replace(/\b\d{6}\b/g, "code");
}

async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await pbkdf2(password, salt);
  return `pbkdf2$${hex(salt)}$${hex(new Uint8Array(bits))}`;
}

async function passwordMatches(password: string, stored: string | null) {
  if (!stored) return false;
  const [kind, saltHex, hashHex] = stored.split("$");
  if (kind !== "pbkdf2" || !saltHex || !hashHex) return false;
  const salt = fromHex(saltHex);
  const bits = await pbkdf2(password, salt);
  return same(hashHex, hex(new Uint8Array(bits)));
}

async function pbkdf2(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", salt: salt as BufferSource, iterations: 120_000, hash: "SHA-256" }, key, 256);
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return hex(new Uint8Array(digest));
}

function hex(bytes: Uint8Array) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(value: string) {
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = Number.parseInt(value.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

function isUnique(error: unknown) {
  if (!error || typeof error !== "object") return false;
  if ("code" in error && error.code === "23505") return true;
  const message = error instanceof Error ? error.message : "";
  return /duplicate key|unique constraint/i.test(message);
}

function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
