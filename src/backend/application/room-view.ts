import "server-only";
import { formatKst, toKstDateTime } from "@/backend/domain/kst";
import { rankSlots, type RankedSlot } from "@/backend/domain/ranking";
import { isRoomClosed, type Room } from "@/backend/domain/room";
import type { Slot } from "@/backend/domain/slots";
import { describeTimeLeft } from "@/backend/domain/time-left";

/** 브라우저로 보내도 되는 방 정보. 익명 방이면 닉네임이 아예 빠진다. */
export type RoomView = {
  code: string;
  name: string;
  maxPeople: number;
  startDate: string;
  endDate: string;
  isAnonymous: boolean;
  splitHalfDay: boolean;
  memo: string | null;
  deadlineText: string;
  /** 마감을 바꾸는 칸에 채워 두는 한국 시간. 예: "2027-01-04T18:00" */
  deadlineInput: string;
  /** 마감까지 남은 시간. 끝난 방이면 null. */
  timeLeftText: string | null;
  /** 끝난 시각. 아직 열려 있는 방이면 null. */
  endedText: string | null;
  /** 관리자가 확정한 약속 날짜 */
  confirmedSlot: Slot | null;
  participants: {
    nickname: string | null;
    color: string;
    slots: Slot[];
    /** 투표했는지. 익명 방이면 누구인지 알 수 없게 null. */
    voted: boolean | null;
  }[];
  votedCount: number;
  ranking: RankedSlot[];
};

/** 방을 화면에 보낼 모양으로 바꾼다. 브라우저로 가는 방 정보는 모두 이 함수를 거친다. */
export function toRoomView(room: Room, now: Date): RoomView {
  const closed = isRoomClosed(room, now);
  return {
    code: room.code,
    name: room.name,
    maxPeople: room.maxPeople,
    startDate: room.startDate,
    endDate: room.endDate,
    isAnonymous: room.isAnonymous,
    splitHalfDay: room.splitHalfDay,
    memo: room.memo,
    deadlineText: formatKst(room.deadlineAt),
    deadlineInput: toKstDateTime(new Date(room.deadlineAt)),
    timeLeftText: closed
      ? null
      : describeTimeLeft(room.deadlineAt, now.getTime()),
    endedText: closed ? formatKst(room.closedAt ?? room.deadlineAt) : null,
    confirmedSlot: room.confirmedSlot,
    participants: room.participants.map(
      ({ nickname, color, slots, voted }) => ({
        nickname: room.isAnonymous ? null : nickname,
        color,
        slots,
        voted: room.isAnonymous ? null : voted,
      }),
    ),
    votedCount: room.participants.filter(({ voted }) => voted).length,
    ranking: rankSlots(room.participants, room.splitHalfDay),
  };
}
