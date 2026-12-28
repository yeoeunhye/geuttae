import type { RoomView } from "@/backend/api/types";
import { meFirst } from "@/frontend/lib/me-first";
import { Dot } from "@/frontend/ui/dot";

/** 홈의 참여자 목록. 한 줄에 한 사람씩, 투표했는지와 함께 보여 준다. */
export function ParticipantList({
  room,
  myColor,
}: {
  room: RoomView;
  myColor: string | null;
}) {
  const people = meFirst(room, myColor);
  const emptySeats = Math.max(0, room.maxPeople - people.length);
  const empties = emptySeats > 0 && (
    <li
      className={`flex flex-wrap items-center gap-2 text-ink-soft ${room.isAnonymous ? "" : "min-h-11"}`}
    >
      {Array.from({ length: emptySeats }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className="size-5 rounded-full border border-dashed border-edge"
        />
      ))}
      <span className={room.isAnonymous ? "sr-only" : "ml-1 text-sub"}>
        빈 자리 {emptySeats}개
      </span>
    </li>
  );

  // 익명 방은 누가 투표했는지 서버가 보내지 않는다. 색 점만 이어서 보여 준다.
  if (room.isAnonymous)
    return (
      <ul aria-label="참여자" className="flex flex-wrap items-center gap-2 pt-3">
        {people.map(({ color }) => (
          <li key={color} className="flex items-center gap-1 text-sub">
            <Dot color={color} labelled />
            {color === myColor && "나"}
          </li>
        ))}
        {empties}
      </ul>
    );

  return (
    <ul aria-label="참여자" className="mt-2 divide-y divide-line">
      {people.map(({ color, nickname, slots, voted }) => (
        <li key={color} className="flex min-h-11 items-center gap-3">
          <Dot color={color} />
          <span className="min-w-0 flex-1 wrap-anywhere">
            {nickname}
            {color === myColor && <span className="text-ink-soft"> (나)</span>}
          </span>
          <span className="shrink-0 text-sub text-ink-soft">
            {!voted
              ? room.endedText === null
                ? "투표 전"
                : "투표 안 함"
              : slots.length === 0
                ? "되는 날 없음"
                : "투표 완료"}
          </span>
        </li>
      ))}
      {empties}
    </ul>
  );
}
