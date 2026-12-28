import type { RoomView } from "@/backend/api/types";
import { meFirst } from "@/frontend/lib/me-first";
import { Dot } from "@/frontend/ui/dot";

/** 달력 아래에서 점의 색이 누구인지 알려 준다. */
export function ColorLegend({
  room,
  myColor,
}: {
  room: RoomView;
  myColor: string | null;
}) {
  return (
    <ul
      aria-label="색"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sub"
    >
      {meFirst(room, myColor).map(({ color, nickname }) => (
        <li key={color} className="flex items-center gap-1">
          <Dot color={color} size="size-4" labelled={nickname === null} />
          {nickname}
          {color === myColor && (
            <span className="text-ink-soft">{nickname ? "(나)" : "나"}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
