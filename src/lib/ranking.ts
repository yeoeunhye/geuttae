import { partsOf, type Slot } from "@/lib/slots";

const LAST_RANK = 5;

export type RankedSlot = {
  rank: number;
  /** 같은 순위가 또 있으면 true. 화면에 "공동 1위"로 보여 준다. */
  tied: boolean;
  slot: Slot;
  /** 가능한 사람의 색. 닉네임은 여기에 담지 않는다. */
  colors: string[];
};

/**
 * 가능한 사람이 많은 칸부터 5위까지 뽑는다. 아무도 고르지 않은 칸은 뺀다.
 * 동점은 공동 순위라서(1위, 1위, 3위) 5위가 여럿이면 5개를 넘을 수 있다.
 */
export function rankSlots(
  participants: { color: string; slots: Slot[] }[],
  splitHalfDay: boolean,
): RankedSlot[] {
  const parts = partsOf(splitHalfDay);
  const colorsBySlot = new Map<Slot, string[]>();
  for (const { color, slots } of participants)
    for (const slot of slots) {
      if (!parts.some((part) => slot.endsWith(`/${part}`))) continue;
      const colors = colorsBySlot.get(slot);
      if (colors) colors.push(color);
      else colorsBySlot.set(slot, [color]);
    }

  // 인원이 같으면 빠른 날짜부터. "…/am"이 "…/pm"보다 앞이라 오전이 먼저 온다.
  const sorted = [...colorsBySlot].sort(
    ([slotA, a], [slotB, b]) => b.length - a.length || (slotA < slotB ? -1 : 1),
  );

  const ranked: RankedSlot[] = [];
  for (const [index, [slot, colors]] of sorted.entries()) {
    const previous = ranked.at(-1);
    const tiedWithPrevious = previous?.colors.length === colors.length;
    const rank = previous && tiedWithPrevious ? previous.rank : index + 1;
    if (rank > LAST_RANK) break;
    const tied =
      tiedWithPrevious || sorted[index + 1]?.[1].length === colors.length;
    ranked.push({ rank, tied, slot, colors });
  }
  return ranked;
}
