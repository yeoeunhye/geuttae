"use client";

import { useEffect, useRef } from "react";
import { formatDay } from "@/lib/dates";
import { PART_NAMES, partsOf, toSlot, type Slot } from "@/lib/slots";
import type { SlotPerson } from "./calendar";
import { Dot } from "../../dot";
import { SheetHeader } from "./sheet-header";
import { useSwipeDown } from "./use-swipe-down";

export function PeopleDialog({
  date,
  splitHalfDay,
  unsaved,
  peopleAt,
  onClose,
}: {
  date: string;
  splitHalfDay: boolean;
  unsaved: ReadonlySet<Slot>;
  peopleAt: (slot: Slot) => SlotPerson[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const swipe = useSwipeDown(() => dialogRef.current?.close());

  useEffect(() => {
    // 여기서 close()로 정리하면 close 이벤트가 뒤늦게 와서 막 연 창이 닫힌다.
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
    // 닫기 버튼에 테두리가 생긴 채로 열리지 않게 창 전체에 초점을 둔다.
    dialogRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="people-title"
      onClose={onClose}
      // 꾹 누르던 손을 떼는 순간 닫히지 않게, 바깥에서 누르기 시작했을 때만 닫는다.
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget)
          event.currentTarget.close();
      }}
      style={swipe.style}
      className="bottom-sheet sheet-surface p-0 text-ink outline-none backdrop:bg-black/40"
    >
      <SheetHeader
        titleId="people-title"
        title={formatDay(date)}
        closeLabel="닫기"
        onClose={() => dialogRef.current?.close()}
        handle={swipe.handle}
      />
      <div className="divide-y divide-line px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {partsOf(splitHalfDay).map((part) => {
          const slot = toSlot(date, part);
          const people = peopleAt(slot);
          return (
            <section key={part} className="py-4">
              <h3 className="text-sub text-ink-soft">
                {splitHalfDay && `${PART_NAMES[part]} `}
                {people.length}명
              </h3>
              {people.length === 0 ? (
                <p className="mt-1.5">아직 되는 사람이 없어요.</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2.5">
                  {people.map((person) => (
                    <li
                      key={person.color}
                      className="flex min-w-0 items-center gap-1.5"
                    >
                      <Dot
                        color={person.color}
                        labelled={person.nickname === null}
                      />
                      {person.nickname && (
                        <span className="wrap-anywhere">{person.nickname}</span>
                      )}
                      {person.isMe && (
                        <span className="text-sub text-ink-soft">
                          {unsaved.has(slot) ? "나, 아직 적용 전" : "나"}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </dialog>
  );
}
