import { finishProvider } from "../../../../lib/oauth";

export function POST(request: Request) {
  return finishProvider(request, "apple");
}
