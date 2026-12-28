"use client";

import { useMemo, useState, useTransition } from "react";
import type { Me } from "@/lib/participants";
import { buildEditLink } from "@/lib/room-token";
import type { RoomView } from "@/lib/rooms";
import { diffSlots, toSlot, type Part, type Slot } from "@/lib/slots";
import { useCopy } from "@/lib/use-copy";
import { bottomBar, primaryButton, secondaryButton } from "../../styles";
import { saveSelectionsAction } from "./actions";
import { Calendar, type SlotPerson } from "./calendar";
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

  function toggle(date: string, part: Part) {
    const slot = toSlot(date, part);
    setNotice("none");
    setDraft((current) => {
      const next = new Set(current ?? saved);
      if (!next.delete(slot)) next.add(slot);
      return next;
    });
  }

  function statusText() {
    if (saving) return "적용하는 중";
    if (notice === "failed")
      return "적용하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.";
    if (notice === "denied")
      return "내 자리를 확인하지 못했어요. 새로고침해 주세요.";
    if (dirty) return `${unsaved.size}칸 적용 전`;
    if (notice === "saved") return "적용했어요";
    return mySlots.size === 0 ? "되는 날을 눌러 주세요" : "";
  }

  function save() {
    const sent = mySlots;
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
      <div className="mt-6 grid gap-12 pb-12 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <section>
          <Calendar
            startDate={room.startDate}
            endDate={room.endDate}
            splitHalfDay={room.splitHalfDay}
            mySlots={mySlots}
            unsaved={unsaved}
            peopleAt={peopleAt}
            onPick={toggle}
            onShowPeople={setPeopleDate}
          />
          <p className="mt-4 text-sub text-ink-soft">
            {room.splitHalfDay && "선 위가 오전, 아래가 오후예요. "}
            <span className="pointer-fine:hidden">꾹 누르면</span>
            <span className="pointer-coarse:hidden">오른쪽 클릭하면</span> 누가
            되는지 보여요.
          </p>
        </section>

        <div className="flex flex-col gap-12">
          <Ranking room={room} />
          <EditLink code={room.code} token={token} />
        </div>
      </div>

      <div
        className={`${bottomBar} mt-auto shadow-[0_-1px_0_var(--line)] lg:mx-0 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:gap-16 lg:px-0`}
      >
        <div className="min-w-0 pb-3 lg:pb-0">
          <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-note">
            <p className="font-medium text-ink-soft">{participantCount(room)}</p>
            <p
              role="status"
              className={`font-bold ${
                notice === "failed" || notice === "denied"
                  ? "text-danger"
                  : "text-deep"
              }`}
            >
              {statusText()}
            </p>
          </div>
          <Participants room={room} myColor={me.color} scroll />
        </div>
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={save}
          className={primaryButton}
        >
          적용하기
        </button>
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
      <h2 className="text-title font-bold">다른 기기에서 이어 하기</h2>
      <p className="mt-1 text-sub text-ink-soft">
        나만 쓰는 링크예요. 다른 사람에게 보내지 마세요.
      </p>
      <button
        type="button"
        onClick={() => copy(link)}
        className={`${secondaryButton} mt-4`}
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
            <span className="mt-2 block rounded-[0.875rem] bg-fill p-4 break-all select-all">
              {link}
            </span>
          </p>
        )}
      </div>
    </section>
  );
}
