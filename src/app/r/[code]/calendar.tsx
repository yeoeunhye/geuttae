"use client";

import {
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { formatDay, splitIntoMonths, weekdayOf } from "@/lib/dates";
import { PART_NAMES, partsOf, toSlot, type Part, type Slot } from "@/lib/slots";
import { Dot } from "../../dot";
import { ChevronLeft, ChevronRight } from "../../icons";
import { useToday } from "./use-today";

const LONG_PRESS_MS = 500;
const MOVE_LIMIT_PX = 10;
const MAX_DOTS = 4;

export type SlotPerson = { color: string; nickname: string | null; isMe: boolean };

export function Calendar({
  startDate,
  endDate,
  splitHalfDay,
  activeDate,
  mySlots,
  unsaved,
  peopleAt,
  onPick,
  onShowPeople,
}: {
  startDate: string;
  endDate: string;
  splitHalfDay: boolean;
  activeDate: string | null;
  mySlots: ReadonlySet<Slot>;
  unsaved: ReadonlySet<Slot>;
  peopleAt: (slot: Slot) => SlotPerson[];
  /** cell은 누른 칸이다. 시트에 가려지지 않게 화면을 옮길 때 쓴다. */
  onPick: (date: string, cell: HTMLElement) => void;
  onShowPeople: (date: string) => void;
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const press = useLongPress(onShowPeople);
  const today = useToday();
  const months = splitIntoMonths(startDate, endDate);
  const { title, dates } = months[pageIndex];
  const parts = partsOf(splitHalfDay);

  return (
    <div>
      <div className="flex min-h-11 items-center justify-between">
        <h2
          className="text-large font-bold tracking-tight tabular-nums"
          aria-live="polite"
        >
          {title}
        </h2>
        {months.length > 1 && (
          <div className="-mr-2.5 flex">
            <MonthButton
              label="이전 달"
              disabled={pageIndex === 0}
              onClick={() => setPageIndex(pageIndex - 1)}
            >
              <ChevronLeft className="size-6" />
            </MonthButton>
            <MonthButton
              label="다음 달"
              disabled={pageIndex === months.length - 1}
              onClick={() => setPageIndex(pageIndex + 1)}
            >
              <ChevronRight className="size-6" />
            </MonthButton>
          </div>
        )}
      </div>

      {/* 320px 화면에서도 한 칸이 44px이 되도록 화면 여백 쪽으로 넓힌다. */}
      <div className="-mx-4 mt-2 min-[360px]:-mx-3 lg:mx-0">
        <div
          aria-hidden
          className="grid grid-cols-7 pb-1.5 text-center text-note text-ink-soft"
        >
          {["일", "월", "화", "수", "목", "금", "토"].map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {dates.map((date, index) => {
            const isToday = date === today;
            const isActive = date === activeDate;
            return (
              <button
                key={date}
                type="button"
                aria-label={`${describe(date, parts, mySlots, peopleAt)}${
                  isToday ? ", 오늘" : ""
                }`}
                aria-pressed={parts.some((part) =>
                  mySlots.has(toSlot(date, part)),
                )}
                onClick={(event) => {
                  if (!press.shouldIgnoreClick(event))
                    onPick(date, event.currentTarget);
                }}
                {...press.handlers(date)}
                style={
                  index === 0
                    ? { gridColumnStart: weekdayOf(date) + 1 }
                    : undefined
                }
                className={`flex min-w-0 touch-manipulation flex-col items-center gap-0.5 border-t border-line px-0.5 pt-1 pb-1.5 transition-colors select-none [-webkit-touch-callout:none] focus-visible:-outline-offset-3 active:bg-fill ${
                  splitHalfDay ? "h-25" : "h-20"
                } ${isActive ? "bg-fill" : ""}`}
              >
                <span
                  className={`mb-0.5 grid size-7.5 shrink-0 place-items-center rounded-full tabular-nums ${dateStyle(
                    { date, isToday, isActive },
                  )}`}
                >
                  {Number(date.slice(8))}
                </span>
                {parts.map((part) => {
                  const slot = toSlot(date, part);
                  return (
                    <SlotBox
                      key={part}
                      people={peopleAt(slot)}
                      picked={mySlots.has(slot)}
                      unsaved={unsaved.has(slot)}
                      visible={splitHalfDay && !isActive}
                    />
                  );
                })}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function dateStyle({
  date,
  isToday,
  isActive,
}: {
  date: string;
  isToday: boolean;
  isActive: boolean;
}) {
  if (isToday) return "bg-today font-semibold text-white";
  if (isActive) return "bg-ink font-semibold text-on-ink";
  const weekday = weekdayOf(date);
  return weekday === 0 || weekday === 6 ? "text-ink-soft" : "";
}

function SlotBox({
  people,
  picked,
  unsaved,
  visible,
}: {
  people: SlotPerson[];
  picked: boolean;
  unsaved: boolean;
  /** 비어 있어도 오전과 오후 자리가 보이게 옅은 바탕을 깐다. */
  visible: boolean;
}) {
  const hidden = people.length - MAX_DOTS;
  return (
    <span
      className={`flex w-full flex-1 flex-wrap content-center items-center justify-center gap-px rounded-md min-[360px]:gap-0.5 border-[1.5px] ${
        picked ? "bg-pick" : visible ? "bg-fill/60" : ""
      } ${unsaved ? "border-dashed border-ink" : "border-transparent"}`}
    >
      {people.slice(0, MAX_DOTS).map((person) => (
        <Dot key={person.color} color={person.color} size="size-2" />
      ))}
      {hidden > 0 && (
        <span className="w-full text-center text-[0.6875rem] leading-none font-medium">
          +{hidden}
        </span>
      )}
    </span>
  );
}

function MonthButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="press grid size-11 place-items-center disabled:opacity-20"
    >
      {children}
    </button>
  );
}

function describe(
  date: string,
  parts: Part[],
  mySlots: ReadonlySet<Slot>,
  peopleAt: (slot: Slot) => SlotPerson[],
) {
  const counts = parts.map((part) => {
    const slot = toSlot(date, part);
    const mine = mySlots.has(slot) ? ", 내가 고름" : "";
    return `${PART_NAMES[part]} ${peopleAt(slot).length}명${mine}`;
  });
  return [formatDay(date), ...counts].join(", ");
}

/** 0.5초 꾹 누르기와 오른쪽 클릭을 알아챈다. 꾹 누른 뒤 손을 뗄 때 생기는 클릭은 무시하게 한다. */
function useLongPress(onLongPress: (date: string) => void) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const handled = useRef(false);

  function cancel() {
    clearTimeout(timer.current);
  }

  function fire(date: string) {
    cancel();
    handled.current = true;
    onLongPress(date);
  }

  return {
    shouldIgnoreClick(event: MouseEvent) {
      // detail이 0이면 키보드로 누른 것이다.
      return handled.current && event.detail !== 0;
    },
    handlers: (date: string) => ({
      onPointerDown(event: PointerEvent) {
        cancel();
        handled.current = false;
        if (event.button !== 0 || !event.isPrimary) return;
        start.current = { x: event.clientX, y: event.clientY };
        timer.current = setTimeout(() => fire(date), LONG_PRESS_MS);
      },
      onPointerMove(event: PointerEvent) {
        const { x, y } = start.current;
        if (Math.hypot(event.clientX - x, event.clientY - y) > MOVE_LIMIT_PX)
          cancel();
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      onContextMenu(event: MouseEvent) {
        event.preventDefault();
        // 안드로이드는 꾹 누를 때도 이 이벤트가 온다. 이미 처리했으면 넘어간다.
        if (!handled.current) fire(date);
      },
    }),
  };
}
