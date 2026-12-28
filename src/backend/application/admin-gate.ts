import "server-only";
import {
  cleanPassword,
  countNextAttempt,
  DEVICE_LIMIT,
  IP_LIMIT,
  LOCK_MINUTES,
  type AdminClient,
} from "@/backend/domain/admin";
import type {
  AttemptRepository,
  Clock,
  PasswordHasher,
  RoomRepository,
  Secrets,
} from "./ports";

const MAX_SAVE_ATTEMPTS = 8;

/** 비밀번호가 맞지 않아 아무것도 하지 않은 경우 */
export type PasswordRefusal =
  | { status: "wrong"; triesLeft: number }
  | { status: "locked"; minutesLeft: number }
  // 한꺼번에 너무 많이 들어와서 차례를 얻지 못한 경우
  | { status: "busy" };

export type AdminGate = ReturnType<typeof createAdminGate>;

/** 관리자가 하는 일은 모두 여기를 거친다. 그래서 틀린 횟수도 합쳐서 센다. */
export function createAdminGate({
  rooms,
  attempts,
  passwords,
  secrets,
  clock,
}: {
  rooms: RoomRepository;
  attempts: AttemptRepository;
  passwords: PasswordHasher;
  secrets: Secrets;
  clock: Clock;
}) {
  async function countAttempt(
    roomCode: string,
    clientKey: string,
    limit: number,
  ): Promise<
    { status: "counted"; fails: number } | Exclude<PasswordRefusal, { status: "wrong" }>
  > {
    // 동시에 여러 번 보내도 한 번에 하나씩만 센다. 다른 요청이 먼저 바꿨으면 다시 읽는다.
    for (let attempt = 0; attempt < MAX_SAVE_ATTEMPTS; attempt++) {
      const previous = await attempts.find(roomCode, clientKey);
      const now = clock.now();
      const next = countNextAttempt(previous, limit, now);
      if (next.locked)
        return { status: "locked", minutesLeft: next.minutesLeft };
      const saved = await attempts.save(roomCode, clientKey, previous, {
        failCount: next.fails,
        lastFailedAt: now.toISOString(),
      });
      if (saved) return { status: "counted", fails: next.fails };
    }
    return { status: "busy" };
  }

  async function clear(roomCode: string, clientKeys?: string[]) {
    try {
      await attempts.clear(roomCode, clientKeys);
    } catch (error) {
      // 비밀번호는 이미 맞았으므로 정리에 실패해도 하던 일을 마친다.
      console.error(error);
    }
  }

  return {
    /** 비밀번호가 맞으면 null, 아니면 거절한 이유를 돌려준다. */
    async check(
      roomCode: string,
      rawPassword: string,
      client: AdminClient,
    ): Promise<PasswordRefusal | { status: "missing" } | null> {
      const passwordHash = await rooms.findPasswordHash(roomCode);
      if (passwordHash === null) return { status: "missing" };

      // 비밀번호를 비교하기 전에 틀린 것으로 먼저 센다. 그래야 한꺼번에 많이 보내도
      // 정해진 횟수보다 더 비교해 볼 수 없다.
      const device = await countAttempt(
        roomCode,
        secrets.clientKey("device", client.deviceId),
        DEVICE_LIMIT,
      );
      if (device.status !== "counted") return device;
      const ip = await countAttempt(
        roomCode,
        secrets.clientKey("ip", client.ip),
        IP_LIMIT,
      );
      if (ip.status !== "counted") return ip;

      if (await passwords.matches(cleanPassword(rawPassword), passwordHash))
        return null;

      const triesLeft = DEVICE_LIMIT - device.fails;
      return triesLeft > 0
        ? { status: "wrong", triesLeft }
        : { status: "locked", minutesLeft: LOCK_MINUTES };
    },

    /**
     * 비밀번호를 맞게 넣은 기기와 IP의 횟수만 지운다. 막혀 있는 다른 기기는 그대로 막힌다.
     * 여러 번 할 수 있는 일(메모, 마감, 날짜 확정)이 틀린 횟수로 쌓이지 않게 한다.
     */
    forget(roomCode: string, { deviceId, ip }: AdminClient) {
      return clear(roomCode, [
        secrets.clientKey("device", deviceId),
        secrets.clientKey("ip", ip),
      ]);
    },

    /** 투표가 끝나면 그때까지의 횟수를 모두 지운다. */
    forgetAll(roomCode: string) {
      return clear(roomCode);
    },
  };
}
