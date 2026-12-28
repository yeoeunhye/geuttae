import "server-only";
import {
  cleanNickname,
  COLOR_TAKEN,
  findColorError,
  findNicknameError,
  NICKNAME_TAKEN,
} from "@/backend/domain/participant";
import { isRoomClosed, isRoomFull } from "@/backend/domain/room";
import { normalizeRoomCode } from "@/backend/domain/room-code";
import type {
  Clock,
  Participant,
  ParticipantRepository,
  RoomRepository,
  Secrets,
} from "./ports";

/** 내 자리. 브라우저로 보내도 되는 값만 담는다. */
export type Me = {
  nickname: string;
  color: string;
  /** "적용하기"나 "되는 날이 없어요"를 누른 적이 있는지 */
  voted: boolean;
};

export type JoinErrors = { nickname?: string; color?: string };

export type JoinResult =
  | { status: "joined"; me: Me; token: string }
  | { status: "invalid"; errors: JoinErrors }
  // 방이 없어졌거나, 마감됐거나, 인원이 다 찬 경우
  | { status: "unavailable" };

export type RenameResult =
  | { status: "renamed"; me: Me }
  | { status: "invalid"; message: string }
  // 이 방의 토큰이 아닌 경우
  | { status: "denied" }
  // 방이 없어졌거나 투표가 끝난 경우
  | { status: "unavailable" };

function toMe({ nickname, color, voted }: Participant): Me {
  return { nickname, color, voted };
}

/** 입장, 재입장, 닉네임 바꾸기 */
export function createParticipantService({
  rooms,
  participants,
  secrets,
  clock,
}: {
  rooms: RoomRepository;
  participants: ParticipantRepository;
  secrets: Secrets;
  clock: Clock;
}) {
  return {
    /** 토큰 원문은 이 반환값에만 있고 DB에는 해시만 남는다. */
    async join(
      rawCode: string,
      rawNickname: string,
      color: string,
    ): Promise<JoinResult> {
      const code = normalizeRoomCode(rawCode);
      const room = code && (await rooms.find(code));
      if (!room || isRoomClosed(room, clock.now()) || isRoomFull(room))
        return { status: "unavailable" };

      const nickname = cleanNickname(rawNickname);
      const errors: JoinErrors = {
        nickname: findNicknameError(nickname, room.participants),
        color: findColorError(color, room),
      };
      if (errors.nickname || errors.color) return { status: "invalid", errors };

      const token = secrets.newToken();
      const saved = await participants.add({
        roomCode: room.code,
        nickname,
        color,
        tokenHash: secrets.hashToken(token),
      });
      if (saved === "added")
        return { status: "joined", me: { nickname, color, voted: false }, token };

      // 위에서 확인한 뒤 저장하는 사이에 다른 사람이 먼저 들어온 경우. DB 유니크 제약이 막아 준다.
      const latest = await rooms.find(room.code);
      if (!latest || isRoomFull(latest)) return { status: "unavailable" };
      return {
        status: "invalid",
        errors:
          saved === "nickname-taken"
            ? { nickname: NICKNAME_TAKEN }
            : { color: COLOR_TAKEN },
      };
    },

    /** 토큰 주인의 자리. 이 방의 토큰이 아니면 null. */
    async findMe(rawCode: string, token: string): Promise<Me | null> {
      const code = normalizeRoomCode(rawCode);
      if (!code || !token) return null;
      const person = await participants.findByToken(
        code,
        secrets.hashToken(token),
      );
      return person && toMe(person);
    },

    /** 토큰 주인의 닉네임을 바꾼다. 투표가 끝난 방은 보기 전용이라 바꾸지 않는다. */
    async rename(
      rawCode: string,
      token: string,
      rawNickname: string,
    ): Promise<RenameResult> {
      const code = normalizeRoomCode(rawCode);
      if (!code) return { status: "unavailable" };
      const person = await participants.findByToken(
        code,
        secrets.hashToken(token),
      );
      const room = await rooms.find(code);
      if (!room || isRoomClosed(room, clock.now()))
        return { status: "unavailable" };
      if (!person) return { status: "denied" };

      const nickname = cleanNickname(rawNickname);
      const message = findNicknameError(
        nickname,
        room.participants.filter(({ color }) => color !== person.color),
      );
      if (message) return { status: "invalid", message };

      // 확인하고 저장하는 사이에 다른 사람이 같은 닉네임을 쓸 수 있다. DB 유니크 제약이 막아 준다.
      const saved = await participants.rename(person.id, nickname);
      return saved === "renamed"
        ? { status: "renamed", me: toMe({ ...person, nickname }) }
        : { status: "invalid", message: NICKNAME_TAKEN };
    },
  };
}
