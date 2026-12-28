import { ROOM_CODE_CHARS } from "./room-code";

export const ADMIN_PASSWORD_CHARS = ROOM_CODE_CHARS.toLowerCase();
export const ADMIN_PASSWORD_LENGTH = 8;

/** 한 기기가 이만큼 틀리면 막는다. */
export const DEVICE_LIMIT = 5;
// 쿠키를 지워 가며 계속 시도하는 것을 막는다. 같은 와이파이를 쓰는 다른 사람이
// 함께 막히지 않도록 기기 제한보다 넉넉하게 둔다.
export const IP_LIMIT = 30;
export const LOCK_MINUTES = 5;

const MINUTE_MS = 60_000;

/** 비밀번호를 넣은 쪽. 브라우저가 보낸 값이 아니라 서버가 쿠키와 접속 정보에서 읽는다. */
export type AdminClient = { deviceId: string; ip: string };

export type Attempts = { failCount: number; lastFailedAt: string };

/** 비밀번호는 소문자로만 만든다. 휴대폰 자판이 첫 글자를 대문자로 바꿔도 받아 준다. */
export function cleanPassword(raw: string) {
  return raw.trim().toLowerCase();
}

/**
 * 한 번 더 틀리면 몇 번째인지 센다. limit번을 채운 뒤에는 마지막으로 틀린 때부터 5분 동안 막는다.
 * 5분 동안 틀린 적이 없으면 처음부터 다시 센다.
 */
export function countNextAttempt(
  previous: Attempts | null,
  limit: number,
  now: Date,
): { locked: false; fails: number } | { locked: true; minutesLeft: number } {
  if (!previous) return { locked: false, fails: 1 };
  const unlocksAt = Date.parse(previous.lastFailedAt) + LOCK_MINUTES * MINUTE_MS;
  const msLeft = unlocksAt - now.getTime();
  if (msLeft <= 0) return { locked: false, fails: 1 };
  if (previous.failCount >= limit)
    return { locked: true, minutesLeft: Math.ceil(msLeft / MINUTE_MS) };
  return { locked: false, fails: previous.failCount + 1 };
}
