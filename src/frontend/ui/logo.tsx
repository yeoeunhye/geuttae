/**
 * "그때" 로고. 글꼴 없이 선으로 직접 그려서 어디에서나 똑같이 보인다.
 * "ㅡ"는 날짜가 이어지는 줄이고, 그 끝에 고른 날의 색 점이 찍힌다.
 */
const GEU = "M22 17H81Q90 17 90 26V51M12.5 84.5H79.5";
const TTAE =
  "M150 24H144Q137 24 137 31V69Q137 76 144 76H150M188 24H182Q175 24 175 31V69Q175 76 182 76H188M213 11V89M245 11V89M213 50H245";

const WIDTH = 256;
const HEIGHT = 100;

/** 크기는 높이로 정한다. 이름은 감싸는 쪽에서 붙인다. */
export function Logo({
  height,
  color = "var(--main)",
  dot = "var(--logo-dot)",
}: {
  height: number;
  /** CSS 변수를 쓸 수 없는 링크 미리보기 그림에서만 직접 넣는다. */
  color?: string;
  dot?: string;
}) {
  return (
    <svg
      aria-hidden
      width={(height * WIDTH) / HEIGHT}
      height={height}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* "때"는 획이 빽빽해 진해 보인다. "그"를 조금 더 굵게 해야 눈에는 같아 보인다. */}
      <path d={GEU} strokeWidth="21" />
      <path d={TTAE} strokeWidth="20" />
      <circle cx="107" cy="84.5" r="12" fill={dot} stroke="none" />
    </svg>
  );
}
