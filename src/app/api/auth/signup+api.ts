import { createAccount, rateLimit } from "../../../lib/auth";
import { cleanEmail, cleanPassword, clientKey, json, readJson } from "../../../lib/http";

export async function POST(request: Request) {
  if (rateLimit(`signup:${clientKey(request)}`)) return json({ error: "Too many attempts. Wait a minute." }, 429);
  const body = await readJson(request);
  const email = cleanEmail(body?.email);
  const password = cleanPassword(body?.password);
  if (!email) return json({ error: "Enter a valid email." }, 400);
  if (!password) return json({ error: "Use at least 8 characters." }, 400);
  const result = await createAccount(email, password);
  if ("error" in result) return json({ error: result.error }, 409);
  return json({ ok: true, email: result.email, delivered: result.delivered, mail: result.mail });
}
