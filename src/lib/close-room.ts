import "server-only";
import { clearAttempts, type AdminClient } from "@/lib/admin-attempts";
import { checkAdminPassword, type PasswordRefusal } from "@/lib/admin-password";
import {
  getRoom,
  isRoomClosed,
  normalizeRoomCode,
  toRoomView,
  type RoomView,
} from "@/lib/rooms";
import { createServerSupabase } from "@/lib/supabase/server";

export type CloseResult =
  // 방금 끝냈거나 이미 끝나 있던 방
  | { status: "closed"; room: RoomView }
  // 방이 없어진 경우
  | { status: "missing" }
  | PasswordRefusal;

async function closedResult(code: string): Promise<CloseResult> {
  const room = await getRoom(code);
  return room
    ? { status: "closed", room: toRoomView(room) }
    : { status: "missing" };
}

/** 관리자 비밀번호가 맞으면 투표를 바로 끝낸다. 되돌리는 기능은 없다. */
export async function closeRoom(
  rawCode: string,
  rawPassword: string,
  client: AdminClient,
): Promise<CloseResult> {
  const code = normalizeRoomCode(rawCode);
  if (!code) return { status: "missing" };
  const supabase = createServerSupabase();

  const { data: room, error } = await supabase
    .from("rooms")
    .select("deadline_at, closed_at, admin_password_hash")
    .eq("code", code)
    .maybeSingle();
  if (error)
    throw new Error(`관리자 확인 실패: ${error.code} ${error.message}`);
  if (!room) return { status: "missing" };
  if (isRoomClosed(room.closed_at, room.deadline_at)) return closedResult(code);

  const refusal = await checkAdminPassword(
    code,
    rawPassword,
    room.admin_password_hash,
    client,
  );
  if (refusal) return refusal;

  const closed = await supabase
    .from("rooms")
    .update({ closed_at: new Date().toISOString() })
    .eq("code", code)
    .is("closed_at", null);
  if (closed.error)
    throw new Error(
      `투표 종료 실패: ${closed.error.code} ${closed.error.message}`,
    );
  await clearAttempts(code);
  return closedResult(code);
}
