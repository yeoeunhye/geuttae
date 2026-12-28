import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { readCronSecret } from "./env";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Vercel Cron이 부른 것이 맞는지. Vercel은 CRON_SECRET을 Authorization에 담아 보낸다. */
export function isCronRequest(request: Request) {
  const secret = readCronSecret();
  if (!secret) return false;
  // 걸린 시간으로 비밀 값을 짐작할 수 없게, 길이를 맞춰 끝까지 비교한다.
  return timingSafeEqual(
    digest(request.headers.get("authorization") ?? ""),
    digest(`Bearer ${secret}`),
  );
}
