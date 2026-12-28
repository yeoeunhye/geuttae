import { useState } from "react";
import type { RoomView } from "@/lib/rooms";
import type { Slot } from "@/lib/slots";
import { Calendar, type SlotPerson } from "./calendar";
import { participantCount, Participants } from "./participants";
import { PeopleDialog } from "./people-dialog";
import { Ranking } from "./ranking";

const NOTHING: ReadonlySet<Slot> = new Set();

/** 투표가 끝난 방의 결과. 들어온 적 없는 사람도 볼 수 있고, 아무것도 바꿀 수 없다. */
export function Result({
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
    <div className="mt-7 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-16">
      <div className="lg:order-2">
        <Ranking room={room} final />
      </div>

      <section className="lg:row-span-2">
        <Calendar
          startDate={room.startDate}
          endDate={room.endDate}
          splitHalfDay={room.splitHalfDay}
          readOnly
          firstDate={room.ranking[0]?.slot.slice(0, 10)}
          mySlots={mine ? new Set(mine.slots) : NOTHING}
          unsaved={NOTHING}
          peopleAt={peopleAt}
          onPick={setPeopleDate}
          onShowPeople={setPeopleDate}
        />
        <p className="mt-4 text-sub text-ink-soft">
          {room.splitHalfDay && "선 위가 오전, 아래가 오후예요. "}
          날짜를 누르면 누가 되는지 보여요.
        </p>
      </section>

      <section className="lg:order-3">
        <h2 className="text-title font-bold">{participantCount(room)}</h2>
        <div className="mt-3">
          <Participants room={room} myColor={myColor} />
        </div>
      </section>

      {peopleDate && (
        <PeopleDialog
          date={peopleDate}
          splitHalfDay={room.splitHalfDay}
          unsaved={NOTHING}
          peopleAt={peopleAt}
          onClose={() => setPeopleDate(null)}
        />
      )}
    </div>
  );
}
