"use client";

import { Fragment, useState, type ReactNode } from "react";
import { formatDay, splitIntoMonths, weekdayOf } from "@/backend/domain/dates";
import { PART_NAMES, partsOf, toSlot, type Part, type Slot } from "@/backend/domain/slots";
import { ChevronLeft, ChevronRight } from "@/frontend/ui/icons";
import { SlotBox } from "./slot-box";
import { useLongPress } from "./use-long-press";
import { useToday } from "./use-today";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export type SlotPerson = { color: string; nickname: string | null; isMe: boolean };

/**
 * 하루가 세로로 한 칸이고, 위가 오전, 아래가 오후다. 고른 칸은 네 모서리가 둥글다.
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
  children,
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
  /** 달 이름과 달력 사이에 두는 것 */
  children?: ReactNode;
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
          className="flex items-baseline gap-2 text-title font-bold tabular-nums"
        >
          {month}
          <span className="text-sub font-normal text-ink-soft">{year}</span>
        </h2>
        {months.length > 1 && (
          <div className="-mr-3 flex">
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

      {children}

      {/* 320px 화면에서도 한 칸이 44px쯤 되도록 화면 여백 쪽으로 넓힌다. */}
      <div className="-mx-4 mt-2 lg:mx-0">
        <div
          aria-hidden
          className="grid grid-cols-7 pb-1 text-center text-tiny text-ink-soft"
        >
          {WEEKDAYS.map((name) => (
            <span key={name}>{name}</span>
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
                  <Fragment key={part}>
                    {part === "pm" && (
                      <HalfDayLine
                        hidden={parts.some((half) => {
                          const slot = toSlot(date, half);
                          return mySlots.has(slot) || unsaved.has(slot);
                        })}
                      />
                    )}
                    <button
                      type="button"
                      aria-label={describe(date, part, people, date === today)}
                      aria-pressed={readOnly ? undefined : mySlots.has(slot)}
                      onClick={(event) => {
                        if (!press.shouldIgnoreClick(event)) onPick(date, part);
                      }}
                      {...press.handlers(date)}
                      className={`group flex flex-col items-center px-px touch-manipulation select-none [-webkit-touch-callout:none] focus-visible:-outline-offset-3 ${
                        part === "pm" ? "pb-2" : "pt-1"
                      } ${part === "day" ? "pb-2" : ""}`}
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
                  </Fragment>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** 오전과 오후 사이의 틈. 고른 칸은 모양으로 나뉘어 보이므로 선은 둘 다 비었을 때만 긋는다. */
function HalfDayLine({ hidden }: { hidden: boolean }) {
  return (
    <span
      aria-hidden
      className={`mx-px my-px h-px ${hidden ? "" : "bg-line"}`}
    />
  );
}

function DayNumber({ date, isToday }: { date: string; isToday: boolean }) {
  return (
    <span
      className={`mb-0.5 grid size-7 shrink-0 place-items-center rounded-full tabular-nums ${
        isToday
          ? "bg-ink font-bold text-paper"
          : isWeekend(date)
            ? "text-ink-soft"
            : ""
      }`}
    >
      {Number(date.slice(8))}
    </span>
  );
}

function isWeekend(date: string) {
  return weekdayOf(date) % 6 === 0;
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
