import type { RoomView } from "@/lib/rooms";
import { Dot } from "../../dot";

/** 방에 들어온 사람들. 나를 맨 앞에 두고, 아직 비어 있는 자리는 흐린 점으로 보여 준다. */
export function Participants({
  room,
  myColor,
  scroll = false,
}: {
  room: RoomView;
  myColor: string | null;
  /** 한 줄로 두고 옆으로 밀어서 본다. */
  scroll?: boolean;
}) {
  const people = room.participants.toSorted(
    (a, b) => Number(b.color === myColor) - Number(a.color === myColor),
  );
  const emptySeats = Math.max(0, room.maxPeople - people.length);

  return (
    <ul
      aria-label="들어온 사람"
      className={`relative flex items-center ${room.isAnonymous ? "gap-2.5" : "gap-4"} ${
        scroll
          ? "scrollbar-none -mx-5 overflow-x-auto px-5"
          : "flex-wrap gap-y-3"
      }`}
    >
      {people.map((person) => {
        const isMe = person.color === myColor;
        return (
          <li
            key={person.color}
            className="flex min-h-6 shrink-0 items-center gap-1.5 text-sub"
          >
            <Dot color={person.color} labelled={person.nickname === null} />
            {person.nickname}
            {isMe && (
              <span className="rounded-full bg-pick px-2 py-0.5 text-note font-semibold">
                나
              </span>
            )}
          </li>
        );
      })}
      {emptySeats > 0 && (
        <li className="flex shrink-0 items-center gap-2.5">
          <span className="sr-only">빈 자리 {emptySeats}개</span>
          {Array.from({ length: emptySeats }, (_, index) => (
            <span
              key={index}
              aria-hidden
              className="size-5 rounded-full border-[1.5px] border-dashed border-ink-soft/50"
            />
          ))}
        </li>
      )}
    </ul>
  );
}

/** 예: "8명 중 5명 참여" */
export function participantCount({ maxPeople, participants }: RoomView) {
  return participants.length >= maxPeople
    ? `${maxPeople}명 모두 참여`
    : `${maxPeople}명 중 ${participants.length}명 참여`;
}
