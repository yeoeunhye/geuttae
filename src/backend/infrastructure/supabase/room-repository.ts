import "server-only";
import type { RoomRepository } from "@/backend/application/ports";
import { splitSlot, toSlot } from "@/backend/domain/slots";
import { dbError, UNIQUE_VIOLATION, type Database } from "./client";

const MIGRATION = "0004_memo_vote_confirm.sql";

export function createRoomRepository(db: Database): RoomRepository {
  return {
    async find(code) {
      const { data, error } = await db
        .from("rooms")
        .select(
          "code, name, max_people, start_date, end_date, is_anonymous, split_half_day, deadline_at, closed_at, memo, confirmed_date, confirmed_part, participants(nickname, color, voted_at, selections(date, part))",
        )
        .eq("code", code)
        .order("created_at", { referencedTable: "participants" })
        .maybeSingle();
      if (error) throw dbError("방 조회", error, MIGRATION);
      if (!data) return null;

      return {
        code: data.code,
        name: data.name,
        maxPeople: data.max_people,
        startDate: data.start_date,
        endDate: data.end_date,
        isAnonymous: data.is_anonymous,
        splitHalfDay: data.split_half_day,
        deadlineAt: data.deadline_at,
        closedAt: data.closed_at,
        memo: data.memo,
        confirmedSlot: data.confirmed_date
          ? toSlot(data.confirmed_date, data.confirmed_part)
          : null,
        participants: data.participants.map(
          ({ nickname, color, voted_at, selections }) => ({
            nickname,
            color,
            slots: selections.map(({ date, part }) => toSlot(date, part)),
            // voted_at 칸이 생기기 전에 투표한 사람은 고른 칸이 있는지로 안다.
            voted: voted_at !== null || selections.length > 0,
          }),
        ),
      };
    },

    async add(room) {
      const { error } = await db.from("rooms").insert({
        code: room.code,
        name: room.name,
        memo: room.memo,
        max_people: room.maxPeople,
        start_date: room.startDate,
        end_date: room.endDate,
        is_anonymous: room.isAnonymous,
        split_half_day: room.splitHalfDay,
        deadline_at: room.deadlineAt,
        admin_password_hash: room.adminPasswordHash,
      });
      if (!error) return "added";
      if (error.code === UNIQUE_VIOLATION) return "code-taken";
      throw dbError("방 저장", error, MIGRATION);
    },

    async findPasswordHash(code) {
      const { data, error } = await db
        .from("rooms")
        .select("admin_password_hash")
        .eq("code", code)
        .maybeSingle();
      if (error) throw dbError("관리자 확인", error);
      return data?.admin_password_hash ?? null;
    },

    async close(code, at) {
      const { error } = await db
        .from("rooms")
        .update({ closed_at: at.toISOString() })
        .eq("code", code)
        .is("closed_at", null);
      if (error) throw dbError("투표 종료", error);
    },

    async saveMemo(code, memo) {
      const { error } = await db.from("rooms").update({ memo }).eq("code", code);
      if (error) throw dbError("메모 저장", error);
    },

    async moveDeadline(code, deadline, now) {
      const { data, error } = await db
        .from("rooms")
        .update({ deadline_at: deadline.toISOString() })
        .eq("code", code)
        .is("closed_at", null)
        .gt("deadline_at", now.toISOString())
        .select("code");
      if (error) throw dbError("마감 저장", error);
      return data.length > 0;
    },

    async confirm(code, slot) {
      const { date, part } = splitSlot(slot);
      const { error } = await db
        .from("rooms")
        .update({ confirmed_date: date, confirmed_part: part })
        .eq("code", code);
      if (error) throw dbError("날짜 확정", error);
    },

    async remove(code) {
      // 참여자, 선택, 비밀번호 횟수는 DB의 on delete cascade가 방과 한꺼번에 지운다.
      const { error } = await db.from("rooms").delete().eq("code", code);
      if (error) throw dbError("방 삭제", error);
    },

    async ping() {
      const { error } = await db.from("rooms").select("code").limit(1);
      if (error) throw dbError("DB 확인", error);
    },
  };
}
