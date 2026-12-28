import "server-only";

/** 환경 변수는 여기에서만 읽는다. */
export function readEnv() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecretKey)
    throw new Error(
      "SUPABASE_URL 또는 SUPABASE_SECRET_KEY가 없습니다. .env.local.example을 참고해 .env.local을 채워 주세요.",
    );
  return { supabaseUrl, supabaseSecretKey };
}
