import { createPublicKey, verify } from "node:crypto";

type Jwk = { kid?: string; kty: string; n?: string; e?: string };

const cache = new Map<string, { keys: Jwk[]; expires: number }>();

export async function verifyRs256(token: string, jwksUrl: string, audience: string, issuers: string[]) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("bad token");
  const header = JSON.parse(decode(parts[0]).toString("utf8")) as { alg?: string; kid?: string };
  if (header.alg !== "RS256" || !header.kid) throw new Error("bad token");
  const jwk = (await keysFor(jwksUrl)).find((key) => key.kid === header.kid);
  if (!jwk) throw new Error("bad token");
  const key = createPublicKey({ key: jwk, format: "jwk" });
  const valid = verify("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), key, decode(parts[2]));
  if (!valid) throw new Error("bad token");
  const payload = JSON.parse(decode(parts[1]).toString("utf8")) as Record<string, unknown>;
  const now = Math.floor(Date.now() / 1000);
  const exp = typeof payload.exp === "number" ? payload.exp : 0;
  const iss = typeof payload.iss === "string" ? payload.iss : "";
  const aud = payload.aud;
  const audOk = Array.isArray(aud) ? aud.includes(audience) : aud === audience;
  if (!audOk || !issuers.includes(iss) || exp < now - 120) throw new Error("bad token");
  return payload;
}

async function keysFor(url: string) {
  const hit = cache.get(url);
  if (hit && hit.expires > Date.now()) return hit.keys;
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error("keys unavailable");
  const body = (await response.json()) as { keys?: Jwk[] };
  const keys = (body.keys ?? []).filter((key) => key.kty === "RSA" && key.kid && key.n && key.e);
  cache.set(url, { keys, expires: Date.now() + 10 * 60 * 1000 });
  return keys;
}

function decode(value: string) {
  return Buffer.from(value, "base64url");
}
