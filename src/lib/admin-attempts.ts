import "server-only";
import { createHmac } from "node:crypto";
import { createServerSupabase } from "@/lib/supabase/server";

const LOCK_MS = 5 * 60 * 1000;
const MAX_UPDATE_ATTEMPTS = 8;
const UNIQUE_VIOLATION = "23505";

/** 비밀번호를 넣은 쪽. 브라우저가 보낸 값이 아니라 서버가 쿠키와 접속 정보에서 읽는다. */
export type AdminClient = { deviceId: string; ip: string };

type CountResult =
  | { status: "counted"; fails: number }
  | { status: "locked"; minutesLeft: number }
  // 한꺼번에 너무 많이 들어와서 차례를 얻지 못한 경우
  | { status: "busy" };

/** IP와 기기 값을 DB에 그대로 남기지 않는다. 비밀 키가 없으면 거꾸로 알아낼 수 없다. */
export function clientKey(kind: "device" | "ip", value: string) {
  const secret = process.env.SUPABASE_SECRET_KEY ?? "";
  return `${kind}:${createHmac("sha256", secret).update(value).digest("hex")}`;
}

function fail(action: string, error: { code: string; message: string }) {
  return new Error(
    `${action} 실패: ${error.code} ${error.message} (supabase/migrations/0003_admin_attempts.sql을 실행했는지 확인하세요)`,
  );
}

/**
 * 틀린 횟수를 하나 올린다. limit번을 채운 뒤에는 마지막으로 틀린 때부터 5분 동안 막는다.
 * 5분 동안 틀린 적이 없으면 처음부터 다시 센다.
 */
export async function countAttempt(
  roomCode: string,
  client: string,
  limit: number,
): Promise<CountResult> {
  const supabase = createServerSupabase();

  for (let attempt = 0; attempt < MAX_UPDATE_ATTEMPTS; attempt++) {
    const { data: row, error } = await supabase
      .from("admin_attempts")
      .select("fail_count, last_failed_at")
      .eq("room_code", roomCode)
      .eq("client", client)
      .maybeSingle();
    if (error) throw fail("비밀번호 횟수 조회", error);

    const now = Date.now();
    const last_failed_at = new Date(now).toISOString();

    if (!row) {
      const added = await supabase
        .from("admin_attempts")
        .insert({ room_code: roomCode, client, fail_count: 1, last_failed_at });
      if (!added.error) return { status: "counted", fails: 1 };
      if (added.error.code === UNIQUE_VIOLATION) continue;
      throw fail("비밀번호 횟수 저장", added.error);
    }

    const unlocksAt = Date.parse(row.last_failed_at) + LOCK_MS;
    const recent = unlocksAt > now;
    if (recent && row.fail_count >= limit)
      return {
        status: "locked",
        minutesLeft: Math.ceil((unlocksAt - now) / 60_000),
      };

    // 읽은 값이 그대로일 때만 바뀐다. 동시에 여러 번 보내도 한 번에 하나씩만 센다.
    const fails = recent ? row.fail_count + 1 : 1;
    const updated = await supabase
      .from("admin_attempts")
      .update({ fail_count: fails, last_failed_at })
      .eq("room_code", roomCode)
      .eq("client", client)
      .eq("fail_count", row.fail_count)
      .eq("last_failed_at", row.last_failed_at)
      .select("fail_count");
    if (updated.error) throw fail("비밀번호 횟수 저장", updated.error);
    if (updated.data.length > 0) return { status: "counted", fails };
  }
  return { status: "busy" };
}

/** 투표가 끝나면 그때까지의 횟수를 지운다. */
export async function clearAttempts(roomCode: string) {
  const { error } = await createServerSupabase()
    .from("admin_attempts")
    .delete()
    .eq("room_code", roomCode);
  // 투표는 이미 끝났으므로 정리에 실패해도 결과를 보여 준다.
  if (error) console.error(fail("비밀번호 횟수 정리", error));
}
