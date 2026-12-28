// 이 파일을 브라우저 코드에서 import 하면 빌드가 실패한다. 비밀 키 유출 방지용.
import "server-only";
import { createClient } from "@supabase/supabase-js";

/** 서버에서만 쓰는 Supabase 클라이언트. RLS를 건너뛰므로 권한 확인은 호출하는 쪽에서 한다. */
export function createServerSupabase() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "SUPABASE_URL 또는 SUPABASE_SECRET_KEY가 없습니다. .env.local.example을 참고해 .env.local을 채워 주세요.",
    );
  }

  // 로그인 기능을 쓰지 않으므로 세션 저장과 갱신을 끈다.
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
