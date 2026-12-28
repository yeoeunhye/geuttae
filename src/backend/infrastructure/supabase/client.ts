// 이 파일을 브라우저 코드에서 import 하면 빌드가 실패한다. 비밀 키 유출 방지용.
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { DatabaseDownError } from "@/backend/application/ports";

export type Database = ReturnType<typeof createSupabase>;

export const UNIQUE_VIOLATION = "23505";

/** 이만큼 기다려도 답이 없으면 연결되지 않은 것으로 본다. */
const TIMEOUT_MS = 8000;

/** Supabase가 DB에 닿지 못했을 때 보내는 코드 */
const DOWN_CODE = /^(PGRST00[0-3]|08...|53300|57P0.)$/;

/** RLS를 건너뛰는 서버 전용 연결. 권한은 application의 서비스가 확인한다. */
export function createSupabase(url: string, secretKey: string) {
  // 로그인 기능을 쓰지 않으므로 세션 저장과 갱신을 끈다.
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    // 기본 재시도는 7초쯤 걸려서 끄고, 아래에서 바로 한 번만 더 해 본다.
    db: { timeout: TIMEOUT_MS, retry: false },
    global: { fetch: fetchTwice },
  });
}

/** 오래된 연결이 끊겨 있으면 첫 요청만 실패하기도 한다. 읽기는 한 번 더 해도 안전하다. */
const fetchTwice: typeof fetch = async (input, init) => {
  try {
    return await fetch(input, init);
  } catch (error) {
    if (init?.method !== "GET" || init.signal?.aborted) throw error;
    return fetch(input, init);
  }
};

export function dbError(
  action: string,
  error: { code?: string; message: string },
  /** 이 칸이나 표를 만드는 SQL 파일 */
  migration?: string,
) {
  // DB가 답한 오류에는 코드가 있다. 코드가 없으면 DB까지 가지 못한 것이다.
  if (!error.code || DOWN_CODE.test(error.code))
    return new DatabaseDownError(
      `${action} 실패: DB에 연결하지 못했습니다. ${error.code ?? ""} ${error.message.slice(0, 300)}`,
    );

  const hint = migration
    ? ` (supabase/migrations/${migration}을 실행했는지 확인하세요)`
    : "";
  return new Error(`${action} 실패: ${error.code} ${error.message}${hint}`);
}
