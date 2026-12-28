// 이 파일을 브라우저 코드에서 import 하면 빌드가 실패한다. 비밀 키 유출 방지용.
import "server-only";
import { createClient } from "@supabase/supabase-js";

export type Database = ReturnType<typeof createSupabase>;

export const UNIQUE_VIOLATION = "23505";

/** RLS를 건너뛰는 서버 전용 연결. 권한은 application의 서비스가 확인한다. */
export function createSupabase(url: string, secretKey: string) {
  // 로그인 기능을 쓰지 않으므로 세션 저장과 갱신을 끈다.
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function dbError(
  action: string,
  error: { code: string; message: string },
  /** 이 칸이나 표를 만드는 SQL 파일 */
  migration?: string,
) {
  const hint = migration
    ? ` (supabase/migrations/${migration}을 실행했는지 확인하세요)`
    : "";
  return new Error(`${action} 실패: ${error.code} ${error.message}${hint}`);
}
