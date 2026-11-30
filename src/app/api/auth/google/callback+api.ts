import { finishProvider } from "../../../../lib/oauth";

export function GET(request: Request) {
  return finishProvider(request, "google");
}
