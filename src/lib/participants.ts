import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { PARTICIPANT_COLORS } from "@/lib/colors";
import { MAX_NICKNAME_LENGTH } from "@/lib/limits";
import { getRoom, normalizeRoomCode } from "@/lib/rooms";
import { createServerSupabase } from "@/lib/supabase/server";

const UNIQUE_VIOLATION = "23505";
const NICKNAME_TAKEN = "이미 있는 닉네임이에요, 다른 닉네임을 적어 주세요.";
const COLOR_TAKEN = "방금 다른 사람이 골랐어요, 다른 색을 골라 주세요.";

export type Me = { nickname: string; color: string };

export type JoinErrors = { nickname?: string; color?: string };

export type JoinResult =
  | { status: "joined"; me: Me; token: string }
  | { status: "invalid"; errors: JoinErrors }
  // 방이 없어졌거나, 마감됐거나, 인원이 다 찬 경우
  | { status: "unavailable" };

/** 토큰은 충분히 길고 무작위라서 bcrypt 없이 SHA-256 해시로 저장해도 거꾸로 알아낼 수 없다. */
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** 참여자를 추가한다. 토큰 원문은 이 반환값에만 있고 DB에는 해시만 남는다. */
export async function joinRoom(
  rawCode: string,
  rawNickname: string,
  color: string,
): Promise<JoinResult> {
  const room = await getRoom(rawCode);
  if (!room || room.isClosed || room.participants.length >= room.maxPeople)
    return { status: "unavailable" };

  // 같은 글자가 기기에 따라 다르게 저장되지 않도록 모양을 맞춘다.
  const nickname = rawNickname.normalize("NFC").replace(/\s+/g, " ").trim();
  const errors: JoinErrors = {};
  if (!nickname) errors.nickname = "닉네임을 적어 주세요.";
  else if (nickname.length > MAX_NICKNAME_LENGTH)
    errors.nickname = `닉네임은 ${MAX_NICKNAME_LENGTH}자까지 쓸 수 있어요.`;
  else if (room.participants.some((person) => person.nickname === nickname))
    errors.nickname = NICKNAME_TAKEN;

  const roomColors = PARTICIPANT_COLORS.slice(0, room.maxPeople);
  if (!roomColors.some((item) => item.key === color))
    errors.color = "색을 골라 주세요.";
  else if (room.participants.some((person) => person.color === color))
    errors.color = COLOR_TAKEN;

  if (errors.nickname || errors.color) return { status: "invalid", errors };

  const token = randomBytes(32).toString("base64url");
  const { error } = await createServerSupabase().from("participants").insert({
    room_code: room.code,
    nickname,
    color,
    token: hashToken(token),
  });
  if (!error) return { status: "joined", me: { nickname, color }, token };

  // 위에서 확인한 뒤 저장하는 사이에 다른 사람이 먼저 들어온 경우. DB 유니크 제약이 막아 준다.
  if (error.code === UNIQUE_VIOLATION) {
    const latest = await getRoom(room.code);
    if (!latest || latest.participants.length >= latest.maxPeople)
      return { status: "unavailable" };
    return {
      status: "invalid",
      errors: error.message.includes("nickname")
        ? { nickname: NICKNAME_TAKEN }
        : { color: COLOR_TAKEN },
    };
  }
  throw new Error(`입장 저장 실패: ${error.code} ${error.message}`);
}

/** 토큰 주인을 찾는다. 이 방의 토큰이 아니면 null. id는 서버 안에서만 쓴다. */
export async function findParticipant(rawCode: string, token: string) {
  const code = normalizeRoomCode(rawCode);
  if (!code || !token) return null;

  const { data, error } = await createServerSupabase()
    .from("participants")
    .select("id, nickname, color")
    .eq("room_code", code)
    .eq("token", hashToken(token))
    .maybeSingle();
  if (error) throw new Error(`토큰 확인 실패: ${error.code} ${error.message}`);
  return data;
}

/** 토큰 주인의 닉네임과 색. 브라우저로 보내도 되는 값만 담는다. */
export async function findMe(
  rawCode: string,
  token: string,
): Promise<Me | null> {
  const person = await findParticipant(rawCode, token);
  return person && { nickname: person.nickname, color: person.color };
}
