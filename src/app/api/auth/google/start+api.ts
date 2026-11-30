import { beginProvider } from "../../../../lib/oauth";

export function GET(request: Request) {
  return beginProvider(request, "google");
}
