import "server-only";
import { isRoomClosed } from "@/backend/domain/room";
import { normalizeRoomCode } from "@/backend/domain/room-code";
import { parseSlots } from "@/backend/domain/slots";
import type {
  Clock,
  ParticipantRepository,
  RoomRepository,
  Secrets,
  VoteRepository,
} from "./ports";
import { toRoomView, type RoomView } from "./room-view";

export type SaveResult =
  | { status: "saved"; room: RoomView }
  // 방이 없어졌거나 마감된 경우
  | { status: "unavailable" }
  // 이 방의 토큰이 아닌 경우
  | { status: "denied" }
  // 날짜 범위 밖이거나 이 방에서 쓰지 않는 시간대인 경우
  | { status: "invalid" };

/** 투표 적용하기 */
export function createVoteService({
  rooms,
  participants,
  votes,
  secrets,
  clock,
}: {
  rooms: RoomRepository;
  participants: ParticipantRepository;
  votes: VoteRepository;
  secrets: Secrets;
  clock: Clock;
}) {
  return {
    /** 토큰 주인의 선택을 values로 통째로 바꾼다. 비어 있으면 "되는 날이 없어요"가 된다. */
    async apply(
      rawCode: string,
      token: string,
      values: unknown,
    ): Promise<SaveResult> {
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

      const picked = parseSlots(room, values);
      if (!picked) return { status: "invalid" };

      // 전부 지우고 다시 넣다가 중간에 끊기면 선택이 사라진다.
      // 그래서 새 칸을 먼저 넣고, 빠진 칸만 나중에 지운다. 끝난 결과는 똑같다.
      const before =
        room.participants.find(({ color }) => color === person.color)?.slots ??
        [];
      await votes.add(person.id, [...picked]);
      await votes.remove(
        person.id,
        before.filter((slot) => !picked.has(slot)),
      );
      // 고른 것을 모두 지워도 투표한 사람으로 센다.
      await votes.markVoted(person.id, clock.now());

      const latest = await rooms.find(code);
      return latest
        ? { status: "saved", room: toRoomView(latest, clock.now()) }
        : { status: "unavailable" };
    },
  };
}
