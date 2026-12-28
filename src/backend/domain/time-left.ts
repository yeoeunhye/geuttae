const MINUTE_MS = 60_000;
const HOUR_MINUTES = 60;
const DAY_MINUTES = 24 * HOUR_MINUTES;

/** 마감까지 남은 시간. 예: "3일 4시간 남았어요". 서버 시계로 계산해서 보낸다. */
export function describeTimeLeft(deadlineAt: string, now: number) {
  const minutes = Math.floor((Date.parse(deadlineAt) - now) / MINUTE_MS);
  if (minutes < 1) return "곧 마감돼요";
  const days = Math.floor(minutes / DAY_MINUTES);
  const hours = Math.floor((minutes % DAY_MINUTES) / HOUR_MINUTES);
  // 큰 단위 두 개까지만 보여 준다. 며칠 남았을 때 분은 필요 없다.
  const units =
    days > 0
      ? [`${days}일`, hours > 0 && `${hours}시간`]
      : [
          hours > 0 && `${hours}시간`,
          minutes % HOUR_MINUTES > 0 && `${minutes % HOUR_MINUTES}분`,
        ];
  return `${units.filter(Boolean).join(" ")} 남았어요`;
}
