import { useState } from "react";
import type { RoomView } from "@/backend/api/types";
import type { RankedSlot } from "@/backend/domain/ranking";
import { secondaryButton } from "@/frontend/styles/class-names";
import { Medal } from "./medal";
import { RankedDay } from "./ranked-day";

const FIRST_COUNT = 5;

type RankGroup = { rank: number; tied: boolean; items: RankedSlot[] };

/** 같은 순위끼리 묶는다. 순위는 서버가 이미 정해서 순서대로 보낸다. */
function groupByRank(ranking: RankedSlot[]) {
  const groups: RankGroup[] = [];
  for (const item of ranking) {
    const last = groups.at(-1);
    if (last?.rank === item.rank) last.items.push(item);
    else groups.push({ rank: item.rank, tied: item.tied, items: [item] });
  }
  return groups;
}

/**
 * 서버가 계산한 순위를 그대로 보여 준다. 적용하지 않은 선택은 들어 있지 않다.
 * 투표가 끝난 방(final)에서는 1위의 날짜를 크게 보여 준다.
 */
export function Ranking({
  room,
  final = false,
}: {
  room: RoomView;
  final?: boolean;
}) {
  const [showAll, setShowAll] = useState(false);
  const { ranking } = room;
  const firstItems = ranking.slice(0, FIRST_COUNT);
  // 확정한 날짜가 접힌 쪽에 있으면 처음부터 펼쳐서 보여 준다.
  const confirmedHidden =
    room.confirmedSlot !== null &&
    !firstItems.some(({ slot }) => slot === room.confirmedSlot);
  const visible = showAll || confirmedHidden ? ranking : firstItems;
  // 5개를 넘는 칸은 모두 다섯 번째 칸과 같은 순위다.
  const hidden = ranking.length - visible.length;

  return (
    <section>
      <h1 className="text-title font-bold">
        {final ? "투표 결과" : "지금 순위"}
      </h1>
      {ranking.length === 0 ? (
        <p className="mt-1 text-ink-soft">
          {final
            ? "투표한 사람이 없어서 순위가 없어요."
            : "투표가 모이면 순위가 나와요."}
        </p>
      ) : (
        <ol className="mt-2 divide-y divide-line">
          {groupByRank(visible).map((group) => (
            <RankBlock
              key={group.rank}
              group={group}
              room={room}
              winner={final && group.rank === 1}
            />
          ))}
        </ol>
      )}
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className={`${secondaryButton} mt-4`}
        >
          공동 {ranking[FIRST_COUNT].rank}위 {hidden}개 더 보기
        </button>
      )}
    </section>
  );
}

function RankBlock({
  group: { rank, tied, items },
  room,
  winner,
}: {
  group: RankGroup;
  room: RoomView;
  winner: boolean;
}) {
  return (
    <li className="flex gap-3 py-4">
      {rank <= 3 ? (
        <Medal rank={rank} />
      ) : (
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center text-sub font-bold text-ink-soft tabular-nums"
        >
          {rank}
        </span>
      )}
      <div
        className={`flex min-w-0 flex-1 flex-col gap-4 ${winner ? "" : "pt-0.5"}`}
      >
        {/* 순위는 왼쪽 숫자로 충분해서 공동일 때만 글자로도 보여 준다. */}
        <p className={tied ? "-mb-3 text-sub text-ink-soft" : "sr-only"}>
          {tied && "공동 "}
          {rank}위
        </p>
        {items.map((item) => (
          <RankedDay key={item.slot} item={item} room={room} winner={winner} />
        ))}
      </div>
    </li>
  );
}
