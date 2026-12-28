import "server-only";
import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { rankSlots, type RankedSlot } from "@/lib/ranking";
import type { RoomInput } from "@/lib/room-input";
import { toSlot, type Slot } from "@/lib/slots";
import { createServerSupabase } from "@/lib/supabase/server";

// 서로 헷갈리는 글자(0과 O, 1과 I와 L)는 뺐다.
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;
const PASSWORD_LENGTH = 8;
const MAX_CODE_ATTEMPTS = 5;
const UNIQUE_VIOLATION = "23505";

function randomText(chars: string, length: number) {
  return Array.from({ length }, () => chars[randomInt(chars.length)]).join("");
}

/** 방을 저장한다. 비밀번호 원문은 이 반환값에만 있고 DB에는 해시만 남는다. */
export async function createRoom(input: RoomInput) {
  const supabase = createServerSupabase();
  const adminPassword = randomText(CODE_CHARS.toLowerCase(), PASSWORD_LENGTH);
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  // 이미 있는 방 코드가 나오면 새 코드로 다시 시도한다.
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const code = randomText(CODE_CHARS, CODE_LENGTH);
    const { error } = await supabase.from("rooms").insert({
      code,
      name: input.name,
      max_people: input.maxPeople,
      start_date: input.startDate,
      end_date: input.endDate,
      is_anonymous: input.isAnonymous,
      split_half_day: input.splitHalfDay,
      deadline_at: input.deadlineAt,
      admin_password_hash: adminPasswordHash,
    });
    if (!error) return { code, adminPassword };
    if (error.code !== UNIQUE_VIOLATION)
      throw new Error(`방 저장 실패: ${error.code} ${error.message}`);
  }
  throw new Error("방 저장 실패: 겹치지 않는 방 코드를 만들지 못했습니다.");
}

/** 사람이 입력한 방 코드를 대문자로 맞춘다. 코드 모양이 아니면 null. */
export function normalizeRoomCode(raw: string) {
  const code = raw.trim().toUpperCase();
  return /^[A-Z0-9]{6,}$/.test(code) ? code : null;
}

export type Room = {
  code: string;
  name: string;
  maxPeople: number;
  startDate: string;
  endDate: string;
  isAnonymous: boolean;
  splitHalfDay: boolean;
  deadlineAt: string;
  closedAt: string | null;
  isClosed: boolean;
  participants: { nickname: string; color: string; slots: Slot[] }[];
};

/** 관리자가 끝냈거나 마감 시각이 지났으면 끝난 방이다. 항상 서버 시계로 판단한다. */
export function isRoomClosed(closedAt: string | null, deadlineAt: string) {
  return closedAt !== null || Date.parse(deadlineAt) <= Date.now();
}

/**
 * 방과 참여자를 읽는다. 서버 안에서만 쓰는 값이다.
 * 익명 방의 닉네임도 들어 있으므로 화면에는 toRoomView를 거쳐서 보낸다.
 */
export async function getRoom(rawCode: string): Promise<Room | null> {
  const code = normalizeRoomCode(rawCode);
  if (!code) return null;

  const { data, error } = await createServerSupabase()
    .from("rooms")
    .select(
      "code, name, max_people, start_date, end_date, is_anonymous, split_half_day, deadline_at, closed_at, participants(nickname, color, selections(date, part))",
    )
    .eq("code", code)
    .order("created_at", { referencedTable: "participants" })
    .maybeSingle();
  if (error) throw new Error(`방 조회 실패: ${error.code} ${error.message}`);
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
    isClosed: isRoomClosed(data.closed_at, data.deadline_at),
    participants: data.participants.map(({ nickname, color, selections }) => ({
      nickname,
      color,
      slots: selections.map(({ date, part }) => toSlot(date, part)),
    })),
  };
}

/** 브라우저로 보내도 되는 방 정보. 익명 방이면 닉네임이 아예 빠진다. */
export type RoomView = {
  code: string;
  name: string;
  maxPeople: number;
  startDate: string;
  endDate: string;
  isAnonymous: boolean;
  splitHalfDay: boolean;
  deadlineText: string;
  /** 끝난 시각. 아직 열려 있는 방이면 null. */
  endedText: string | null;
  participants: { nickname: string | null; color: string; slots: Slot[] }[];
  ranking: RankedSlot[];
};

export function toRoomView(room: Room): RoomView {
  return {
    code: room.code,
    name: room.name,
    maxPeople: room.maxPeople,
    startDate: room.startDate,
    endDate: room.endDate,
    isAnonymous: room.isAnonymous,
    splitHalfDay: room.splitHalfDay,
    deadlineText: formatKst(room.deadlineAt),
    endedText: room.isClosed ? formatKst(room.closedAt ?? room.deadlineAt) : null,
    participants: room.participants.map(({ nickname, color, slots }) => ({
      nickname: room.isAnonymous ? null : nickname,
      color,
      slots,
    })),
    ranking: rankSlots(room.participants, room.splitHalfDay),
  };
}

const kstFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** 예: "2027년 1월 4일 (월) 오후 6:00" */
export function formatKst(iso: string) {
  return kstFormat
    .formatToParts(new Date(iso))
    .map(({ type, value }) => (type === "weekday" ? `(${value})` : value))
    .join("");
}
