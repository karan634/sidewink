import { destroySession, sessionCookie } from "../../../lib/auth";
import { json } from "../../../lib/http";

export async function POST(request: Request) {
  await destroySession(request);
  return json({ ok: true }, 200, sessionCookie("", 0, request));
}
