// 달력에서 고를 수 있는 가장 작은 칸. "2027-01-10/am"처럼 날짜와 시간대를 붙여 쓴다.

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

/** 한쪽에만 있는 칸. 저장하지 않은 변경을 찾을 때 쓴다. */
export function diffSlots(a: ReadonlySet<Slot>, b: ReadonlySet<Slot>) {
  return new Set([
    ...[...a].filter((slot) => !b.has(slot)),
    ...[...b].filter((slot) => !a.has(slot)),
  ]);
}
