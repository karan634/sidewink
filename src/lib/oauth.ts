import { createPrivateKey, createSign } from "node:crypto";

import { completeProviderSignIn, rateLimit, sessionCookie, type ProviderName } from "./auth";
import { clientKey } from "./http";
import { verifyRs256 } from "./jwt";
import { sql } from "./db";

const SESSION_SECONDS = 60 * 60 * 24 * 30;

export async function beginProvider(request: Request, provider: ProviderName) {
  const intent = intentOf(new URL(request.url).searchParams.get("intent"));
  if (rateLimit(`oauth-start:${clientKey(request)}`, 20)) return back(request, intent, "slow");
  if (!configured(provider)) return back(request, intent, `${provider}-missing`);
  const state = random();
  const verifier = random();
  const nonce = random();
  const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  await sql("delete from oauth_states where expires_at <= now()");
  await sql(
    "insert into oauth_states (state, provider, verifier, nonce, intent, expires_at) values ($1, $2, $3, $4, $5, $6)",
    [state, provider, verifier, nonce, intent, expires],
  );
  const redirectUri = callbackUrl(request, provider);
  const challenge = await codeChallenge(verifier);
  const url = provider === "google" ? googleUrl(redirectUri, state, nonce, challenge) : appleUrl(redirectUri, state, nonce, challenge);
  return redirect(url);
}

export async function finishProvider(request: Request, provider: ProviderName) {
  if (rateLimit(`oauth-finish:${clientKey(request)}`, 20)) return back(request, "signin", "slow");
  const returned = await readReturn(request);
  if (returned.error) {
    const intent = await takeIntent(returned.state);
    return back(request, intent, returned.error === "cancelled" ? "cancelled" : "failed");
  }
  const ticket = await takeTicket(returned.state, provider);
  if (!ticket) return back(request, "signin", "failed");
  try {
    const profile = provider === "google" ? await googleProfile(request, returned.code, ticket) : await appleProfile(request, returned.code, ticket);
    if (profile.nonce !== ticket.nonce) return back(request, ticket.intent, "failed");
    const result = await completeProviderSignIn(profile);
    if ("error" in result) return back(request, ticket.intent, result.error);
    return redirect(`${originOf(request)}/`, [sessionCookie(result.token, SESSION_SECONDS, request)]);
  } catch {
    console.error(provider, "sign-in failed");
    return back(request, ticket.intent, "failed");
  }
}

