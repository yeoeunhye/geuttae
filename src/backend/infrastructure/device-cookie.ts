import "server-only";
import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import type { AdminClient } from "@/backend/domain/admin";

const COOKIE = "geuttae_device";
const DAY_SECONDS = 24 * 60 * 60;

/** 요청을 보낸 기기와 IP를 알아낸다. 처음 보는 기기면 새 값을 만든다. */
export async function readAdminClient(): Promise<AdminClient> {
  const saved = (await cookies()).get(COOKIE)?.value;
  // Vercel은 접속한 사람이 보낸 값을 버리고 실제 IP로 다시 채운다. 그래서 꾸며 낼 수 없다.
  const forwarded = (await headers()).get("x-forwarded-for");
  return {
    deviceId: saved || randomBytes(32).toString("base64url"),
    ip: forwarded?.split(",")[0].trim() || "unknown",
  };
}

/** 틀린 기기를 다음에도 알아보도록 쿠키를 남긴다. 화면의 자바스크립트로는 읽거나 바꿀 수 없다. */
export async function rememberAdminClient(
  { deviceId }: AdminClient,
  /** 배포한 곳이면 true. https로만 쿠키를 주고받는다. */
  deployed: boolean,
) {
  const store = await cookies();
  if (store.get(COOKIE)?.value === deviceId) return;
  store.set(COOKIE, deviceId, {
    httpOnly: true,
    sameSite: "lax",
    secure:
      deployed || (await headers()).get("x-forwarded-proto") === "https",
    maxAge: DAY_SECONDS,
  });
}
