import "server-only";
import type { AdminClient } from "@/lib/admin-attempts";
import { checkAdminPassword, type PasswordRefusal } from "@/lib/admin-password";
import { normalizeRoomCode } from "@/lib/rooms";
import { createServerSupabase } from "@/lib/supabase/server";

export type DeleteResult =
  | { status: "deleted" }
  // 이미 없는 방
  | { status: "missing" }
  | PasswordRefusal;

/**
 * 관리자 비밀번호가 맞으면 방을 지운다. 투표가 끝난 방도 지울 수 있다.
 * 참여자, 선택, 비밀번호 횟수는 DB의 on delete cascade가 방과 한꺼번에 지운다.
 */
export async function deleteRoom(
  rawCode: string,
  rawPassword: string,
  client: AdminClient,
): Promise<DeleteResult> {
  const code = normalizeRoomCode(rawCode);
  if (!code) return { status: "missing" };
  const supabase = createServerSupabase();

  const { data: room, error } = await supabase
    .from("rooms")
    .select("admin_password_hash")
    .eq("code", code)
    .maybeSingle();
  if (error)
    throw new Error(`관리자 확인 실패: ${error.code} ${error.message}`);
  if (!room) return { status: "missing" };

  const refusal = await checkAdminPassword(
    code,
    rawPassword,
    room.admin_password_hash,
    client,
  );
  if (refusal) return refusal;

  const deleted = await supabase.from("rooms").delete().eq("code", code);
  if (deleted.error)
    throw new Error(
      `방 삭제 실패: ${deleted.error.code} ${deleted.error.message}`,
    );
  return { status: "deleted" };
}
