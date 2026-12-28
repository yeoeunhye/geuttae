"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import type { RoomView } from "@/backend/api/types";
import { applyVoteAction } from "@/backend/api/vote-actions";
import {
  diffSlots,
  partsOf,
  toSlot,
  type Part,
  type Slot,
} from "@/backend/domain/slots";
import type { Seat } from "@/frontend/lib/seat";
import { primaryButton, secondaryButton } from "@/frontend/styles/class-names";
import { DOWN_TITLE } from "@/frontend/ui/down-notice";
import { Calendar, type SlotPerson } from "./calendar";
import { ColorLegend } from "./color-legend";
import { PeopleDialog } from "./people-dialog";
import { useLeaveGuard } from "./use-leave-guard";
import { WholeDaySwitch } from "./whole-day-switch";

/** 투표 탭. 다른 탭으로 가도 화면만 숨기므로 적용하지 않은 투표가 그대로 남는다. */
export function VoteTab({
  room,
  seat,
  onReload,
  onSaved,
  onUnsavedChange,
}: {
  room: RoomView;
  seat: Seat;
  onReload: () => Promise<void>;
  onSaved: (room: RoomView) => void;
  onUnsavedChange: (unsaved: boolean) => void;
}) {
  const { me, token } = seat;

  // draft가 null이면 고친 것이 없다는 뜻이고, 서버에 저장된 선택을 그대로 보여 준다.
  const [draft, setDraft] = useState<ReadonlySet<Slot> | null>(null);
  const [peopleDate, setPeopleDate] = useState<string | null>(null);
  const [notice, setNotice] = useState<
    "none" | "saved" | "failed" | "down" | "denied"
  >("none");
  const [saving, startSaving] = useTransition();
  const [wholeDay, setWholeDay] = useState(false);
  const [voted, setVoted] = useState(me.voted);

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
  useEffect(() => {
    onUnsavedChange(dirty);
    return () => onUnsavedChange(false);
  }, [dirty, onUnsavedChange]);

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

  function toggle(date: string, part: Part) {
    const slots = (wholeDay ? partsOf(room.splitHalfDay) : [part]).map((item) =>
      toSlot(date, item),
    );
    setNotice("none");
    setDraft((current) => {
      const next = new Set(current ?? saved);
      // 하루 종일은 한쪽만 골라져 있으면 나머지를 채우고, 둘 다 골라져 있으면 지운다.
      const clear = slots.every((slot) => next.has(slot));
      for (const slot of slots) {
        if (clear) next.delete(slot);
        else next.add(slot);
      }
      return next;
    });
  }

  function statusText() {
    if (saving) return "적용하는 중";
    if (notice === "failed")
      return "적용하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.";
    if (notice === "down")
      return `${DOWN_TITLE} 고른 날짜는 그대로 있으니 잠시 뒤에 다시 눌러 주세요.`;
    if (notice === "denied")
      return "내 자리를 확인하지 못했어요. 새로고침해 주세요.";
    if (dirty) return `${unsaved.size}칸 적용 전`;
    if (mySlots.size === 0)
      return voted ? "되는 날이 없다고 투표했어요" : "되는 날을 눌러 주세요";
    return notice === "saved" ? "적용했어요" : "";
  }

  function save() {
    const sent = mySlots;
    startSaving(async () => {
      try {
        const result = await applyVoteAction(room.code, token, [...sent]);
        if (result.status === "saved") {
          onSaved(result.room);
          // 저장하는 동안 더 고른 것이 있으면 남겨 둔다.
          setDraft((current) => (current === sent ? null : current));
          setNotice("saved");
          setVoted(true);
        } else if (result.status === "down") {
          setNotice("down");
          // 위쪽 안내도 바로 뜨게 한다.
          await onReload();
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
      <Calendar
        startDate={room.startDate}
        endDate={room.endDate}
        splitHalfDay={room.splitHalfDay}
        mySlots={mySlots}
        unsaved={unsaved}
        peopleAt={peopleAt}
        onPick={toggle}
        onShowPeople={setPeopleDate}
      >
        {room.splitHalfDay && (
          <WholeDaySwitch on={wholeDay} onChange={setWholeDay} />
        )}
      </Calendar>
      <p className="mt-4 text-sub text-ink-soft">
        {room.splitHalfDay && "위가 오전, 아래가 오후예요. "}
        <span className="pointer-fine:hidden">꾹 누르면</span>
        <span className="pointer-coarse:hidden">오른쪽 클릭하면</span> 누가
        되는지 보여요.
      </p>
      <div className="mt-4 pb-6">
        <ColorLegend room={room} myColor={me.color} />
      </div>

      {/* 아래쪽 탭 바로 위에 붙어 있는다. */}
      <div className="sticky bottom-(--bar-tabs) z-10 -mx-5 mt-auto bg-paper px-5 pt-3 pb-3 lg:pb-6">
        <p
          role="status"
          className={`mb-2 text-sub empty:hidden ${
            notice === "failed" || notice === "down" || notice === "denied"
              ? "text-danger"
              : "text-ink-soft"
          }`}
        >
          {statusText()}
        </p>
        <div className="flex gap-2">
          {/* 고른 칸 없이 적용한다. 투표한 사람으로 세지만 순위에는 들어가지 않는다. */}
          {!voted && !dirty && mySlots.size === 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={save}
              className={`${secondaryButton} flex-3 px-1!`}
            >
              되는 날이 없어요
            </button>
          )}
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={save}
            className={`${primaryButton} flex-2 px-1!`}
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
