import "server-only";
import type { ParticipantRepository } from "@/backend/application/ports";
import { dbError, UNIQUE_VIOLATION, type Database } from "./client";

export function createParticipantRepository(
  db: Database,
): ParticipantRepository {
  return {
    async add({ roomCode, nickname, color, tokenHash }) {
      const { error } = await db
        .from("participants")
        .insert({ room_code: roomCode, nickname, color, token: tokenHash });
      if (!error) return "added";
      if (error.code === UNIQUE_VIOLATION)
        return error.message.includes("nickname")
          ? "nickname-taken"
          : "color-taken";
      throw dbError("입장 저장", error);
    },

    async findByToken(roomCode, tokenHash) {
      const { data, error } = await db
        .from("participants")
        .select("id, nickname, color, voted_at")
        .eq("room_code", roomCode)
        .eq("token", tokenHash)
        .maybeSingle();
      if (error) throw dbError("토큰 확인", error);
      if (!data) return null;
      const { id, nickname, color, voted_at } = data;
      return { id, nickname, color, voted: voted_at !== null };
    },

    async rename(id, nickname) {
      const { error } = await db
        .from("participants")
        .update({ nickname })
        .eq("id", id);
      if (!error) return "renamed";
      if (error.code === UNIQUE_VIOLATION) return "nickname-taken";
      throw dbError("닉네임 변경", error);
    },
  };
}
