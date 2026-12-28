// 직접 그린 단순한 선 아이콘. 뜻은 버튼의 글자나 aria-label이 전한다.

function Icon({ path, className = "size-5" }: { path: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} shrink-0`}
    >
      <path d={path} />
    </svg>
  );
}

type IconProps = { className?: string };

export const ChevronLeft = (props: IconProps) => (
  <Icon path="M15 5l-7 7 7 7" {...props} />
);
export const ChevronDown = (props: IconProps) => (
  <Icon path="M5 9l7 7 7-7" {...props} />
);
export const ChevronRight = (props: IconProps) => (
  <Icon path="M9 5l7 7-7 7" {...props} />
);
export const Check = (props: IconProps) => (
  <Icon path="M5 12.5l4.5 4.5L19 7.5" {...props} />
);
export const Close = (props: IconProps) => (
  <Icon path="M7 7l10 10M17 7L7 17" {...props} />
);
export const Minus = (props: IconProps) => <Icon path="M6 12h12" {...props} />;
export const Plus = (props: IconProps) => (
  <Icon path="M6 12h12M12 6v12" {...props} />
);

// 물결 테두리 원. 가운데서 가까운 점과 먼 점을 번갈아 이어서 꽃 모양 리본 배지를 만든다.
const SCALLOPS = 12;
const BADGE_PATH =
  Array.from({ length: SCALLOPS }, (_, index) => {
    const point = (turn: number, radius: number) => {
      const angle = ((index + turn) / SCALLOPS) * 2 * Math.PI;
      return `${(20 + radius * Math.sin(angle)).toFixed(2)} ${(20 - radius * Math.cos(angle)).toFixed(2)}`;
    };
    return `${index === 0 ? `M${point(0, 16.5)}` : ""}Q${point(0.5, 21.5)} ${point(1, 16.5)}`;
  }).join("") + "Z";

/** 1~3위에 다는 상 배지. 색은 바깥에서 text-(배지 색)과 numberClass(숫자 색)로 정한다. */
export function AwardBadge({
  rank,
  className,
  numberClass,
}: {
  rank: number;
  className: string;
  numberClass: string;
}) {
  return (
    <svg aria-hidden viewBox="0 0 40 50" className={`${className} shrink-0 self-start`}>
      <path
        d="M12 30L8 49l7-4 5 5V34zM28 30l4 19-7-4-5 5V34z"
        fill="currentColor"
        opacity="0.55"
      />
      <path d={BADGE_PATH} fill="currentColor" />
      <text
        x="20"
        y="26.5"
        textAnchor="middle"
        fontSize="18"
        fontWeight="800"
        className={numberClass}
      >
        {rank}
      </text>
    </svg>
  );
}
