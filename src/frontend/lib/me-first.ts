import type { RoomView } from "@/backend/api/types";

/** 참여자 목록에서 나를 맨 앞에 둔다. */
export function meFirst(room: RoomView, myColor: string | null) {
  return room.participants.toSorted(
    (a, b) => Number(b.color === myColor) - Number(a.color === myColor),
  );
}
