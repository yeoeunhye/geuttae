import "server-only";
import {
  ADMIN_PASSWORD_CHARS,
  ADMIN_PASSWORD_LENGTH,
} from "@/backend/domain/admin";
import {
  normalizeRoomCode,
  ROOM_CODE_CHARS,
  ROOM_CODE_LENGTH,
} from "@/backend/domain/room-code";
import {
  checkRoomInput,
  type RoomField,
  type RoomInputErrors,
} from "@/backend/domain/room-input";
import type {
  Clock,
  PasswordHasher,
  RoomRepository,
  Secrets,
} from "./ports";
import { toRoomView, type RoomView } from "./room-view";

const MAX_CODE_ATTEMPTS = 5;

export type CreateRoomResult =
  | { status: "created"; name: string; code: string; adminPassword: string }
  | { status: "invalid"; errors: RoomInputErrors };

/** 방 만들기와 방 보기 */
export function createRoomService({
  rooms,
  passwords,
  secrets,
  clock,
}: {
  rooms: RoomRepository;
  passwords: PasswordHasher;
  secrets: Secrets;
  clock: Clock;
}) {
  return {
    /** 비밀번호 원문은 이 반환값에만 있고 DB에는 해시만 남는다. */
    async create(fields: Record<RoomField, string>): Promise<CreateRoomResult> {
      const checked = checkRoomInput(fields, clock.now());
      if (!checked.ok) return { status: "invalid", errors: checked.errors };

      const adminPassword = secrets.randomText(
        ADMIN_PASSWORD_CHARS,
        ADMIN_PASSWORD_LENGTH,
      );
      const adminPasswordHash = await passwords.hash(adminPassword);

      // 이미 있는 방 코드가 나오면 새 코드로 다시 시도한다.
      for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
        const code = secrets.randomText(ROOM_CODE_CHARS, ROOM_CODE_LENGTH);
        const saved = await rooms.add({
          ...checked.data,
          code,
          adminPasswordHash,
        });
        if (saved === "added")
          return {
            status: "created",
            name: checked.data.name,
            code,
            adminPassword,
          };
      }
      throw new Error("방 저장 실패: 겹치지 않는 방 코드를 만들지 못했습니다.");
    },

    async getView(rawCode: string): Promise<RoomView | null> {
      const code = normalizeRoomCode(rawCode);
      const room = code && (await rooms.find(code));
      return room ? toRoomView(room, clock.now()) : null;
    },
  };
}
