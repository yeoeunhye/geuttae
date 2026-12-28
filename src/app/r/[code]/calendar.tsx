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
import { ChevronLeft, ChevronRight } from "../../icons";
import { SlotDots } from "../../slot-dots";
import { useToday } from "./use-today";

const LONG_PRESS_MS = 500;
const MOVE_LIMIT_PX = 10;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export type SlotPerson = { color: string; nickname: string | null; isMe: boolean };

/**
 * 하루가 세로로 한 칸이고, 가운데 선 위가 오전, 아래가 오후다.
 * 누르면 onPick, 꾹 누르거나 오른쪽 클릭하면 onShowPeople만 불린다.
 */
export function Calendar({
  startDate,
  endDate,
  splitHalfDay,
  readOnly = false,
  firstDate = startDate,
  mySlots,
  unsaved,
  peopleAt,
  onPick,
  onShowPeople,
}: {
  startDate: string;
  endDate: string;
  splitHalfDay: boolean;
  readOnly?: boolean;
  /** 이 날짜가 있는 달부터 보여 준다. */
  firstDate?: string;
  mySlots: ReadonlySet<Slot>;
  unsaved: ReadonlySet<Slot>;
  peopleAt: (slot: Slot) => SlotPerson[];
  onPick: (date: string, part: Part) => void;
  onShowPeople: (date: string) => void;
}) {
  const months = splitIntoMonths(startDate, endDate);
  const [pageIndex, setPageIndex] = useState(() =>
    Math.max(
      0,
      months.findIndex(({ dates }) => dates.includes(firstDate)),
    ),
  );
  const press = useLongPress(onShowPeople);
  const today = useToday();
  const { title, dates } = months[pageIndex];
  const [year, month] = title.split(" ");
  const parts = partsOf(splitHalfDay);

  return (
    <div>
      <div className="flex min-h-11 items-center justify-between">
        <h2
          aria-live="polite"
          className="flex items-baseline gap-2 text-large font-extrabold tabular-nums"
        >
          {month}
          <span className="text-sub font-medium text-ink-soft">{year}</span>
        </h2>
        {months.length > 1 && (
          <div className="-mr-2.5 flex text-deep">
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

      {/* 320px 화면에서도 한 칸이 44px쯤 되도록 화면 여백 쪽으로 넓힌다. */}
      <div className="-mx-4 mt-3 lg:mx-0">
        <div
          aria-hidden
          className="grid grid-cols-7 pb-2 text-center text-note font-medium"
        >
          {WEEKDAYS.map((name, weekday) => (
            <span key={name} className={weekdayColor(weekday, "text-ink-soft")}>
              {name}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {dates.map((date, index) => (
            <div
              key={date}
              style={
                index === 0
                  ? { gridColumnStart: weekdayOf(date) + 1 }
                  : undefined
              }
              className="flex min-w-0 flex-col border-t border-line"
            >
              {parts.map((part) => {
                const slot = toSlot(date, part);
                const people = peopleAt(slot);
                return (
                  <button
                    key={part}
                    type="button"
                    aria-label={describe(date, part, people, date === today)}
                    aria-pressed={readOnly ? undefined : mySlots.has(slot)}
                    onClick={(event) => {
                      if (!press.shouldIgnoreClick(event)) onPick(date, part);
                    }}
                    {...press.handlers(date)}
                    className={`group flex flex-col items-center px-px touch-manipulation select-none [-webkit-touch-callout:none] focus-visible:-outline-offset-3 ${
                      part === "pm" ? "pb-2" : "pt-1"
                    } ${part === "day" ? "pb-1.5" : ""}`}
                  >
                    {part !== "pm" && (
                      <DayNumber date={date} isToday={date === today} />
                    )}
                    <SlotBox
                      part={part}
                      colors={people.map(({ color }) => color)}
                      picked={mySlots.has(slot)}
                      unsaved={unsaved.has(slot)}
                    />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DayNumber({ date, isToday }: { date: string; isToday: boolean }) {
  return (
    <span
      className={`mb-0.75 grid size-6.5 shrink-0 place-items-center rounded-full text-[1rem] tabular-nums ${
        isToday
          ? "bg-ink font-bold text-paper"
          : weekdayColor(weekdayOf(date), "")
      }`}
    >
      {Number(date.slice(8))}
    </span>
  );
}

function weekdayColor(weekday: number, otherwise: string) {
  if (weekday === 0) return "text-danger";
  if (weekday === 6) return "text-main";
  return otherwise;
}

const BOX_SHAPE: Record<Part, string> = {
  am: "h-9 rounded-t-[0.625rem] border-b",
  pm: "h-9 rounded-b-[0.625rem]",
  day: "h-11 rounded-[0.625rem]",
};

function SlotBox({
  part,
  colors,
  picked,
  unsaved,
}: {
  part: Part;
  colors: string[];
  picked: boolean;
  unsaved: boolean;
}) {
  return (
    <span
      className={`grid w-full place-items-center transition-colors ${BOX_SHAPE[part]} ${
        picked
          ? "border-main/35 bg-pick"
          : "border-line group-active:bg-fill pointer-fine:group-hover:bg-fill"
      } ${
        unsaved
          ? `outline-[1.5px] -outline-offset-[1.5px] outline-main ${picked ? "" : "outline-dashed"}`
          : ""
      }`}
    >
      <SlotDots colors={colors} />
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
      className="press grid size-11 place-items-center disabled:opacity-25"
    >
      {children}
    </button>
  );
}

/** 화면 낭독기로도 꾹 누르지 않고 누가 되는지 알 수 있게 닉네임까지 읽어 준다. */
function describe(
  date: string,
  part: Part,
  people: SlotPerson[],
  isToday: boolean,
) {
  const names = people.map(({ nickname }) => nickname).filter(Boolean);
  return [
    `${formatDay(date)} ${PART_NAMES[part]}`,
    ...(isToday ? ["오늘"] : []),
    `${people.length}명${names.length > 0 ? ` ${names.join(" ")}` : ""}`,
  ].join(", ");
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
