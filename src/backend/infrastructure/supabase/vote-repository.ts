import "server-only";
import type { VoteRepository } from "@/backend/application/ports";
import { splitSlot, type Part } from "@/backend/domain/slots";
import { dbError, type Database } from "./client";

export function createVoteRepository(db: Database): VoteRepository {
  return {
    async add(participantId, slots) {
      if (slots.length === 0) return;
      const { error } = await db.from("selections").upsert(
        slots.map((slot) => ({
          participant_id: participantId,
          ...splitSlot(slot),
        })),
        { onConflict: "participant_id,date,part", ignoreDuplicates: true },
      );
      if (error) throw dbError("선택 저장", error);
    },

    async remove(participantId, slots) {
      // 시간대마다 한 번에 지운다. 칸마다 지우면 요청이 너무 많아진다.
      const datesByPart = new Map<Part, string[]>();
      for (const slot of slots) {
        const { date, part } = splitSlot(slot);
        datesByPart.set(part, [...(datesByPart.get(part) ?? []), date]);
      }
      for (const [part, dates] of datesByPart) {
        const { error } = await db
          .from("selections")
          .delete()
          .eq("participant_id", participantId)
          .eq("part", part)
          .in("date", dates);
        if (error) throw dbError("선택 삭제", error);
      }
    },

    async markVoted(participantId, at) {
      const { error } = await db
        .from("participants")
        .update({ voted_at: at.toISOString() })
        .eq("id", participantId)
        .is("voted_at", null);
      if (error) throw dbError("투표 기록", error);
    },
  };
}
