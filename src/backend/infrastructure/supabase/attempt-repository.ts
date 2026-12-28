import "server-only";
import type { AttemptRepository } from "@/backend/application/ports";
import { dbError, UNIQUE_VIOLATION, type Database } from "./client";

const MIGRATION = "0003_admin_attempts.sql";

export function createAttemptRepository(db: Database): AttemptRepository {
  return {
    async find(roomCode, clientKey) {
      const { data, error } = await db
        .from("admin_attempts")
        .select("fail_count, last_failed_at")
        .eq("room_code", roomCode)
        .eq("client", clientKey)
        .maybeSingle();
      if (error) throw dbError("비밀번호 횟수 조회", error, MIGRATION);
      return (
        data && { failCount: data.fail_count, lastFailedAt: data.last_failed_at }
      );
    },

    async save(roomCode, clientKey, previous, next) {
      const row = {
        fail_count: next.failCount,
        last_failed_at: next.lastFailedAt,
      };
      if (!previous) {
        const { error } = await db
          .from("admin_attempts")
          .insert({ room_code: roomCode, client: clientKey, ...row });
        if (!error) return true;
        if (error.code === UNIQUE_VIOLATION) return false;
        throw dbError("비밀번호 횟수 저장", error, MIGRATION);
      }

      // 읽은 값이 그대로일 때만 바뀐다.
      const { data, error } = await db
        .from("admin_attempts")
        .update(row)
        .eq("room_code", roomCode)
        .eq("client", clientKey)
        .eq("fail_count", previous.failCount)
        .eq("last_failed_at", previous.lastFailedAt)
        .select("fail_count");
      if (error) throw dbError("비밀번호 횟수 저장", error, MIGRATION);
      return data.length > 0;
    },

    async clear(roomCode, clientKeys) {
      const rows = db.from("admin_attempts").delete().eq("room_code", roomCode);
      const { error } = await (clientKeys
        ? rows.in("client", clientKeys)
        : rows);
      if (error) throw dbError("비밀번호 횟수 정리", error, MIGRATION);
    },
  };
}
