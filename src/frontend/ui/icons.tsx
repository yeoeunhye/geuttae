// 직접 그린 단순한 선 아이콘. 뜻은 버튼의 글자나 aria-label이 전한다.

function Icon({ path, className = "size-5" }: { path: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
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
export const Close = (props: IconProps) => (
  <Icon path="M7 7l10 10M17 7L7 17" {...props} />
);
export const Minus = (props: IconProps) => <Icon path="M6 12h12" {...props} />;
export const Plus = (props: IconProps) => (
  <Icon path="M6 12h12M12 6v12" {...props} />
);
export const CopyIcon = (props: IconProps) => (
  <Icon path="M9 9h11v11H9zM15 9V4H4v11h5" {...props} />
);

export const Menu = (props: IconProps) => (
  <Icon path="M4 7h16M4 12h16M4 17h16" {...props} />
);
export const HomeIcon = (props: IconProps) => (
  <Icon path="M4 11l8-7 8 7M6.5 9.5V20h11V9.5" {...props} />
);
export const VoteIcon = (props: IconProps) => (
  <Icon path="M4.5 6h15v14h-15zM8.5 3.5V6M15.5 3.5V6M8.5 13.5l2.5 2.5 4.5-5" {...props} />
);
export const RankIcon = (props: IconProps) => (
  <Icon path="M3.5 20v-6h5.5M9 20V6h6v14M15 11h5.5v9M2.5 20h19" {...props} />
);

// 첫 화면의 세 단계. 마지막 단계는 투표 탭과 같은 VoteIcon을 쓴다.
export const DoorIcon = (props: IconProps) => (
  <Icon path="M6.5 20V4h11v16M3.5 20h17M14 12v1" {...props} />
);
export const SendIcon = (props: IconProps) => (
  <Icon path="M20.5 3.5l-6.5 17-3.5-7-7-3.5zM20.5 3.5l-10 10" {...props} />
);
