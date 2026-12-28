import type { RoomView } from "@/backend/api/types";
import { describeSlot, type Slot } from "@/backend/domain/slots";

/** 순위에 나온 날짜 가운데 하나를 고른다. */
export function SlotPicker({
  room,
  picked,
  onPick,
}: {
  room: RoomView;
  picked: Slot | null;
  onPick: (slot: Slot) => void;
}) {
  return (
    <fieldset className="mt-2">
      <legend className="sr-only">약속 날짜</legend>
      <div className="divide-y divide-line">
        {room.ranking.map(({ slot, rank, tied, colors }) => (
          <label
            key={slot}
            className="press flex min-h-16 cursor-pointer items-center gap-3 py-2"
          >
            <input
              type="radio"
              name="confirm-slot"
              checked={slot === picked}
              onChange={() => onPick(slot)}
              className="size-5 shrink-0 accent-main"
            />
            <span>
              <span className={`block ${slot === picked ? "font-bold" : ""}`}>
                {describeSlot(slot)}
              </span>
              <span className="block text-sub text-ink-soft">
                {tied && "공동 "}
                {rank}위, {colors.length}명 가능
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
