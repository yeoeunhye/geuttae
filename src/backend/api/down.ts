import "server-only";
import { DatabaseDownError } from "@/backend/application/ports";
import type { Down } from "./types";

/** DB에 연결되지 않으면 오류 대신 { status: "down" }을 돌려준다. 다른 오류는 그대로 던진다. */
export async function orDown<Result>(
  run: () => Promise<Result>,
): Promise<Result | Down> {
  try {
    return await run();
  } catch (error) {
    if (!(error instanceof DatabaseDownError)) throw error;
    // 자세한 원인은 서버 로그에만 남긴다.
    console.error(error.message);
    return { status: "down" };
  }
}