function configured(provider: ProviderName) {
  if (provider === "google") return Boolean(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET"));
  return Boolean(env("APPLE_CLIENT_ID") && env("APPLE_TEAM_ID") && env("APPLE_KEY_ID") && env("APPLE_PRIVATE_KEY"));
}

function googleUrl(redirectUri: string, state: string, nonce: string, challenge: string) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", env("GOOGLE_CLIENT_ID"));
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email");
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

function appleUrl(redirectUri: string, state: string, nonce: string, challenge: string) {
  const url = new URL("https://appleid.apple.com/auth/authorize");
  url.searchParams.set("client_id", env("APPLE_CLIENT_ID"));
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("response_mode", "form_post");
  url.searchParams.set("scope", "name email");
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}

async function googleProfile(request: Request, code: string, ticket: Ticket) {
  const body = new URLSearchParams({
    code,
    client_id: env("GOOGLE_CLIENT_ID"),
    client_secret: env("GOOGLE_CLIENT_SECRET"),
    redirect_uri: callbackUrl(request, "google"),
    grant_type: "authorization_code",
    code_verifier: ticket.verifier,
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("exchange failed");
  const json = (await response.json()) as { id_token?: string };
  if (!json.id_token) throw new Error("exchange failed");
  const payload = await verifyRs256(json.id_token, "https://www.googleapis.com/oauth2/v3/certs", env("GOOGLE_CLIENT_ID"), [
    "https://accounts.google.com",
    "accounts.google.com",
  ]);
  return profileOf("google", payload);
}

async function appleProfile(request: Request, code: string, ticket: Ticket) {
  const clientId = env("APPLE_CLIENT_ID");
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: appleSecret(),
    redirect_uri: callbackUrl(request, "apple"),
    grant_type: "authorization_code",
    code_verifier: ticket.verifier,
  });
  const response = await fetch("https://appleid.apple.com/auth/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("exchange failed");
  const json = (await response.json()) as { id_token?: string };
  if (!json.id_token) throw new Error("exchange failed");
  const payload = await verifyRs256(json.id_token, "https://appleid.apple.com/auth/keys", clientId, ["https://appleid.apple.com"]);
  return profileOf("apple", payload);
}

function profileOf(provider: ProviderName, payload: Record<string, unknown>) {
  return {
    provider,
    subject: typeof payload.sub === "string" ? payload.sub : "",
    email: typeof payload.email === "string" ? payload.email : "",
    emailVerified: payload.email_verified === true || payload.email_verified === "true",
    nonce: typeof payload.nonce === "string" ? payload.nonce : "",
  };
}

function appleSecret() {
  const header = base64url(JSON.stringify({ alg: "ES256", kid: env("APPLE_KEY_ID") }));
  const now = Math.floor(Date.now() / 1000);
  const payload = base64url(
    JSON.stringify({
      iss: env("APPLE_TEAM_ID"),
      iat: now,
      exp: now + 60 * 10,
      aud: "https://appleid.apple.com",
      sub: env("APPLE_CLIENT_ID"),
    }),
  );
  const key = createPrivateKey(env("APPLE_PRIVATE_KEY").replace(/\\n/g, "\n"));
  const sign = createSign("SHA256");
  sign.update(`${header}.${payload}`);
  sign.end();
  const signature = sign.sign({ key, dsaEncoding: "ieee-p1363" });
  return `${header}.${payload}.${base64url(signature)}`;
}

type Ticket = { verifier: string; nonce: string; intent: "signin" | "signup" };

async function takeTicket(state: string, provider: ProviderName): Promise<Ticket | null> {
  if (!state) return null;
  const rows = await sql<Ticket & { provider: string }>(
    "delete from oauth_states where state = $1 and provider = $2 and expires_at > now() returning verifier, nonce, intent, provider",
    [state, provider],
  );
  const row = rows[0];
  if (!row || (row.intent !== "signin" && row.intent !== "signup")) return null;
  return row;
}

async function takeIntent(state: string): Promise<"signin" | "signup"> {
  if (!state) return "signin";
  const rows = await sql<{ intent: string }>("delete from oauth_states where state = $1 returning intent", [state]);
  return rows[0]?.intent === "signup" ? "signup" : "signin";
}

async function readReturn(request: Request) {
  const url = new URL(request.url);
  let code = url.searchParams.get("code") ?? "";
  let state = url.searchParams.get("state") ?? "";
  let error = url.searchParams.get("error") ?? "";
  if (request.method === "POST") {
    const params = new URLSearchParams(await request.text());
    code = params.get("code") ?? "";
    state = params.get("state") ?? "";
    error = params.get("error") ?? "";
  }
  if (error) return { code: "", state, error: /cancel/i.test(error) ? "cancelled" : "failed" };
  if (!code || !state) return { code: "", state, error: "failed" };
  return { code, state, error: "" };
}

function callbackUrl(request: Request, provider: ProviderName) {
  return `${originOf(request)}/api/auth/${provider}/callback`;
}

function originOf(request: Request) {
  const url = new URL(request.url);
  if (trustedHost(url.host)) return url.origin;
  const forwardedHost = (request.headers.get("x-forwarded-host") ?? "").split(",")[0].trim();
  const proto = (request.headers.get("x-forwarded-proto") ?? "https").split(",")[0].trim();
  if (trustedHost(forwardedHost) && (proto === "https" || proto === "http")) return `${proto}://${forwardedHost}`;
  return url.origin;
}

function trustedHost(host: string) {
  const name = host.split(":")[0];
  if (name === "localhost" || name === "127.0.0.1") return true;
  return name === "sidewink.apps.grok.bot";
}

function back(request: Request, intent: "signin" | "signup", code: string) {
  const path = intent === "signup" ? "/create" : "/sign-in";
  return redirect(`${originOf(request)}${path}?oauth=${code}`);
}

function intentOf(value: string | null): "signin" | "signup" {
  return value === "signup" ? "signup" : "signin";
}

function redirect(location: string, cookies: string[] = []) {
  const headers = new Headers({ location, "cache-control": "no-store" });
  for (const cookie of cookies) headers.append("set-cookie", cookie);
  return new Response(null, { status: 302, headers });
}

function env(name: string) {
  return process.env[name]?.trim() ?? "";
}

function random() {
  return base64url(Buffer.from(crypto.getRandomValues(new Uint8Array(32))));
}

async function codeChallenge(verifier: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64url(Buffer.from(digest));
}

function base64url(value: Buffer | string) {
  return Buffer.from(value).toString("base64url");
}
