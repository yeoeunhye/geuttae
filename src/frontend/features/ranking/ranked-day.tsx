import { useState } from "react";
import type { RoomView } from "@/backend/api/types";
import type { RankedSlot } from "@/backend/domain/ranking";
import { describeSlot } from "@/backend/domain/slots";
import { Dot } from "@/frontend/ui/dot";
import { ChevronDown } from "@/frontend/ui/icons";

/** 처음에는 색 점만 보이고, 누르면 닉네임이 나온다. 익명 방에는 보여 줄 닉네임이 없다. */
export function RankedDay({
  item,
  room,
  winner,
}: {
  item: RankedSlot;
  room: RoomView;
  winner: boolean;
}) {
  const [open, setOpen] = useState(false);
  const people = room.participants.filter(({ color }) =>
    item.colors.includes(color),
  );
  const everyone = people.length > 1 && people.length === room.participants.length;

  const content = (
    <>
      {item.slot === room.confirmedSlot && (
        <span className="block text-sub font-bold text-main">약속 날짜</span>
      )}
      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span
          className={`font-bold ${winner ? "text-title whitespace-nowrap" : ""}`}
        >
          {describeSlot(item.slot)}
        </span>
        <span className="text-sub text-ink-soft">
          {people.length}명 {everyone && "모두 "}가능
        </span>
      </span>
      <span className="mt-2 flex items-start justify-between gap-2">
        <span
          className={`flex min-w-0 flex-wrap items-center ${open ? "gap-x-4 gap-y-2" : "gap-1"}`}
        >
          {people.map((person) => (
            <span
              key={person.color}
              className="flex min-w-0 items-center gap-1 text-sub"
            >
              <Dot
                color={person.color}
                size="size-4"
                labelled={person.nickname === null}
              />
              {open && <span className="wrap-anywhere">{person.nickname}</span>}
            </span>
          ))}
        </span>
        {!room.isAnonymous && (
          <ChevronDown
            className={`size-5 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`}
          />
        )}
      </span>
    </>
  );

  if (room.isAnonymous) return <div>{content}</div>;
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className="press block w-full text-left"
    >
      {content}
      <span className="sr-only">누가 되는지 보기</span>
    </button>
  );
}
