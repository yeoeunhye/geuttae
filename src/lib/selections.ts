import "server-only";
import { isRealDate } from "@/lib/dates";
import { findParticipant } from "@/lib/participants";
import { getRoom, toRoomView, type Room, type RoomView } from "@/lib/rooms";
import { partsOf, toSlot, type Part } from "@/lib/slots";
import { createServerSupabase } from "@/lib/supabase/server";

export type SaveResult =
  | { status: "saved"; room: RoomView }
  // 방이 없어졌거나 마감된 경우
  | { status: "unavailable" }
  // 이 방의 토큰이 아닌 경우
  | { status: "denied" }
  // 날짜 범위 밖이거나 이 방에서 쓰지 않는 시간대인 경우
  | { status: "invalid" };

/** 브라우저가 보낸 칸을 하나씩 검사한다. 하나라도 이상하면 null. */
function parseSlots(room: Room, values: unknown) {
  if (!Array.isArray(values)) return null;
  const parts = partsOf(room.splitHalfDay);
  const picked = new Map<string, { date: string; part: Part }>();

  for (const value of values) {
    if (typeof value !== "string") return null;
    const [date, rawPart, ...rest] = value.split("/");
    const part = parts.find((item) => item === rawPart);
    if (!part || rest.length > 0 || !isRealDate(date)) return null;
    if (date < room.startDate || date > room.endDate) return null;
    picked.set(toSlot(date, part), { date, part });
  }
  return picked;
}

/** 토큰 주인의 선택을 values로 통째로 바꾼다. */
export async function saveSelections(
  rawCode: string,
  token: string,
  values: unknown,
): Promise<SaveResult> {
  const person = await findParticipant(rawCode, token);
  const room = await getRoom(rawCode);
  if (!room || room.isClosed) return { status: "unavailable" };
  if (!person) return { status: "denied" };

  const picked = parseSlots(room, values);
  if (!picked) return { status: "invalid" };

  // 전부 지우고 다시 넣다가 중간에 끊기면 선택이 사라진다.
  // 그래서 새 칸을 먼저 넣고, 빠진 칸만 나중에 지운다. 끝난 결과는 똑같다.
  const supabase = createServerSupabase();
  if (picked.size > 0) {
    const { error } = await supabase.from("selections").upsert(
      [...picked.values()].map((slot) => ({
        participant_id: person.id,
        ...slot,
      })),
      { onConflict: "participant_id,date,part", ignoreDuplicates: true },
    );
    if (error) throw new Error(`선택 저장 실패: ${error.code} ${error.message}`);
  }

  const before =
    room.participants.find(({ color }) => color === person.color)?.slots ?? [];
  const removed = before.filter((slot) => !picked.has(slot));
  for (const part of partsOf(room.splitHalfDay)) {
    const dates = removed
      .filter((slot) => slot.endsWith(`/${part}`))
      .map((slot) => slot.split("/")[0]);
    if (dates.length === 0) continue;
    const { error } = await supabase
      .from("selections")
      .delete()
      .eq("participant_id", person.id)
      .eq("part", part)
      .in("date", dates);
    if (error) throw new Error(`선택 삭제 실패: ${error.code} ${error.message}`);
  }

  const latest = await getRoom(room.code);
  return latest
    ? { status: "saved", room: toRoomView(latest) }
    : { status: "unavailable" };
}
