"use client";

import { useEffect, useRef } from "react";
import { formatDay } from "@/backend/domain/dates";
import { PART_NAMES, partsOf, toSlot, type Slot } from "@/backend/domain/slots";
import { useSwipeDown } from "@/frontend/hooks/use-swipe-down";
import { Dot } from "@/frontend/ui/dot";
import { Close } from "@/frontend/ui/icons";
import type { SlotPerson } from "./calendar";

/** 꾹 누른 날짜에 누가 되는지 보여 주는 창 */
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
      {/* 이 부분을 잡고 아래로 밀어서도 닫을 수 있다. */}
      <div className="touch-none px-5 select-none" {...swipe.handle}>
        <div
          aria-hidden
          className="mx-auto h-1 w-9 translate-y-2 rounded-full bg-line sm:invisible"
        />
        <div className="flex items-center justify-between pt-4">
          <h2 id="people-title" className="font-bold">
            {formatDay(date)}
          </h2>
          <button
            type="button"
            aria-label="닫기"
            onClick={() => dialogRef.current?.close()}
            className="press -mr-3 grid size-11 place-items-center text-ink-soft"
          >
            <Close />
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-6 px-5 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        {partsOf(splitHalfDay).map((part) => {
          const slot = toSlot(date, part);
          const people = peopleAt(slot);
          return (
            <section key={part}>
              <h3 className="text-sub text-ink-soft">
                {splitHalfDay && `${PART_NAMES[part]} `}
                {people.length}명
              </h3>
              {people.length === 0 ? (
                <p className="mt-1">아직 없어요</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-3">
                  {people.map((person) => (
                    <li
                      key={person.color}
                      className="flex min-w-0 items-center gap-2"
                    >
                      <Dot
                        color={person.color}
                        labelled={person.nickname === null}
                      />
                      {person.nickname && (
                        <span className="wrap-anywhere">{person.nickname}</span>
                      )}
                      {person.isMe && (
                        <span className="text-ink-soft">
                          {unsaved.has(slot) ? "(나, 적용 전)" : "(나)"}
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
