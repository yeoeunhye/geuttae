import type { Slot } from "./slots";

export type Room = {
  code: string;
  name: string;
  maxPeople: number;
  startDate: string;
  endDate: string;
  isAnonymous: boolean;
  splitHalfDay: boolean;
  deadlineAt: string;
  /** 관리자가 끝낸 시각. 끝낸 적이 없으면 null. */
  closedAt: string | null;
  memo: string | null;
  confirmedSlot: Slot | null;
  participants: RoomParticipant[];
};

export type RoomParticipant = {
  /** 익명 방의 닉네임도 들어 있다. 화면에는 toRoomView를 거쳐서 보낸다. */
  nickname: string;
  color: string;
  slots: Slot[];
  /** "적용하기"를 한 번이라도 눌렀는지 */
  voted: boolean;
};

/** 관리자가 끝냈거나 마감 시각이 지났으면 끝난 방이다. now는 항상 서버 시계다. */
export function isRoomClosed(
  { closedAt, deadlineAt }: Pick<Room, "closedAt" | "deadlineAt">,
  now: Date,
) {
  return closedAt !== null || Date.parse(deadlineAt) <= now.getTime();
}

export function isRoomFull(room: Room) {
  return room.participants.length >= room.maxPeople;
}
