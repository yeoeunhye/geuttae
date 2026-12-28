import { useState } from "react";
import { formatDay } from "@/lib/dates";
import type { RankedSlot } from "@/lib/ranking";
import type { RoomView } from "@/lib/rooms";
import { PART_NAMES, type Part } from "@/lib/slots";
import { Dot } from "../../dot";
import { AwardBadge, ChevronDown } from "../../icons";
import { secondaryButton } from "../../styles";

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
 * 투표가 끝난 방(final)에서는 1위를 크게 보여 준다.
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
  const visible = showAll ? ranking : ranking.slice(0, FIRST_COUNT);
  // 5개를 넘는 칸은 모두 다섯 번째 칸과 같은 순위다.
  const hidden = ranking.length - visible.length;

  return (
    <section>
      <h2 className={final ? "sr-only" : "text-title font-bold"}>
        {final ? "투표 결과" : "지금 순위"}
      </h2>
      {ranking.length === 0 ? (
        <p className="mt-1 text-ink-soft">
          {final ? "아무도 투표하지 않았어요." : "아직 투표가 없어요."}
        </p>
      ) : (
        <ol className={`flex flex-col gap-2.5 ${final ? "" : "mt-4"}`}>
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
          className={`${secondaryButton} mt-3`}
        >
          공동 {ranking[FIRST_COUNT].rank}위 {hidden}개 더 보기
        </button>
      )}
    </section>
  );
}

// 1~3위 배지의 배지 색과 숫자 색
const BADGE_COLORS = [
  { badge: "text-main", number: "fill-on-main" },
  { badge: "text-main/70 dark:text-main/60", number: "fill-paper dark:fill-ink" },
  { badge: "text-main/30", number: "fill-deep" },
];

function RankBlock({
  group: { rank, tied, items },
  room,
  winner,
}: {
  group: RankGroup;
  room: RoomView;
  winner: boolean;
}) {
  const colors = BADGE_COLORS[rank - 1];
  return (
    <li
      className={`flex gap-3.5 rounded-[1.25rem] ${
        winner
          ? "bg-water p-5 pb-3 text-on-water max-[359px]:px-4"
          : colors
            ? "bg-fill px-4 pt-3.5 pb-1"
            : "px-4 pt-1.5"
      }`}
    >
      {colors ? (
        <AwardBadge
          rank={rank}
          className={`${colors.badge} ${winner ? "w-13 animate-award" : "mt-0.5 w-9"}`}
          numberClass={colors.number}
        />
      ) : (
        <span
          aria-hidden
          className={`w-9 text-center text-title leading-none font-bold text-ink-soft tabular-nums ${tied ? "pt-5.5" : "pt-1"}`}
        >
          {rank}
        </span>
      )}
      <div
        className={`min-w-0 flex-1 ${winner ? "[&>*:nth-child(n+3)]:mt-3" : ""}`}
      >
        {/* 배지가 없는 순위는 왼쪽 숫자로 충분해서 공동일 때만 글자로도 보여 준다. */}
        <p
          className={
            winner
              ? "font-bold"
              : colors || tied
                ? "text-note font-bold text-ink-soft"
                : "sr-only"
          }
        >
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

/** 처음에는 색 점만 보이고, 누르면 닉네임이 나온다. 익명 방에는 보여 줄 닉네임이 없다. */
function RankedDay({
  item,
  room,
  winner,
}: {
  item: RankedSlot;
  room: RoomView;
  winner: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [date, part] = item.slot.split("/") as [string, Part];
  const people = room.participants.filter(({ color }) =>
    item.colors.includes(color),
  );
  const everyone = people.length > 1 && people.length === room.participants.length;

  const content = (
    <>
      <span
        className={`flex ${winner ? "flex-col" : "flex-wrap items-baseline justify-between gap-x-3"}`}
      >
        <span
          className={
            winner
              ? "text-[1.625rem] leading-tight font-extrabold tracking-tight whitespace-nowrap max-[359px]:text-[1.375rem]"
              : "font-bold"
          }
        >
          {formatDay(date)}
          {room.splitHalfDay && ` ${PART_NAMES[part]}`}
        </span>
        <span className={winner ? "font-bold" : "text-sub font-medium"}>
          {people.length}명 {everyone && "모두 "}가능
        </span>
      </span>
      <span className="mt-2 flex items-start justify-between gap-2">
        <span
          className={`flex min-w-0 flex-wrap items-center ${open ? "gap-x-4 gap-y-2" : "gap-1.5"}`}
        >
          {people.map((person, index) => (
            <span
              key={person.color}
              className="flex min-w-0 items-center gap-1.5 text-sub font-medium"
            >
              <span
                className={winner ? "animate-award" : ""}
                style={
                  winner ? { animationDelay: `${200 + index * 60}ms` } : undefined
                }
              >
                <Dot
                  color={person.color}
                  size={winner ? "size-5" : "size-4"}
                  labelled={person.nickname === null}
                />
              </span>
              {open && <span className="wrap-anywhere">{person.nickname}</span>}
            </span>
          ))}
        </span>
        {!room.isAnonymous && (
          <ChevronDown
            className={`size-5 opacity-60 transition-transform ${open ? "rotate-180" : ""}`}
          />
        )}
      </span>
    </>
  );

  if (room.isAnonymous) return <div className="pt-0.5 pb-3">{content}</div>;
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className="press block w-full pt-0.5 pb-3 text-left"
    >
      {content}
      <span className="sr-only">누가 되는지 보기</span>
    </button>
  );
}
