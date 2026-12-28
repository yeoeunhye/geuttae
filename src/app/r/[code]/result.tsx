import { useState } from "react";
import type { RoomView } from "@/lib/rooms";
import type { Slot } from "@/lib/slots";
import { Calendar, type SlotPerson } from "./calendar";
import { participantCount, Participants } from "./participants";
import { PeopleDialog } from "./people-dialog";
import { Ranking } from "./ranking";

const NOTHING: ReadonlySet<Slot> = new Set();

/** 끝난 방의 결과. 들어온 적 없는 사람도 볼 수 있고, 아무것도 바꿀 수 없다. */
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
    <div className="mt-8 grid gap-11 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
      <div className="lg:order-2">
        <Ranking room={room} myColor={myColor} />
      </div>

      <section className="lg:row-span-2">
        <Calendar
          startDate={room.startDate}
          endDate={room.endDate}
          splitHalfDay={room.splitHalfDay}
          activeDate={null}
          mySlots={mine ? new Set(mine.slots) : NOTHING}
          unsaved={NOTHING}
          peopleAt={peopleAt}
          onPick={(date) => setPeopleDate(date)}
          onShowPeople={setPeopleDate}
        />
        <p className="mt-3 text-sub text-ink-soft">
          날짜를 누르면 누가 되는지 보여요.
          {room.splitHalfDay && " 위 칸은 오전, 아래 칸은 오후예요."}
          {mine && " 노란 칸은 내가 고른 때예요."}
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
