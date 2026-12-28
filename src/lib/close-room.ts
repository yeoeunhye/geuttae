import "server-only";
import bcrypt from "bcryptjs";
import {
  clearAttempts,
  clientKey,
  countAttempt,
  type AdminClient,
} from "@/lib/admin-attempts";
import {
  getRoom,
  isRoomClosed,
  normalizeRoomCode,
  toRoomView,
  type RoomView,
} from "@/lib/rooms";
import { createServerSupabase } from "@/lib/supabase/server";

const DEVICE_LIMIT = 5;
// 쿠키를 지워 가며 계속 시도하는 것을 막는다. 같은 와이파이를 쓰는 다른 사람이
// 함께 막히지 않도록 기기 제한보다 넉넉하게 둔다.
const IP_LIMIT = 30;

export type CloseResult =
  // 방금 끝냈거나 이미 끝나 있던 방
  | { status: "closed"; room: RoomView }
  | { status: "wrong"; triesLeft: number }
  | { status: "locked"; minutesLeft: number }
  // 방이 없어진 경우
  | { status: "missing" }
  | { status: "busy" };

async function closedResult(code: string): Promise<CloseResult> {
  const room = await getRoom(code);
  return room
    ? { status: "closed", room: toRoomView(room) }
    : { status: "missing" };
}

/** 관리자 비밀번호가 맞으면 방을 바로 끝낸다. 되돌리는 기능은 없다. */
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

  // 비밀번호를 비교하기 전에 틀린 것으로 먼저 센다. 그래야 한꺼번에 많이 보내도
  // 정해진 횟수보다 더 비교해 볼 수 없다.
  const device = await countAttempt(
    code,
    clientKey("device", client.deviceId),
    DEVICE_LIMIT,
  );
  if (device.status !== "counted") return device;
  const ip = await countAttempt(code, clientKey("ip", client.ip), IP_LIMIT);
  if (ip.status !== "counted") return ip;

  // 비밀번호는 소문자로만 만든다. 휴대폰 자판이 첫 글자를 대문자로 바꿔도 받아 준다.
  const password = rawPassword.trim().toLowerCase();
  if (!(await bcrypt.compare(password, room.admin_password_hash))) {
    const triesLeft = DEVICE_LIMIT - device.fails;
    return triesLeft > 0
      ? { status: "wrong", triesLeft }
      : { status: "locked", minutesLeft: 5 };
  }

  const closed = await supabase
    .from("rooms")
    .update({ closed_at: new Date().toISOString() })
    .eq("code", code)
    .is("closed_at", null);
  if (closed.error)
    throw new Error(
      `방 끝내기 실패: ${closed.error.code} ${closed.error.message}`,
    );
  await clearAttempts(code);
  return closedResult(code);
}
