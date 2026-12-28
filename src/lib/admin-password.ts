import "server-only";
import bcrypt from "bcryptjs";
import {
  clientKey,
  countAttempt,
  type AdminClient,
} from "@/lib/admin-attempts";

const DEVICE_LIMIT = 5;
// 쿠키를 지워 가며 계속 시도하는 것을 막는다. 같은 와이파이를 쓰는 다른 사람이
// 함께 막히지 않도록 기기 제한보다 넉넉하게 둔다.
const IP_LIMIT = 30;

/** 비밀번호가 맞지 않아 아무것도 하지 않은 경우 */
export type PasswordRefusal =
  | { status: "wrong"; triesLeft: number }
  | { status: "locked"; minutesLeft: number }
  | { status: "busy" };

/**
 * 관리자 비밀번호를 확인한다. 맞으면 null, 아니면 거절한 이유를 돌려준다.
 * 투표 종료와 방 삭제가 함께 쓰므로 틀린 횟수도 합쳐서 센다.
 */
export async function checkAdminPassword(
  roomCode: string,
  rawPassword: string,
  passwordHash: string,
  client: AdminClient,
): Promise<PasswordRefusal | null> {
  // 비밀번호를 비교하기 전에 틀린 것으로 먼저 센다. 그래야 한꺼번에 많이 보내도
  // 정해진 횟수보다 더 비교해 볼 수 없다.
  const device = await countAttempt(
    roomCode,
    clientKey("device", client.deviceId),
    DEVICE_LIMIT,
  );
  if (device.status !== "counted") return device;
  const ip = await countAttempt(
    roomCode,
    clientKey("ip", client.ip),
    IP_LIMIT,
  );
  if (ip.status !== "counted") return ip;

  // 비밀번호는 소문자로만 만든다. 휴대폰 자판이 첫 글자를 대문자로 바꿔도 받아 준다.
  const password = rawPassword.trim().toLowerCase();
  if (await bcrypt.compare(password, passwordHash)) return null;

  const triesLeft = DEVICE_LIMIT - device.fails;
  return triesLeft > 0
    ? { status: "wrong", triesLeft }
    : { status: "locked", minutesLeft: 5 };
}
