import "server-only";

/** 서버의 환경 변수는 여기에서만 읽는다. */
export function readEnv() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecretKey)
    throw new Error(
      "SUPABASE_URL 또는 SUPABASE_SECRET_KEY가 없습니다. .env.example을 참고해 .env.local을 채워 주세요.",
    );
  return { supabaseUrl, supabaseSecretKey };
}

/** 하루 한 번 확인하는 주소를 여는 비밀 값. 없으면 그 주소는 아무도 부를 수 없다. */
export function readCronSecret() {
  return process.env.CRON_SECRET || null;
}

/** Vercel에서 돌고 있으면 true. Vercel이 저절로 넣어 주는 값이라 따로 적지 않는다. */
export function isDeployed() {
  return process.env.VERCEL === "1";
}
