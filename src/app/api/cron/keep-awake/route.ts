import { respondToKeepAwake } from "@/backend/api/keep-awake";

export function GET(request: Request) {
  return respondToKeepAwake(request);
}
