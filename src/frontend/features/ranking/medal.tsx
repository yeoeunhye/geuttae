const MEDALS = [
  "bg-(--gold) text-(--on-gold)",
  "bg-(--silver) text-(--on-silver)",
  "bg-(--bronze) text-(--on-bronze)",
];

/** 1~3위의 동그라미. 순위 숫자가 들어 있어 색이 안 보여도 알 수 있다. */
export function Medal({ rank }: { rank: number }) {
  return (
    <span
      aria-hidden
      className={`grid size-7 shrink-0 place-items-center rounded-full text-sub font-bold tabular-nums ${MEDALS[rank - 1]}`}
    >
      {rank}
    </span>
  );
}
