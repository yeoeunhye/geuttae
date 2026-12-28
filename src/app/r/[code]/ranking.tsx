import { useState } from "react";
import { formatDay } from "@/lib/dates";
import type { RankedSlot } from "@/lib/ranking";
import type { RoomView } from "@/lib/rooms";
import { PART_NAMES, type Part } from "@/lib/slots";
import { Dot } from "../../dot";
import { secondaryButton } from "../../styles";

const FIRST_COUNT = 5;

/** 서버가 계산한 순위를 그대로 보여 준다. 저장하지 않은 선택은 들어 있지 않다. */
export function Ranking({
  room,
  myColor,
}: {
  room: RoomView;
  myColor: string | null;
}) {
  const [showAll, setShowAll] = useState(false);
  const { ranking, participants } = room;
  const visible = showAll ? ranking : ranking.slice(0, FIRST_COUNT);
  // 5개를 넘는 칸은 모두 다섯 번째 칸과 같은 순위다.
  const hidden = ranking.length - visible.length;

  return (
    <section>
      <h2 className="text-title font-bold">많이 되는 때 Top 5</h2>
      {ranking.length === 0 ? (
        <p className="mt-2 text-sub text-ink-soft">
          {room.endedText
            ? "아무도 날짜를 고르지 않았어요."
            : "아직 아무도 고르지 않았어요. 날짜를 적용하면 여기에 순위가 나와요."}
        </p>
      ) : (
        <ol className="mt-3 divide-y divide-line border-y border-line">
          {visible.map((item) => (
            <RankRow
              key={item.slot}
              item={item}
              participants={participants}
              splitHalfDay={room.splitHalfDay}
              myColor={myColor}
            />
          ))}
        </ol>
      )}
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className={`${secondaryButton} mt-3`}
        >
          공동 {ranking[FIRST_COUNT].rank}위 {hidden}개 더 보기
        </button>
      )}
    </section>
  );
}

function RankRow({
  item,
  participants,
  splitHalfDay,
  myColor,
}: {
  item: RankedSlot;
  participants: RoomView["participants"];
  splitHalfDay: boolean;
  myColor: string | null;
}) {
  const [date, part] = item.slot.split("/") as [string, Part];
  const people = participants.filter(({ color }) => item.colors.includes(color));

  return (
    <li className="flex gap-2 py-3.5">
      <span
        className={`w-15 shrink-0 ${item.rank === 1 ? "font-bold" : "text-ink-soft"}`}
      >
        {item.tied && <span className="text-note">공동 </span>}
        {item.rank}위
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="font-semibold">
            {formatDay(date)}
            {splitHalfDay && ` ${PART_NAMES[part]}`}
          </p>
          <p className="text-sub text-ink-soft">
            {participants.length}명 중 {item.colors.length}명 가능
          </p>
        </div>
        <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sub">
          {people.map((person) => (
            <li key={person.color} className="flex min-w-0 items-center gap-1.5">
              <Dot
                color={person.color}
                size="size-3.5"
                labelled={person.nickname === null}
              />
              {person.nickname && (
                <span className="wrap-anywhere">{person.nickname}</span>
              )}
              {person.color === myColor && (
                <span className="text-ink-soft">나</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
