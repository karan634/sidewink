import { userFromRequest } from "../../../lib/auth";
import { json } from "../../../lib/http";

export async function GET(request: Request) {
  const user = await userFromRequest(request);
  if (!user) return json({ user: null }, 401);
  return json({ user });
}
