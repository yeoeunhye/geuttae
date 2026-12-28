// 달력에서 고를 수 있는 가장 작은 칸. "2027-01-10/am"처럼 날짜와 시간대를 붙여 쓴다.

import { formatDay, isRealDate } from "./dates";

export type Part = "am" | "pm" | "day";
export type Slot = `${string}/${Part}`;

export const PART_NAMES: Record<Part, string> = {
  am: "오전",
  pm: "오후",
  day: "하루",
};

/** 오전·오후 방은 am과 pm, 하루 통째 방은 day만 쓴다. "하루 종일"은 am과 pm을 둘 다 고른 것이다. */
export function partsOf(splitHalfDay: boolean): Part[] {
  return splitHalfDay ? ["am", "pm"] : ["day"];
}

export function toSlot(date: string, part: Part): Slot {
  return `${date}/${part}`;
}

export function splitSlot(slot: Slot) {
  const [date, part] = slot.split("/") as [string, Part];
  return { date, part };
}

/** 한쪽에만 있는 칸. 저장하지 않은 변경을 찾을 때 쓴다. */
export function diffSlots(a: ReadonlySet<Slot>, b: ReadonlySet<Slot>) {
  return new Set([
    ...[...a].filter((slot) => !b.has(slot)),
    ...[...b].filter((slot) => !a.has(slot)),
  ]);
}

/** 예: "1월 20일 (수) 오전". 하루 통째 칸이면 날짜만. */
export function describeSlot(slot: Slot) {
  const { date, part } = splitSlot(slot);
  return part === "day"
    ? formatDay(date)
    : `${formatDay(date)} ${PART_NAMES[part]}`;
}

/** 브라우저가 보낸 칸을 하나씩 검사한다. 방에 없는 날짜나 시간대가 하나라도 있으면 null. */
export function parseSlots(
  room: { startDate: string; endDate: string; splitHalfDay: boolean },
  values: unknown,
): Set<Slot> | null {
  if (!Array.isArray(values)) return null;
  const parts = partsOf(room.splitHalfDay);
  const picked = new Set<Slot>();

  for (const value of values) {
    if (typeof value !== "string") return null;
    const [date, rawPart, ...rest] = value.split("/");
    const part = parts.find((item) => item === rawPart);
    if (!part || rest.length > 0 || !isRealDate(date)) return null;
    if (date < room.startDate || date > room.endDate) return null;
    picked.add(toSlot(date, part));
  }
  return picked;
}
