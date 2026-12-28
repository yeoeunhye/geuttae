import "server-only";
import type { Attempts } from "@/backend/domain/admin";
import type { Room } from "@/backend/domain/room";
import type { RoomInput } from "@/backend/domain/room-input";
import type { Slot } from "@/backend/domain/slots";

// 서비스가 바깥에 부탁하는 일의 목록. 실제로 어떻게 하는지는 infrastructure가 정한다.
// 저장하다가 난 오류는 던지고, 규칙에 걸린 것만 값으로 돌려준다.

/** DB에 닿지 못했다. 방이 없거나 코드가 틀린 것과 섞이지 않게 따로 구분한다. */
export class DatabaseDownError extends Error {}

export type Clock = { now: () => Date };

export type RoomRepository = {
  find: (code: string) => Promise<Room | null>;
  add: (
    room: RoomInput & { code: string; adminPasswordHash: string },
  ) => Promise<"added" | "code-taken">;
  /** 비밀번호 해시는 Room에 담지 않고 확인할 때만 따로 읽는다. */
  findPasswordHash: (code: string) => Promise<string | null>;
  close: (code: string, at: Date) => Promise<void>;
  saveMemo: (code: string, memo: string | null) => Promise<void>;
  /** 아직 열려 있을 때만 바꾼다. 바꿨으면 true. */
  moveDeadline: (code: string, deadline: Date, now: Date) => Promise<boolean>;
  confirm: (code: string, slot: Slot) => Promise<void>;
  /** 참여자, 선택, 비밀번호 횟수도 함께 지워진다. */
  remove: (code: string) => Promise<void>;
  /** DB가 답하는지만 아주 가볍게 확인한다. */
  ping: () => Promise<void>;
};

export type Participant = {
  /** 서버 안에서만 쓴다. */
  id: string;
  nickname: string;
  color: string;
  voted: boolean;
};

export type ParticipantRepository = {
  add: (person: {
    roomCode: string;
    nickname: string;
    color: string;
    tokenHash: string;
  }) => Promise<"added" | "nickname-taken" | "color-taken">;
  findByToken: (
    roomCode: string,
    tokenHash: string,
  ) => Promise<Participant | null>;
  rename: (
    id: string,
    nickname: string,
  ) => Promise<"renamed" | "nickname-taken">;
};

export type VoteRepository = {
  add: (participantId: string, slots: Slot[]) => Promise<void>;
  remove: (participantId: string, slots: Slot[]) => Promise<void>;
  /** 처음 적용한 때만 남긴다. */
  markVoted: (participantId: string, at: Date) => Promise<void>;
};

export type AttemptRepository = {
  find: (roomCode: string, clientKey: string) => Promise<Attempts | null>;
  /** previous를 읽은 뒤로 바뀌지 않았을 때만 저장한다. 저장했으면 true. */
  save: (
    roomCode: string,
    clientKey: string,
    previous: Attempts | null,
    next: Attempts,
  ) => Promise<boolean>;
  /** clientKeys를 비우면 그 방의 기록을 모두 지운다. */
  clear: (roomCode: string, clientKeys?: string[]) => Promise<void>;
};

export type PasswordHasher = {
  hash: (password: string) => Promise<string>;
  matches: (password: string, hash: string) => Promise<boolean>;
};

export type Secrets = {
  randomText: (chars: string, length: number) => string;
  newToken: () => string;
  hashToken: (token: string) => string;
  /** 기기 값과 IP를 거꾸로 알아낼 수 없는 값으로 바꾼다. */
  clientKey: (kind: "device" | "ip", value: string) => string;
};
