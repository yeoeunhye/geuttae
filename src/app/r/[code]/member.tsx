"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { Me } from "@/lib/participants";
import { buildEditLink } from "@/lib/room-token";
import type { RoomView } from "@/lib/rooms";
import { diffSlots, toSlot, type Part, type Slot } from "@/lib/slots";
import { useCopy } from "@/lib/use-copy";
import { primaryButton, secondaryButton } from "../../styles";
import { saveSelectionsAction } from "./actions";
import { Calendar, type SlotPerson } from "./calendar";
import { PartSheet } from "./part-sheet";
import { participantCount, Participants } from "./participants";
import { PeopleDialog } from "./people-dialog";
import { Ranking } from "./ranking";
import { useLeaveGuard } from "./use-leave-guard";

export type Seat = { me: Me; token: string };

export function Member({
  room,
  seat,
  onReload,
  onSaved,
}: {
  room: RoomView;
  seat: Seat;
  onReload: () => Promise<void>;
  onSaved: (room: RoomView) => void;
}) {
  const { me, token } = seat;

  // draft가 null이면 고친 것이 없다는 뜻이고, 서버에 저장된 선택을 그대로 보여 준다.
  const [draft, setDraft] = useState<ReadonlySet<Slot> | null>(null);
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const cellRef = useRef<HTMLElement>(null);
  const [peopleDate, setPeopleDate] = useState<string | null>(null);
  const [notice, setNotice] = useState<"none" | "saved" | "failed" | "denied">(
    "none",
  );
  const [saving, startSaving] = useTransition();

  const { saved, others } = useMemo(() => {
    const people = room.participants.map((person) => ({
      ...person,
      slots: new Set(person.slots),
    }));
    return {
      saved: people.find(({ color }) => color === me.color)?.slots ?? new Set<Slot>(),
      others: people.filter(({ color }) => color !== me.color),
    };
  }, [room.participants, me.color]);

  const mySlots = draft ?? saved;
  const unsaved = useMemo(() => diffSlots(mySlots, saved), [mySlots, saved]);
  const dirty = unsaved.size > 0;
  useLeaveGuard(dirty, () => setDraft(null));

  /** 내 점이 "+n"에 가려지지 않도록 나를 맨 앞에 둔다. */
  function peopleAt(slot: Slot): SlotPerson[] {
    const mine = mySlots.has(slot)
      ? [
          {
            color: me.color,
            nickname: room.isAnonymous ? null : me.nickname,
            isMe: true,
          },
        ]
      : [];
    return [
      ...mine,
      ...others
        .filter(({ slots }) => slots.has(slot))
        .map(({ color, nickname }) => ({ color, nickname, isMe: false })),
    ];
  }

  /** 모두 골라져 있으면 해제하고, 아니면 모두 고른다. */
  function toggle(date: string, targets: Part[]) {
    setNotice("none");
    setDraft((current) => {
      const next = new Set(current ?? saved);
      const slots = targets.map((part) => toSlot(date, part));
      const allPicked = slots.every((slot) => next.has(slot));
      for (const slot of slots) {
        if (allPicked) next.delete(slot);
        else next.add(slot);
      }
      return next;
    });
  }

  function pick(date: string, cell: HTMLElement) {
    if (!room.splitHalfDay) {
      toggle(date, ["day"]);
      return;
    }
    cellRef.current = cell;
    setActiveDate(date);
    setSheetOpen(true);
  }

  // 누른 날짜가 시트에 가려지면 보이는 곳까지 화면을 올린다.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheetOpen || !sheet || !cellRef.current) return;
    // 올라오는 중에는 시트의 위치가 계속 바뀌므로, 움직이지 않는 바깥 틀을 기준으로 잰다.
    const frame = sheet.parentElement?.getBoundingClientRect().bottom ?? 0;
    const covered =
      cellRef.current.getBoundingClientRect().bottom +
      8 -
      (frame - sheet.offsetHeight);
    if (covered > 0) window.scrollBy({ top: covered, behavior: "smooth" });
  }, [sheetOpen, activeDate]);

  function statusText() {
    if (saving) return "적용하는 중";
    if (notice === "failed")
      return "적용하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.";
    if (notice === "denied")
      return "내 자리를 확인하지 못했어요. 새로고침해 주세요.";
    if (dirty) return `${unsaved.size}칸 아직 적용 안 했어요`;
    if (notice === "saved") return "적용했어요";
    return "되는 날을 눌러 주세요";
  }

  function save() {
    const sent = mySlots;
    // 시트에 가려져 있던 참여자와 적용 결과를 보여 준다.
    setSheetOpen(false);
    startSaving(async () => {
      try {
        const result = await saveSelectionsAction(room.code, token, [...sent]);
        if (result.status === "saved") {
          onSaved(result.room);
          // 저장하는 동안 더 고른 것이 있으면 남겨 둔다.
          setDraft((current) => (current === sent ? null : current));
          setNotice("saved");
        } else if (result.status === "unavailable") {
          await onReload();
        } else {
          setNotice(result.status === "denied" ? "denied" : "failed");
        }
      } catch {
        setNotice("failed");
      }
    });
  }

  return (
    <>
      <div className="mt-7 grid gap-11 pb-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <section>
          <Calendar
            startDate={room.startDate}
            endDate={room.endDate}
            splitHalfDay={room.splitHalfDay}
            activeDate={sheetOpen ? activeDate : null}
            mySlots={mySlots}
            unsaved={unsaved}
            peopleAt={peopleAt}
            onPick={pick}
            onShowPeople={setPeopleDate}
          />
          <p className="mt-3 text-sub text-ink-soft">
            {room.splitHalfDay && "위 칸은 오전, 아래 칸은 오후예요. "}
            날짜를 꾹 누르면(컴퓨터는 오른쪽 클릭) 누가 되는지 보여요.
            {dirty && " 점선은 아직 적용 안 한 칸이에요."}
          </p>
        </section>

        <div className="flex flex-col gap-11">
          <Ranking room={room} myColor={me.color} />
          <EditLink code={room.code} token={token} />
        </div>
      </div>

      <div className="sticky bottom-0 z-10 -mx-5 mt-auto border-t border-line bg-paper lg:mx-0 lg:flex lg:items-center lg:gap-8">
        <div className="relative px-5 pt-3 pb-2 lg:min-w-0 lg:flex-1 lg:px-0 lg:pb-3">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 text-note">
            <p className="text-ink-soft">{participantCount(room)}</p>
            <p
              role="status"
              className={
                notice === "failed" || notice === "denied"
                  ? "text-danger"
                  : dirty
                    ? "font-semibold"
                    : "text-ink-soft"
              }
            >
              {statusText()}
            </p>
          </div>
          <Participants room={room} myColor={me.color} scroll />
          {room.splitHalfDay && (
            <PartSheet
              ref={sheetRef}
              date={activeDate}
              open={sheetOpen}
              mySlots={mySlots}
              onToggle={toggle}
              onShowPeople={setPeopleDate}
              onClose={() => setSheetOpen(false)}
            />
          )}
        </div>
        <div
          className={`relative px-5 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:w-80 lg:px-0 lg:pt-3 ${
            sheetOpen ? "max-lg:sheet-surface" : "bg-paper"
          }`}
        >
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={save}
            className={primaryButton}
          >
            적용하기
          </button>
        </div>
      </div>

      {peopleDate && (
        <PeopleDialog
          date={peopleDate}
          splitHalfDay={room.splitHalfDay}
          unsaved={unsaved}
          peopleAt={peopleAt}
          onClose={() => setPeopleDate(null)}
        />
      )}
    </>
  );
}

function EditLink({ code, token }: { code: string; token: string }) {
  const [result, copy] = useCopy();
  const link = buildEditLink(code, token);

  return (
    <section>
      <h2 className="text-title font-bold">다른 기기에서도 고치려면</h2>
      <p className="mt-1.5 text-sub text-ink-soft">
        이 링크를 열면 지금 내 자리로 들어와요.{" "}
        <strong className="font-semibold text-danger">
          다른 사람한테는 보내지 마세요.
        </strong>
      </p>
      <button
        type="button"
        onClick={() => copy(link)}
        className={`${secondaryButton} mt-3`}
      >
        {result === "copied" ? "복사했어요" : "내 수정 링크 복사"}
      </button>
      <div role="status">
        {result === "copied" && (
          <span className="sr-only">내 수정 링크를 복사했어요</span>
        )}
        {result === "failed" && (
          <p className="mt-3 text-sub">
            복사하지 못했어요. 아래 링크를 길게 눌러 복사해 주세요.
            <span className="mt-2 block rounded-2xl bg-fill p-4 break-all select-all">
              {link}
            </span>
          </p>
        )}
      </div>
    </section>
  );
}
