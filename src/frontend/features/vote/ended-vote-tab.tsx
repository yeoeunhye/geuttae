import { useState } from "react";
import type { RoomView } from "@/backend/api/types";
import type { Slot } from "@/backend/domain/slots";
import { Calendar, type SlotPerson } from "./calendar";
import { ColorLegend } from "./color-legend";
import { PeopleDialog } from "./people-dialog";

const NOTHING: ReadonlySet<Slot> = new Set();

/** 투표가 끝난 방의 투표 탭. 들어온 적 없는 사람도 볼 수 있고, 아무것도 바꿀 수 없다. */
export function EndedVoteTab({
  room,
  myColor,
}: {
  room: RoomView;
  myColor: string | null;
}) {
  const [peopleDate, setPeopleDate] = useState<string | null>(null);
  const mine = room.participants.find(({ color }) => color === myColor);

  function peopleAt(slot: Slot): SlotPerson[] {
    return room.participants
      .filter(({ slots }) => slots.includes(slot))
      .map(({ color, nickname }) => ({
        color,
        nickname,
        isMe: color === myColor,
      }))
      .sort((a, b) => Number(b.isMe) - Number(a.isMe));
  }

  return (
    <>
      <Calendar
        startDate={room.startDate}
        endDate={room.endDate}
        splitHalfDay={room.splitHalfDay}
        readOnly
        firstDate={(room.confirmedSlot ?? room.ranking[0]?.slot)?.slice(0, 10)}
        mySlots={mine ? new Set(mine.slots) : NOTHING}
        unsaved={NOTHING}
        peopleAt={peopleAt}
        onPick={setPeopleDate}
        onShowPeople={setPeopleDate}
      />
      <p className="mt-4 text-sub text-ink-soft">
        {room.splitHalfDay && "위가 오전, 아래가 오후예요. "}
        날짜를 누르면 누가 되는지 보여요.
      </p>
      <div className="mt-4">
        <ColorLegend room={room} myColor={myColor} />
      </div>

      {peopleDate && (
        <PeopleDialog
          date={peopleDate}
          splitHalfDay={room.splitHalfDay}
          unsaved={NOTHING}
          peopleAt={peopleAt}
          onClose={() => setPeopleDate(null)}
        />
      )}
    </>
  );
}
